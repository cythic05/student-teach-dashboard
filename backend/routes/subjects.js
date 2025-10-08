const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

// @route   GET /api/subjects
// @desc    Get subjects based on user role
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let subjects;
        
        if (req.user.role === 'student') {
            subjects = await Subject.find({ students: req.user.id })
                .populate('teacher', 'name email employeeId');
        } else if (req.user.role === 'teacher') {
            subjects = await Subject.find({ teacher: req.user.id })
                .populate('students', 'name rollNumber email');
        }
        
        res.json(subjects);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/subjects/:id
// @desc    Get subject by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id)
            .populate('teacher', 'name email employeeId')
            .populate('students', 'name rollNumber email');
        
        if (!subject) {
            return res.status(404).json({ msg: 'Subject not found' });
        }
        
        res.json(subject);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;