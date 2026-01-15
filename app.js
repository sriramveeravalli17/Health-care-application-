const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('express-flash');
const methodOverride = require('method-override');
const passport = require('passport');
const expressLayouts = require('express-ejs-layouts');
require('dotenv').config();

const app = express();

// Import routes
const authRoutes = require('./routes/auth');
const doctorRoutes = require('./routes/doctor');
const patientRoutes = require('./routes/patient');
const adminRoutes = require('./routes/admin');

// Import middleware
const { isLoggedIn, checkRole } = require('./middleware/auth');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
    console.log('⚠️  MongoDB is not running. Please start MongoDB to use database features.');
    console.log('💡 The app will still run but without database functionality.');
});
db.once('open', () => {
    console.log('✅ Connected to MongoDB successfully');
});

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/boilerplate');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
const sessionConfig = {
    name: 'healthcareSession',
    secret: process.env.SESSION_SECRET || 'thisisasecret',
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare',
        touchAfter: 24 * 3600 // lazy session update
    }),
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};

app.use(session(sessionConfig));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

// Passport configuration
require('./config/passport')(passport);

// Global middleware to pass user info to all templates
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

// Routes
app.get('/', (req, res) => {
    res.render('index');
});

app.use('/auth', authRoutes);
app.use('/doctor', isLoggedIn, checkRole('doctor'), doctorRoutes);
app.use('/patient', isLoggedIn, checkRole('patient'), patientRoutes);
app.use('/admin', isLoggedIn, checkRole('admin'), adminRoutes);

// Error handling
app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    if (!err.message) err.message = 'Something went wrong!';
    res.status(statusCode).render('error', { err });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
    console.log(`Healthcare Management System running on port ${PORT}`);
    console.log(`Open your browser and navigate to: http://localhost:${PORT}`);
});