const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patient');
const { body } = require('express-validator');

// Validation middleware
const profileUpdateValidation = [
    body('phone')
        .optional()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('dateOfBirth')
        .optional()
        .isDate()
        .withMessage('Please provide a valid date of birth'),
    body('gender')
        .optional()
        .isIn(['Male', 'Female', 'Other'])
        .withMessage('Please select a valid gender'),
    body('bloodGroup')
        .optional()
        .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
        .withMessage('Please select a valid blood group')
];

const appointmentBookingValidation = [
    body('doctorId')
        .isMongoId()
        .withMessage('Invalid doctor selected'),
    body('appointmentDate')
        .isDate()
        .withMessage('Please provide a valid appointment date'),
    body('timeSlot')
        .notEmpty()
        .withMessage('Please select a time slot'),
    body('reason')
        .trim()
        .isLength({ min: 10, max: 500 })
        .withMessage('Reason must be between 10 and 500 characters'),
    body('type')
        .isIn(['Consultation', 'Follow-up', 'Emergency', 'Routine Check-up', 'Procedure'])
        .withMessage('Please select a valid appointment type')
];

// Patient dashboard
router.get('/dashboard', patientController.getDashboard);

// Patient profile
router.get('/profile', patientController.getProfile);
router.post('/profile', profileUpdateValidation, patientController.updateProfile);

// Doctors
router.get('/doctors', patientController.getDoctors);

// Appointments
router.get('/book-appointment/:doctorId', patientController.bookAppointment);
router.post('/book-appointment', appointmentBookingValidation, patientController.createAppointment);
router.get('/appointments', patientController.getAppointments);
router.post('/appointments/:id/cancel', patientController.cancelAppointment);

// Medical history
router.get('/medical-history', patientController.getMedicalHistory);

module.exports = router;