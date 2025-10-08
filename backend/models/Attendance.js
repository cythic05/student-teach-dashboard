const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    subject: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Subject',
        required: true 
    },
    
    teacher: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    
    date: { type: Date, required: true },
    
    session: { 
        type: String, 
        enum: ['lecture', 'lab', 'tutorial'],
        default: 'lecture'
    },
    
    records: [{
        student: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User' 
        },
        status: { 
            type: String, 
            enum: ['present', 'absent', 'late', 'excused'],
            required: true 
        },
        markedAt: { type: Date, default: Date.now },
        remarks: { type: String }
    }],
    
    totalClasses: { type: Number, default: 1 },
    markedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    
    createdAt: { type: Date, default: Date.now }
});

// Create compound index for efficient queries
attendanceSchema.index({ subject: 1, date: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);