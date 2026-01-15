const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const adminSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    phone: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true,
        enum: [
            'IT Department',
            'Human Resources',
            'Finance',
            'Operations',
            'Medical Administration',
            'Patient Services',
            'Quality Assurance',
            'Facility Management'
        ]
    },
    position: {
        type: String,
        required: true
    },
    employeeId: {
        type: String,
        required: true,
        unique: true
    },
    permissions: {
        manageUsers: {
            type: Boolean,
            default: false
        },
        manageDoctors: {
            type: Boolean,
            default: false
        },
        managePatients: {
            type: Boolean,
            default: false
        },
        manageAppointments: {
            type: Boolean,
            default: false
        },
        viewReports: {
            type: Boolean,
            default: false
        },
        systemSettings: {
            type: Boolean,
            default: false
        },
        billing: {
            type: Boolean,
            default: false
        },
        inventory: {
            type: Boolean,
            default: false
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isSuperAdmin: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        default: 'admin'
    },
    lastLogin: {
        type: Date
    },
    profileImage: {
        url: String,
        filename: String
    }
}, {
    timestamps: true
});

// Virtual for full name
adminSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Hash password before saving
adminSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Compare password method
adminSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Check if admin has specific permission
adminSchema.methods.hasPermission = function(permission) {
    return this.isSuperAdmin || this.permissions[permission];
};

module.exports = mongoose.model('Admin', adminSchema);