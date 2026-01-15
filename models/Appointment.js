const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    appointmentDate: {
        type: Date,
        required: true
    },
    timeSlot: {
        start: {
            type: String,
            required: true
        },
        end: {
            type: String,
            required: true
        }
    },
    reason: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        required: true,
        enum: ['Scheduled', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'No Show'],
        default: 'Scheduled'
    },
    type: {
        type: String,
        required: true,
        enum: ['Consultation', 'Follow-up', 'Emergency', 'Routine Check-up', 'Procedure'],
        default: 'Consultation'
    },
    notes: {
        patient: String,
        doctor: String
    },
    prescription: {
        medications: [{
            name: String,
            dosage: String,
            frequency: String,
            duration: String,
            instructions: String
        }],
        labTests: [String],
        followUpDate: Date,
        recommendations: String
    },
    payment: {
        amount: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            enum: ['Pending', 'Paid', 'Refunded'],
            default: 'Pending'
        },
        method: {
            type: String,
            enum: ['Cash', 'Card', 'Insurance', 'Online'],
            default: 'Cash'
        },
        transactionId: String
    },
    rating: {
        score: {
            type: Number,
            min: 1,
            max: 5
        },
        review: String,
        date: Date
    }
}, {
    timestamps: true
});

// Virtual for appointment duration
appointmentSchema.virtual('duration').get(function() {
    const start = new Date(`1970-01-01T${this.timeSlot.start}:00`);
    const end = new Date(`1970-01-01T${this.timeSlot.end}:00`);
    return (end - start) / (1000 * 60); // duration in minutes
});

// Pre-save middleware to update patient and doctor appointment arrays
appointmentSchema.post('save', async function() {
    const Patient = mongoose.model('Patient');
    const Doctor = mongoose.model('Doctor');
    
    await Patient.findByIdAndUpdate(this.patient, {
        $addToSet: { appointments: this._id }
    });
    
    await Doctor.findByIdAndUpdate(this.doctor, {
        $addToSet: { appointments: this._id }
    });
});

module.exports = mongoose.model('Appointment', appointmentSchema);