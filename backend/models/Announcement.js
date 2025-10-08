const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    
    author: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    
    type: { 
        type: String, 
        enum: ['general', 'urgent', 'event', 'exam', 'holiday'],
        default: 'general' 
    },
    
    priority: { 
        type: String, 
        enum: ['low', 'medium', 'high'],
        default: 'medium' 
    },
    
    // Who can see this announcement
    audience: {
        role: [{ type: String, enum: ['student', 'teacher', 'all'] }],
        departments: [{ type: String }],
        semesters: [{ type: Number }],
        subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }]
    },
    
    attachments: [{
        filename: String,
        url: String
    }],
    
    isPinned: { type: Boolean, default: false },
    expiresAt: { type: Date },
    
    views: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        viewedAt: { type: Date, default: Date.now }
    }],
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Announcement', announcementSchema);