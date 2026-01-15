const passport = require('passport');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Admin = require('../models/Admin');
const { validationResult } = require('express-validator');

// Authentication Controller
class AuthController {
    // Show login selection page
    static showLoginSelection(req, res) {
        res.render('auth/login-selection', { title: 'Login - Healthcare System' });
    }

    // Show role-specific login forms
    static showLogin(req, res) {
        const { role } = req.params;
        if (!['doctor', 'patient', 'admin'].includes(role)) {
            req.flash('error', 'Invalid user type');
            return res.redirect('/auth/login');
        }
        res.render(`auth/login-${role}`, { 
            title: `${role.charAt(0).toUpperCase() + role.slice(1)} Login`,
            role 
        });
    }

    // Handle login for all roles
    static async login(req, res, next) {
        const { role } = req.params;
        const { email, password } = req.body;

        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                req.flash('error', errors.array()[0].msg);
                return res.redirect(`/auth/login/${role}`);
            }

            let Model;
            let redirectPath;

            switch (role) {
                case 'doctor':
                    Model = Doctor;
                    redirectPath = '/doctor/dashboard';
                    break;
                case 'patient':
                    Model = Patient;
                    redirectPath = '/patient/dashboard';
                    break;
                case 'admin':
                    Model = Admin;
                    redirectPath = '/admin/dashboard';
                    break;
                default:
                    req.flash('error', 'Invalid user type');
                    return res.redirect('/auth/login');
            }

            const user = await Model.findOne({ email: email.toLowerCase() });

            if (!user || !await user.comparePassword(password)) {
                req.flash('error', 'Invalid email or password');
                return res.redirect(`/auth/login/${role}`);
            }

            if (!user.isActive) {
                req.flash('error', 'Your account has been deactivated. Please contact support.');
                return res.redirect(`/auth/login/${role}`);
            }

            // Log the user in
            req.login(user, (err) => {
                if (err) {
                    req.flash('error', 'Login failed');
                    return res.redirect(`/auth/login/${role}`);
                }

                // Update last login for admin
                if (role === 'admin') {
                    user.lastLogin = new Date();
                    user.save();
                }

                req.flash('success', `Welcome back, ${user.firstName}!`);
                res.redirect(redirectPath);
            });

        } catch (error) {
            req.flash('error', 'An error occurred during login');
            res.redirect(`/auth/login/${role}`);
        }
    }

    // Show registration selection page
    static showRegisterSelection(req, res) {
        res.render('auth/register-selection', { title: 'Register - Healthcare System' });
    }

    // Show role-specific registration forms
    static showRegister(req, res) {
        const { role } = req.params;
        if (!['doctor', 'patient', 'admin'].includes(role)) {
            req.flash('error', 'Invalid user type');
            return res.redirect('/auth/register');
        }
        res.render(`auth/register-${role}`, { 
            title: `${role.charAt(0).toUpperCase() + role.slice(1)} Registration`,
            role 
        });
    }

    // Handle registration for all roles
    static async register(req, res) {
        const { role } = req.params;

        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                req.flash('error', errors.array()[0].msg);
                return res.redirect(`/auth/register/${role}`);
            }

            let Model;
            let redirectPath;
            let userData = { ...req.body };

            switch (role) {
                case 'doctor':
                    Model = Doctor;
                    redirectPath = '/doctor/dashboard';
                    break;
                case 'patient':
                    Model = Patient;
                    redirectPath = '/patient/dashboard';
                    break;
                case 'admin':
                    Model = Admin;
                    redirectPath = '/admin/dashboard';
                    // Admin registration requires special permissions
                    if (!req.user || req.user.role !== 'admin' || !req.user.isSuperAdmin) {
                        req.flash('error', 'Unauthorized to create admin accounts');
                        return res.redirect('/auth/login/admin');
                    }
                    break;
                default:
                    req.flash('error', 'Invalid user type');
                    return res.redirect('/auth/register');
            }

            // Check if email already exists
            const existingUser = await Model.findOne({ email: userData.email.toLowerCase() });
            if (existingUser) {
                req.flash('error', 'Email already registered');
                return res.redirect(`/auth/register/${role}`);
            }

            // Create new user
            const newUser = new Model(userData);
            await newUser.save();

            // Auto-login after registration (except for admin creation by another admin)
            if (role !== 'admin' || !req.user) {
                req.login(newUser, (err) => {
                    if (err) {
                        req.flash('error', 'Registration successful but login failed');
                        return res.redirect(`/auth/login/${role}`);
                    }
                    req.flash('success', `Welcome, ${newUser.firstName}! Your account has been created.`);
                    res.redirect(redirectPath);
                });
            } else {
                req.flash('success', 'Admin account created successfully');
                res.redirect('/admin/dashboard');
            }

        } catch (error) {
            if (error.code === 11000) {
                const field = Object.keys(error.keyPattern)[0];
                req.flash('error', `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`);
            } else {
                req.flash('error', 'Registration failed. Please try again.');
            }
            res.redirect(`/auth/register/${role}`);
        }
    }

    // Logout
    static logout(req, res) {
        const userRole = req.user ? req.user.role : null;
        req.logout((err) => {
            if (err) {
                req.flash('error', 'Error during logout');
                return res.redirect('/');
            }
            req.flash('success', 'You have been logged out successfully');
            res.redirect('/');
        });
    }

    // Forgot Password
    static showForgotPassword(req, res) {
        const { role } = req.params;
        res.render('auth/forgot-password', { 
            title: 'Forgot Password',
            role 
        });
    }

    // Handle Forgot Password
    static async forgotPassword(req, res) {
        const { role } = req.params;
        const { email } = req.body;

        try {
            let Model;
            switch (role) {
                case 'doctor':
                    Model = Doctor;
                    break;
                case 'patient':
                    Model = Patient;
                    break;
                case 'admin':
                    Model = Admin;
                    break;
                default:
                    req.flash('error', 'Invalid user type');
                    return res.redirect('/auth/login');
            }

            const user = await Model.findOne({ email: email.toLowerCase() });
            
            if (!user) {
                req.flash('error', 'No account found with that email address');
                return res.redirect(`/auth/forgot-password/${role}`);
            }

            // In a real application, you would send a password reset email here
            // For now, we'll just show a success message
            req.flash('success', 'Password reset instructions have been sent to your email');
            res.redirect(`/auth/login/${role}`);

        } catch (error) {
            req.flash('error', 'An error occurred. Please try again.');
            res.redirect(`/auth/forgot-password/${role}`);
        }
    }
}

module.exports = AuthController;