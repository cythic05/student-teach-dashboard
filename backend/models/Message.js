const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    
    receiver: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    
    subject: { type: String },
    content: { type: String, required: true },
    
    attachments: [{
        filename: String,
        url: String
    }],
    
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
    
    // For threading/conversations
    conversationId: { type: String },
    replyTo: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Message' 
    },
    
    isStarred: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    
    createdAt: { type: Date, default: Date.now }
});

// Index for efficient queries
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ conversationId: 1 });

module.exports = mongoose.model('Message', messageSchema);