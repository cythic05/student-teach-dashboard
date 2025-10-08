const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/messages
// @desc    Get user's messages
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { type = 'inbox' } = req.query;
        
        let query = {};
        
        if (type === 'inbox') {
            query.receiver = req.user.id;
        } else if (type === 'sent') {
            query.sender = req.user.id;
        }
        
        const messages = await Message.find(query)
            .populate('sender', 'name email role rollNumber employeeId')
            .populate('receiver', 'name email role rollNumber employeeId')
            .sort({ createdAt: -1 });
        
        res.json(messages);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/messages/conversation/:userId
// @desc    Get conversation with specific user
// @access  Private
router.get('/conversation/:userId', auth, async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [
                { sender: req.user.id, receiver: req.params.userId },
                { sender: req.params.userId, receiver: req.user.id }
            ]
        })
        .populate('sender', 'name email role')
        .populate('receiver', 'name email role')
        .sort({ createdAt: 1 });
        
        // Mark messages as read
        await Message.updateMany(
            { sender: req.params.userId, receiver: req.user.id, isRead: false },
            { isRead: true, readAt: Date.now() }
        );
        
        res.json(messages);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST /api/messages
// @desc    Send message
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { receiver, subject, content } = req.body;
        
        // Verify receiver exists
        const receiverUser = await User.findById(receiver);
        if (!receiverUser) {
            return res.status(404).json({ msg: 'Receiver not found' });
        }
        
        // Students can only message teachers, teachers can message anyone
        if (req.user.role === 'student' && receiverUser.role !== 'teacher') {
            return res.status(403).json({ msg: 'Students can only message teachers' });
        }
        
        const message = new Message({
            sender: req.user.id,
            receiver,
            subject,
            content
        });
        
        await message.save();
        
        // Populate and return
        await message.populate('sender', 'name email role');
        await message.populate('receiver', 'name email role');
        
        res.json(message);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/messages/:id/read
// @desc    Mark message as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
    try {
        const message = await Message.findById(req.params.id);
        
        if (!message) {
            return res.status(404).json({ msg: 'Message not found' });
        }
        
        if (message.receiver.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }
        
        message.isRead = true;
        message.readAt = Date.now();
        await message.save();
        
        res.json(message);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/messages/teachers
// @desc    Get list of teachers (for students to message)
// @access  Private
router.get('/teachers/list', auth, async (req, res) => {
    try {
        const teachers = await User.find({ role: 'teacher', isActive: true })
            .select('name email employeeId department designation');
        
        res.json(teachers);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;