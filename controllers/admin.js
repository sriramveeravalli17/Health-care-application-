const Admin = require('../models/Admin');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const { validationResult } = require('express-validator');

// Admin Dashboard
exports.getDashboard = async (req, res) => {
    try {
        const totalDoctors = await Doctor.countDocuments({ isActive: true });
        const totalPatients = await Patient.countDocuments({ isActive: true });
        const totalAppointments = await Appointment.countDocuments();
        const todayAppointments = await Appointment.countDocuments({
            appointmentDate: {
                $gte: new Date().setHours(0, 0, 0, 0),
                $lt: new Date().setHours(23, 59, 59, 999)
            }
        });

        const recentAppointments = await Appointment.find()
            .populate('patient', 'firstName lastName')
            .populate('doctor', 'firstName lastName specialization')
            .sort({ createdAt: -1 })
            .limit(5);

        const monthlyStats = await Appointment.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(new Date().getFullYear(), 0, 1)
                    }
                }
            },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.render('admin/dashboard', {
            totalDoctors,
            totalPatients,
            totalAppointments,
            todayAppointments,
            recentAppointments,
            monthlyStats,
            title: 'Admin Dashboard'
        });
    } catch (error) {
        req.flash('error', 'Error loading dashboard');
        res.redirect('/auth/login/admin');
    }
};

// Manage Doctors
exports.getDoctors = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;

        const doctors = await Doctor.find()
            .select('firstName lastName email specialization hospital isActive createdAt')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Doctor.countDocuments();
        const totalPages = Math.ceil(total / limit);

        res.render('admin/doctors', {
            doctors,
            currentPage: page,
            totalPages,
            title: 'Manage Doctors'
        });
    } catch (error) {
        req.flash('error', 'Error loading doctors');
        res.redirect('/admin/dashboard');
    }
};

// Toggle Doctor Status
exports.toggleDoctorStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const doctor = await Doctor.findById(id);

        if (!doctor) {
            req.flash('error', 'Doctor not found');
            return res.redirect('/admin/doctors');
        }

        doctor.isActive = !doctor.isActive;
        await doctor.save();

        req.flash('success', `Doctor ${doctor.isActive ? 'activated' : 'deactivated'} successfully`);
        res.redirect('/admin/doctors');
    } catch (error) {
        req.flash('error', 'Error updating doctor status');
        res.redirect('/admin/doctors');
    }
};

// Manage Patients
exports.getPatients = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;

        const patients = await Patient.find()
            .select('firstName lastName email phone dateOfBirth isActive createdAt')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Patient.countDocuments();
        const totalPages = Math.ceil(total / limit);

        res.render('admin/patients', {
            patients,
            currentPage: page,
            totalPages,
            title: 'Manage Patients'
        });
    } catch (error) {
        req.flash('error', 'Error loading patients');
        res.redirect('/admin/dashboard');
    }
};

// Toggle Patient Status
exports.togglePatientStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const patient = await Patient.findById(id);

        if (!patient) {
            req.flash('error', 'Patient not found');
            return res.redirect('/admin/patients');
        }

        patient.isActive = !patient.isActive;
        await patient.save();

        req.flash('success', `Patient ${patient.isActive ? 'activated' : 'deactivated'} successfully`);
        res.redirect('/admin/patients');
    } catch (error) {
        req.flash('error', 'Error updating patient status');
        res.redirect('/admin/patients');
    }
};

// Manage Appointments
exports.getAppointments = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const skip = (page - 1) * limit;

        const appointments = await Appointment.find()
            .populate('patient', 'firstName lastName phone')
            .populate('doctor', 'firstName lastName specialization')
            .sort({ appointmentDate: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Appointment.countDocuments();
        const totalPages = Math.ceil(total / limit);

        res.render('admin/appointments', {
            appointments,
            currentPage: page,
            totalPages,
            title: 'Manage Appointments'
        });
    } catch (error) {
        req.flash('error', 'Error loading appointments');
        res.redirect('/admin/dashboard');
    }
};

// Generate Reports
exports.getReports = async (req, res) => {
    try {
        const { startDate, endDate, type } = req.query;

        let matchCondition = {};
        if (startDate && endDate) {
            matchCondition.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const appointmentStats = await Appointment.aggregate([
            { $match: matchCondition },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const doctorStats = await Appointment.aggregate([
            { $match: matchCondition },
            {
                $group: {
                    _id: '$doctor',
                    appointmentCount: { $sum: 1 },
                    totalRevenue: { $sum: '$payment.amount' }
                }
            },
            {
                $lookup: {
                    from: 'doctors',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'doctor'
                }
            },
            { $unwind: '$doctor' },
            { $sort: { appointmentCount: -1 } },
            { $limit: 10 }
        ]);

        const monthlyRevenue = await Appointment.aggregate([
            {
                $match: {
                    ...matchCondition,
                    'payment.status': 'Paid'
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    revenue: { $sum: '$payment.amount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        res.render('admin/reports', {
            appointmentStats,
            doctorStats,
            monthlyRevenue,
            startDate,
            endDate,
            type,
            title: 'Reports & Analytics'
        });
    } catch (error) {
        req.flash('error', 'Error generating reports');
        res.redirect('/admin/dashboard');
    }
};

// Admin Profile
exports.getProfile = async (req, res) => {
    try {
        const admin = await Admin.findById(req.user._id);
        res.render('admin/profile', {
            admin,
            title: 'Admin Profile'
        });
    } catch (error) {
        req.flash('error', 'Error loading profile');
        res.redirect('/admin/dashboard');
    }
};

// Update Admin Profile
exports.updateProfile = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            req.flash('error', errors.array()[0].msg);
            return res.redirect('/admin/profile');
        }

        const admin = await Admin.findByIdAndUpdate(
            req.user._id,
            req.body,
            { new: true, runValidators: true }
        );

        req.flash('success', 'Profile updated successfully');
        res.redirect('/admin/profile');
    } catch (error) {
        req.flash('error', 'Error updating profile');
        res.redirect('/admin/profile');
    }
};