const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { validationResult } = require('express-validator');

// Doctor Dashboard
exports.getDashboard = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.user._id)
            .populate('appointments')
            .populate({
                path: 'appointments',
                populate: {
                    path: 'patient',
                    select: 'firstName lastName phone email'
                }
            });

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayAppointments = await Appointment.find({
            doctor: req.user._id,
            appointmentDate: {
                $gte: today,
                $lt: tomorrow
            }
        }).populate('patient', 'firstName lastName phone');

        const totalAppointments = await Appointment.countDocuments({
            doctor: req.user._id
        });

        const completedAppointments = await Appointment.countDocuments({
            doctor: req.user._id,
            status: 'Completed'
        });

        res.render('doctor/dashboard', {
            doctor,
            todayAppointments,
            totalAppointments,
            completedAppointments,
            title: 'Doctor Dashboard'
        });
    } catch (error) {
        req.flash('error', 'Error loading dashboard');
        res.redirect('/auth/login/doctor');
    }
};

// Get Doctor Profile
exports.getProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.user._id);
        res.render('doctor/profile', {
            doctor,
            title: 'My Profile'
        });
    } catch (error) {
        req.flash('error', 'Error loading profile');
        res.redirect('/doctor/dashboard');
    }
};

// Update Doctor Profile
exports.updateProfile = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            req.flash('error', errors.array()[0].msg);
            return res.redirect('/doctor/profile');
        }

        const doctor = await Doctor.findByIdAndUpdate(
            req.user._id,
            req.body,
            { new: true, runValidators: true }
        );

        req.flash('success', 'Profile updated successfully');
        res.redirect('/doctor/profile');
    } catch (error) {
        req.flash('error', 'Error updating profile');
        res.redirect('/doctor/profile');
    }
};

// Get All Appointments
exports.getAppointments = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;

        const appointments = await Appointment.find({ doctor: req.user._id })
            .populate('patient', 'firstName lastName phone email')
            .sort({ appointmentDate: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Appointment.countDocuments({ doctor: req.user._id });
        const totalPages = Math.ceil(total / limit);

        res.render('doctor/appointments', {
            appointments,
            currentPage: page,
            totalPages,
            title: 'My Appointments'
        });
    } catch (error) {
        req.flash('error', 'Error loading appointments');
        res.redirect('/doctor/dashboard');
    }
};

// Update Appointment Status
exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes, prescription } = req.body;

        const appointment = await Appointment.findOneAndUpdate(
            { _id: id, doctor: req.user._id },
            { 
                status, 
                'notes.doctor': notes,
                prescription: prescription || undefined
            },
            { new: true }
        );

        if (!appointment) {
            req.flash('error', 'Appointment not found');
            return res.redirect('/doctor/appointments');
        }

        req.flash('success', 'Appointment updated successfully');
        res.redirect('/doctor/appointments');
    } catch (error) {
        req.flash('error', 'Error updating appointment');
        res.redirect('/doctor/appointments');
    }
};

// Get Today's Schedule
exports.getTodaySchedule = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const appointments = await Appointment.find({
            doctor: req.user._id,
            appointmentDate: {
                $gte: today,
                $lt: tomorrow
            }
        })
        .populate('patient', 'firstName lastName phone')
        .sort({ 'timeSlot.start': 1 });

        res.render('doctor/schedule', {
            appointments,
            today,
            title: "Today's Schedule"
        });
    } catch (error) {
        req.flash('error', 'Error loading schedule');
        res.redirect('/doctor/dashboard');
    }
};

// Get Patient Records
exports.getPatientRecords = async (req, res) => {
    try {
        const appointments = await Appointment.find({ 
            doctor: req.user._id,
            status: 'Completed'
        })
        .populate('patient', 'firstName lastName phone email dateOfBirth bloodGroup')
        .sort({ appointmentDate: -1 });

        res.render('doctor/patients', {
            appointments,
            title: 'Patient Records'
        });
    } catch (error) {
        req.flash('error', 'Error loading patient records');
        res.redirect('/doctor/dashboard');
    }
};