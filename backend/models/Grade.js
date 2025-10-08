const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
    student: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    
    subject: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Subject',
        required: true 
    },
    
    semester: { type: Number, required: true },
    
    assessments: [{
        type: { 
            type: String, 
            enum: ['assignment', 'quiz', 'midterm', 'final', 'project', 'attendance'],
            required: true 
        },
        name: { type: String },
        marksObtained: { type: Number, required: true },
        totalMarks: { type: Number, required: true },
        weightage: { type: Number }, // Percentage weightage
        date: { type: Date },
        remarks: { type: String }
    }],
    
    internal: { type: Number }, // Internal marks
    external: { type: Number }, // External marks
    total: { type: Number },
    grade: { type: String }, // A+, A, B+, etc.
    gpa: { type: Number },
    
    remarks: { type: String },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Compound index
gradeSchema.index({ student: 1, subject: 1, semester: 1 });

module.exports = mongoose.model('Grade', gradeSchema);