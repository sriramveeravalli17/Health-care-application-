const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const { body } = require('express-validator');
const { checkAdminPermission } = require('../middleware/auth');

// Validation middleware
const profileUpdateValidation = [
    body('phone')
        .optional()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('department')
        .optional()
        .notEmpty()
        .withMessage('Please select a department'),
    body('position')
        .optional()
        .notEmpty()
        .withMessage('Position is required')
];

// Admin dashboard
router.get('/dashboard', adminController.getDashboard);

// Admin profile
router.get('/profile', adminController.getProfile);
router.post('/profile', profileUpdateValidation, adminController.updateProfile);

// Doctor management
router.get('/doctors', checkAdminPermission('manageDoctors'), adminController.getDoctors);
router.post('/doctors/:id/toggle-status', checkAdminPermission('manageDoctors'), adminController.toggleDoctorStatus);

// Patient management
router.get('/patients', checkAdminPermission('managePatients'), adminController.getPatients);
router.post('/patients/:id/toggle-status', checkAdminPermission('managePatients'), adminController.togglePatientStatus);

// Appointment management
router.get('/appointments', checkAdminPermission('manageAppointments'), adminController.getAppointments);

// Reports
router.get('/reports', checkAdminPermission('viewReports'), adminController.getReports);

module.exports = router;