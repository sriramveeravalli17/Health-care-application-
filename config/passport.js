const LocalStrategy = require('passport-local').Strategy;
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Admin = require('../models/Admin');

module.exports = function(passport) {
    // Serialize user for session
    passport.serializeUser((user, done) => {
        done(null, { id: user._id, role: user.role });
    });

    // Deserialize user from session
    passport.deserializeUser(async (data, done) => {
        try {
            let user;
            switch (data.role) {
                case 'doctor':
                    user = await Doctor.findById(data.id);
                    break;
                case 'patient':
                    user = await Patient.findById(data.id);
                    break;
                case 'admin':
                    user = await Admin.findById(data.id);
                    break;
                default:
                    return done(new Error('Invalid user role'));
            }
            done(null, user);
        } catch (error) {
            done(error, null);
        }
    });

    // Doctor Local Strategy
    passport.use('doctor-local', new LocalStrategy({
        usernameField: 'email',
        passwordField: 'password'
    }, async (email, password, done) => {
        try {
            const doctor = await Doctor.findOne({ email: email.toLowerCase() });
            if (!doctor) {
                return done(null, false, { message: 'Invalid email or password' });
            }

            if (!doctor.isActive) {
                return done(null, false, { message: 'Account has been deactivated' });
            }

            const isValidPassword = await doctor.comparePassword(password);
            if (!isValidPassword) {
                return done(null, false, { message: 'Invalid email or password' });
            }

            return done(null, doctor);
        } catch (error) {
            return done(error);
        }
    }));

    // Patient Local Strategy
    passport.use('patient-local', new LocalStrategy({
        usernameField: 'email',
        passwordField: 'password'
    }, async (email, password, done) => {
        try {
            const patient = await Patient.findOne({ email: email.toLowerCase() });
            if (!patient) {
                return done(null, false, { message: 'Invalid email or password' });
            }

            if (!patient.isActive) {
                return done(null, false, { message: 'Account has been deactivated' });
            }

            const isValidPassword = await patient.comparePassword(password);
            if (!isValidPassword) {
                return done(null, false, { message: 'Invalid email or password' });
            }

            return done(null, patient);
        } catch (error) {
            return done(error);
        }
    }));

    // Admin Local Strategy
    passport.use('admin-local', new LocalStrategy({
        usernameField: 'email',
        passwordField: 'password'
    }, async (email, password, done) => {
        try {
            const admin = await Admin.findOne({ email: email.toLowerCase() });
            if (!admin) {
                return done(null, false, { message: 'Invalid email or password' });
            }

            if (!admin.isActive) {
                return done(null, false, { message: 'Account has been deactivated' });
            }

            const isValidPassword = await admin.comparePassword(password);
            if (!isValidPassword) {
                return done(null, false, { message: 'Invalid email or password' });
            }

            // Update last login
            admin.lastLogin = new Date();
            await admin.save();

            return done(null, admin);
        } catch (error) {
            return done(error);
        }
    }));
};