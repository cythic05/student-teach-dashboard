const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/announcements
// @desc    Get announcements (filtered by role and audience)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const now = new Date();
        
        let query = {
            $or: [
                { expiresAt: { $gt: now } },
                { expiresAt: null }
            ],
            $or: [
                { 'audience.role': req.user.role },
                { 'audience.role': 'all' }
            ]
        };
        
        const announcements = await Announcement.find(query)
            .populate('author', 'name role')
            .sort({ isPinned: -1, createdAt: -1 });
        
        res.json(announcements);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/announcements/:id
// @desc    Get announcement by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id)
            .populate('author', 'name role email');
        
        if (!announcement) {
            return res.status(404).json({ msg: 'Announcement not found' });
        }
        
        // Mark as viewed
        const alreadyViewed = announcement.views.find(
            v => v.user.toString() === req.user.id
        );
        
        if (!alreadyViewed) {
            announcement.views.push({ user: req.user.id });
            await announcement.save();
        }
        
        res.json(announcement);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST /api/announcements
// @desc    Create announcement (Teacher/Admin only)
// @access  Private
router.post('/', [auth, upload.array('attachments', 5)], async (req, res) => {
    try {
        if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const { 
            title, content, type, priority, 
            audienceRole, departments, semesters, subjects,
            isPinned, expiresAt 
        } = req.body;
        
        const attachments = req.files ? req.files.map(file => ({
            filename: file.originalname,
            url: `/uploads/${file.filename}`
        })) : [];
        
        const announcement = new Announcement({
            title,
            content,
            author: req.user.id,
            type,
            priority,
            audience: {
                role: audienceRole ? JSON.parse(audienceRole) : ['all'],
                departments: departments ? JSON.parse(departments) : [],
                semesters: semesters ? JSON.parse(semesters) : [],
                subjects: subjects ? JSON.parse(subjects) : []
            },
            attachments,
            isPinned: isPinned === 'true',
            expiresAt: expiresAt || null
        });
        
        await announcement.save();
        
        res.json(announcement);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/announcements/:id
// @desc    Update announcement
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id);
        
        if (!announcement) {
            return res.status(404).json({ msg: 'Announcement not found' });
        }
        
        // Check authorization
        if (announcement.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ msg: 'Not authorized' });
        }
        
        const { title, content, type, priority, isPinned } = req.body;
        
        if (title) announcement.title = title;
        if (content) announcement.content = content;
        if (type) announcement.type = type;
        if (priority) announcement.priority = priority;
        if (isPinned !== undefined) announcement.isPinned = isPinned;
        
        announcement.updatedAt = Date.now();
        
        await announcement.save();
        
        res.json(announcement);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   DELETE /api/announcements/:id
// @desc    Delete announcement
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id);
        
        if (!announcement) {
            return res.status(404).json({ msg: 'Announcement not found' });
        }
        
        // Check authorization
        if (announcement.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ msg: 'Not authorized' });
        }
        
        await announcement.deleteOne();
        
        res.json({ msg: 'Announcement deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;