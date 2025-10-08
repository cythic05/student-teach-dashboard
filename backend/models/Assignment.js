const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    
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
    
    dueDate: { type: Date, required: true },
    totalMarks: { type: Number, default: 100 },
    
    attachments: [{
        filename: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now }
    }],
    
    submissions: [{
        student: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User' 
        },
        submittedAt: { type: Date, default: Date.now },
        files: [{
            filename: String,
            url: String
        }],
        marks: { type: Number, min: 0 },
        feedback: { type: String },
        status: { 
            type: String, 
            enum: ['submitted', 'graded', 'late'],
            default: 'submitted'
        },
        gradedAt: { type: Date },
        gradedBy: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User' 
        }
    }],
    
    allowLateSubmission: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Assignment', assignmentSchema);