const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth');
const { body } = require('express-validator');
const { isNotLoggedIn } = require('../middleware/auth');

// Validation middleware
const loginValidation = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
];

const doctorRegistrationValidation = [
    body('firstName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters long'),
    body('lastName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters long'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('phone')
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('specialization')
        .notEmpty()
        .withMessage('Please select a specialization'),
    body('licenseNumber')
        .notEmpty()
        .withMessage('License number is required'),
    body('experience')
        .isInt({ min: 0 })
        .withMessage('Experience must be a positive number'),
    body('education')
        .notEmpty()
        .withMessage('Education details are required'),
    body('hospital')
        .notEmpty()
        .withMessage('Hospital name is required'),
    body('consultationFee')
        .isFloat({ min: 0 })
        .withMessage('Consultation fee must be a positive number')
];

const patientRegistrationValidation = [
    body('firstName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters long'),
    body('lastName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters long'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('phone')
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('dateOfBirth')
        .isDate()
        .withMessage('Please provide a valid date of birth'),
    body('gender')
        .isIn(['Male', 'Female', 'Other'])
        .withMessage('Please select a valid gender'),
    body('bloodGroup')
        .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
        .withMessage('Please select a valid blood group'),
    body('emergencyContact.name')
        .notEmpty()
        .withMessage('Emergency contact name is required'),
    body('emergencyContact.phone')
        .isMobilePhone()
        .withMessage('Please provide a valid emergency contact phone number'),
    body('emergencyContact.relationship')
        .notEmpty()
        .withMessage('Emergency contact relationship is required')
];

const adminRegistrationValidation = [
    body('firstName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters long'),
    body('lastName')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters long'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('phone')
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('department')
        .notEmpty()
        .withMessage('Please select a department'),
    body('position')
        .notEmpty()
        .withMessage('Position is required'),
    body('employeeId')
        .notEmpty()
        .withMessage('Employee ID is required')
];

// Login routes
router.get('/login', isNotLoggedIn, AuthController.showLoginSelection);
router.get('/login/:role', isNotLoggedIn, AuthController.showLogin);
router.post('/login/:role', isNotLoggedIn, loginValidation, AuthController.login);

// Registration routes
router.get('/register', isNotLoggedIn, AuthController.showRegisterSelection);
router.get('/register/:role', isNotLoggedIn, AuthController.showRegister);

router.post('/register/doctor', isNotLoggedIn, doctorRegistrationValidation, AuthController.register);
router.post('/register/patient', isNotLoggedIn, patientRegistrationValidation, AuthController.register);
router.post('/register/admin', adminRegistrationValidation, AuthController.register); // Admin can create other admins

// Logout route
router.get('/logout', AuthController.logout);

// Forgot password routes
router.get('/forgot-password/:role', isNotLoggedIn, AuthController.showForgotPassword);
router.post('/forgot-password/:role', isNotLoggedIn, AuthController.forgotPassword);

module.exports = router;