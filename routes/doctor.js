const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctor');
const { body } = require('express-validator');

// Validation middleware
const profileUpdateValidation = [
    body('phone')
        .optional()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('consultationFee')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Consultation fee must be a positive number'),
    body('experience')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Experience must be a positive number')
];

const appointmentUpdateValidation = [
    body('status')
        .isIn(['Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'No Show'])
        .withMessage('Please select a valid status'),
    body('notes')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Notes must be less than 1000 characters')
];

// Doctor dashboard
router.get('/dashboard', doctorController.getDashboard);

// Doctor profile
router.get('/profile', doctorController.getProfile);
router.post('/profile', profileUpdateValidation, doctorController.updateProfile);

// Appointments
router.get('/appointments', doctorController.getAppointments);
router.post('/appointments/:id/update', appointmentUpdateValidation, doctorController.updateAppointmentStatus);

// Schedule
router.get('/schedule', doctorController.getTodaySchedule);

// Patient records
router.get('/patients', doctorController.getPatientRecords);

module.exports = router;