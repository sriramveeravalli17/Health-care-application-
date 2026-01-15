// Middleware to check if user is logged in
const isLoggedIn = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    req.flash('error', 'You must be logged in to access this page');
    res.redirect('/auth/login');
};

// Middleware to check if user is not logged in
const isNotLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return next();
    }
    
    // Redirect based on user role
    const role = req.user.role;
    switch (role) {
        case 'doctor':
            return res.redirect('/doctor/dashboard');
        case 'patient':
            return res.redirect('/patient/dashboard');
        case 'admin':
            return res.redirect('/admin/dashboard');
        default:
            return res.redirect('/');
    }
};

// Middleware to check user role
const checkRole = (requiredRole) => {
    return (req, res, next) => {
        if (req.user && req.user.role === requiredRole) {
            return next();
        }
        req.flash('error', 'You do not have permission to access this page');
        res.redirect('/auth/login');
    };
};

// Middleware to check multiple roles
const checkRoles = (allowedRoles) => {
    return (req, res, next) => {
        if (req.user && allowedRoles.includes(req.user.role)) {
            return next();
        }
        req.flash('error', 'You do not have permission to access this page');
        res.redirect('/auth/login');
    };
};

// Middleware to check admin permissions
const checkAdminPermission = (permission) => {
    return (req, res, next) => {
        if (req.user && req.user.role === 'admin') {
            if (req.user.isSuperAdmin || req.user.permissions[permission]) {
                return next();
            }
        }
        req.flash('error', 'You do not have permission to perform this action');
        res.redirect('/admin/dashboard');
    };
};

// Middleware to validate user ownership of resource
const checkOwnership = (Model, paramName = 'id') => {
    return async (req, res, next) => {
        try {
            const resourceId = req.params[paramName];
            const resource = await Model.findById(resourceId);
            
            if (!resource) {
                req.flash('error', 'Resource not found');
                return res.redirect('back');
            }

            // Check if user owns the resource or is admin
            if (req.user.role === 'admin' || 
                resource[req.user.role] && resource[req.user.role].toString() === req.user._id.toString()) {
                return next();
            }

            req.flash('error', 'You do not have permission to access this resource');
            res.redirect('back');
        } catch (error) {
            req.flash('error', 'An error occurred while checking permissions');
            res.redirect('back');
        }
    };
};

// Middleware to set user data in response locals
const setUserLocals = (req, res, next) => {
    res.locals.currentUser = req.user;
    next();
};

// Middleware to handle async errors
const catchAsync = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};

// Error handling middleware
const handleError = (err, req, res, next) => {
    const { statusCode = 500, message = 'Something went wrong!' } = err;
    
    // Log error in development
    if (process.env.NODE_ENV === 'development') {
        console.error(err);
    }
    
    req.flash('error', message);
    res.status(statusCode).redirect('back');
};

module.exports = {
    isLoggedIn,
    isNotLoggedIn,
    checkRole,
    checkRoles,
    checkAdminPermission,
    checkOwnership,
    setUserLocals,
    catchAsync,
    handleError
};