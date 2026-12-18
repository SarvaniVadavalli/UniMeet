const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        facultyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        slotId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TimeSlot',
            required: true,
        },
        status: {
            type: String,
            enum: ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'],
            default: 'PENDING',
            required: true,
        },
        agenda: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        responseNote: {
            type: String,
            trim: true,
            maxlength: 500,
            default: '',
        },
    },
    {
        timestamps: true,
    }
);

// Prevent multiple active appointments for the same time slot while allowing re-booking after rejection/cancellation
appointmentSchema.index(
    { slotId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: { $in: ['PENDING', 'APPROVED', 'COMPLETED'] },
        },
    }
);

const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = Appointment;
