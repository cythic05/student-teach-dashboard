const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { 
        type: String, 
        enum: ['student', 'teacher', 'admin'], 
        required: true 
    },
    
    // Student specific
    rollNumber: { type: String, sparse: true, unique: true },
    semester: { type: Number, min: 1, max: 8 },
    department: { type: String },
    batch: { type: String }, // e.g., "2021-2025"
    
    // Teacher specific
    employeeId: { type: String, sparse: true, unique: true },
    designation: { type: String }, // Professor, Assistant Professor, etc.
    
    // Common
    phone: { type: String },
    profilePicture: { type: String, default: '' },
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Update timestamp on save
userSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('User', userSchema);