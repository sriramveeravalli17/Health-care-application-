const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { validationResult } = require('express-validator');

// Patient Dashboard
exports.getDashboard = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user._id)
            .populate('appointments')
            .populate({
                path: 'appointments',
                populate: {
                    path: 'doctor',
                    select: 'firstName lastName specialization hospital'
                }
            });

        const upcomingAppointments = await Appointment.find({
            patient: req.user._id,
            appointmentDate: { $gte: new Date() },
            status: { $in: ['Scheduled', 'Confirmed'] }
        })
        .populate('doctor', 'firstName lastName specialization')
        .sort({ appointmentDate: 1 })
        .limit(5);

        const totalAppointments = await Appointment.countDocuments({
            patient: req.user._id
        });

        const completedAppointments = await Appointment.countDocuments({
            patient: req.user._id,
            status: 'Completed'
        });

        res.render('patient/dashboard', {
            patient,
            upcomingAppointments,
            totalAppointments,
            completedAppointments,
            title: 'Patient Dashboard'
        });
    } catch (error) {
        req.flash('error', 'Error loading dashboard');
        res.redirect('/auth/login/patient');
    }
};

// Get Patient Profile
exports.getProfile = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user._id);
        res.render('patient/profile', {
            patient,
            title: 'My Profile'
        });
    } catch (error) {
        req.flash('error', 'Error loading profile');
        res.redirect('/patient/dashboard');
    }
};

// Update Patient Profile
exports.updateProfile = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            req.flash('error', errors.array()[0].msg);
            return res.redirect('/patient/profile');
        }

        const patient = await Patient.findByIdAndUpdate(
            req.user._id,
            req.body,
            { new: true, runValidators: true }
        );

        req.flash('success', 'Profile updated successfully');
        res.redirect('/patient/profile');
    } catch (error) {
        req.flash('error', 'Error updating profile');
        res.redirect('/patient/profile');
    }
};

// Get Doctors List
exports.getDoctors = async (req, res) => {
    try {
        const { specialization, search } = req.query;
        let query = { isActive: true };

        if (specialization) {
            query.specialization = specialization;
        }

        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { hospital: { $regex: search, $options: 'i' } }
            ];
        }

        const doctors = await Doctor.find(query)
            .select('firstName lastName specialization hospital consultationFee experience averageRating profileImage')
            .sort({ firstName: 1 });

        const specializations = await Doctor.distinct('specialization');

        res.render('patient/doctors', {
            doctors,
            specializations,
            selectedSpecialization: specialization,
            searchQuery: search,
            title: 'Find Doctors'
        });
    } catch (error) {
        req.flash('error', 'Error loading doctors');
        res.redirect('/patient/dashboard');
    }
};

// Book Appointment
exports.bookAppointment = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const doctor = await Doctor.findById(doctorId);

        if (!doctor) {
            req.flash('error', 'Doctor not found');
            return res.redirect('/patient/doctors');
        }

        res.render('patient/book-appointment', {
            doctor,
            title: 'Book Appointment'
        });
    } catch (error) {
        req.flash('error', 'Error loading appointment form');
        res.redirect('/patient/doctors');
    }
};

// Create Appointment
exports.createAppointment = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            req.flash('error', errors.array()[0].msg);
            return res.redirect(`/patient/book-appointment/${req.body.doctorId}`);
        }

        const { doctorId, appointmentDate, timeSlot, reason, type } = req.body;

        // Check if the time slot is available
        const existingAppointment = await Appointment.findOne({
            doctor: doctorId,
            appointmentDate: new Date(appointmentDate),
            'timeSlot.start': timeSlot.split('-')[0],
            status: { $in: ['Scheduled', 'Confirmed'] }
        });

        if (existingAppointment) {
            req.flash('error', 'This time slot is not available');
            return res.redirect(`/patient/book-appointment/${doctorId}`);
        }

        const doctor = await Doctor.findById(doctorId);
        const appointment = new Appointment({
            patient: req.user._id,
            doctor: doctorId,
            appointmentDate: new Date(appointmentDate),
            timeSlot: {
                start: timeSlot.split('-')[0],
                end: timeSlot.split('-')[1]
            },
            reason,
            type,
            payment: {
                amount: doctor.consultationFee
            }
        });

        await appointment.save();

        req.flash('success', 'Appointment booked successfully');
        res.redirect('/patient/appointments');
    } catch (error) {
        req.flash('error', 'Error booking appointment');
        res.redirect('/patient/doctors');
    }
};

// Get Patient Appointments
exports.getAppointments = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;

        const appointments = await Appointment.find({ patient: req.user._id })
            .populate('doctor', 'firstName lastName specialization hospital')
            .sort({ appointmentDate: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Appointment.countDocuments({ patient: req.user._id });
        const totalPages = Math.ceil(total / limit);

        res.render('patient/appointments', {
            appointments,
            currentPage: page,
            totalPages,
            title: 'My Appointments'
        });
    } catch (error) {
        req.flash('error', 'Error loading appointments');
        res.redirect('/patient/dashboard');
    }
};

// Cancel Appointment
exports.cancelAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        
        const appointment = await Appointment.findOneAndUpdate(
            { 
                _id: id, 
                patient: req.user._id,
                status: { $in: ['Scheduled', 'Confirmed'] }
            },
            { status: 'Cancelled' },
            { new: true }
        );

        if (!appointment) {
            req.flash('error', 'Appointment not found or cannot be cancelled');
            return res.redirect('/patient/appointments');
        }

        req.flash('success', 'Appointment cancelled successfully');
        res.redirect('/patient/appointments');
    } catch (error) {
        req.flash('error', 'Error cancelling appointment');
        res.redirect('/patient/appointments');
    }
};

// Get Medical History
exports.getMedicalHistory = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user._id);
        const appointments = await Appointment.find({
            patient: req.user._id,
            status: 'Completed',
            prescription: { $exists: true }
        })
        .populate('doctor', 'firstName lastName specialization')
        .sort({ appointmentDate: -1 });

        res.render('patient/medical-history', {
            patient,
            appointments,
            title: 'Medical History'
        });
    } catch (error) {
        req.flash('error', 'Error loading medical history');
        res.redirect('/patient/dashboard');
    }
};