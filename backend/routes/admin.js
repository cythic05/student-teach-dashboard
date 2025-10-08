const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Subject = require('../models/Subject');
const Announcement = require('../models/Announcement');
const adminAuth = require('../middleware/adminAuth');

// @route   GET /api/admin/stats
// @desc    Get overall system statistics
// @access  Private (Admin only)
router.get('/stats', adminAuth, async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
        const totalTeachers = await User.countDocuments({ role: 'teacher', isActive: true });
        const totalSubjects = await Subject.countDocuments({ isActive: true });
        
        const studentsByDepartment = await User.aggregate([
            { $match: { role: 'student', isActive: true } },
            { $group: { _id: '$department', count: { $sum: 1 } } }
        ]);

        const studentsBySemester = await User.aggregate([
            { $match: { role: 'student', isActive: true } },
            { $group: { _id: '$semester', count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]);

        res.json({
            totalStudents,
            totalTeachers,
            totalSubjects,
            studentsByDepartment,
            studentsBySemester
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/admin/users
// @desc    Get all users with filters
// @access  Private (Admin only)
router.get('/users', adminAuth, async (req, res) => {
    try {
        const { role, department, semester, search } = req.query;
        
        let query = {};
        
        if (role) query.role = role;
        if (department) query.department = department;
        if (semester) query.semester = semester;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { rollNumber: { $regex: search, $options: 'i' } },
                { employeeId: { $regex: search, $options: 'i' } }
            ];
        }
        
        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 });
        
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/admin/users/:id
// @desc    Get user by ID
// @access  Private (Admin only)
router.get('/users/:id', adminAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('subjects');
        
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user
// @access  Private (Admin only)
router.put('/users/:id', adminAuth, async (req, res) => {
    try {
        const { name, email, department, semester, phone, isActive } = req.body;
        
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        
        if (name) user.name = name;
        if (email) user.email = email;
        if (department) user.department = department;
        if (semester) user.semester = semester;
        if (phone) user.phone = phone;
        if (isActive !== undefined) user.isActive = isActive;
        
        await user.save();
        
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   DELETE /api/admin/users/:id
// @desc    Deactivate user
// @access  Private (Admin only)
router.delete('/users/:id', adminAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        
        user.isActive = false;
        await user.save();
        
        res.json({ msg: 'User deactivated' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/admin/subjects
// @desc    Get all subjects
// @access  Private (Admin only)
router.get('/subjects', adminAuth, async (req, res) => {
    try {
        const subjects = await Subject.find()
            .populate('teacher', 'name email employeeId')
            .populate('students', 'name rollNumber');
        
        res.json(subjects);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST /api/admin/subjects
// @desc    Create subject
// @access  Private (Admin only)
router.post('/subjects', adminAuth, async (req, res) => {
    try {
        const { name, code, department, semester, credits, teacher, description } = req.body;
        
        // Check if subject code already exists
        let subject = await Subject.findOne({ code });
        if (subject) {
            return res.status(400).json({ msg: 'Subject code already exists' });
        }
        
        subject = new Subject({
            name,
            code,
            department,
            semester,
            credits,
            teacher,
            description
        });
        
        await subject.save();
        
        // Add subject to teacher's subjects
        await User.findByIdAndUpdate(teacher, {
            $push: { subjects: subject._id }
        });
        
        res.json(subject);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/admin/subjects/:id/assign-students
// @desc    Assign students to subject
// @access  Private (Admin only)
router.put('/subjects/:id/assign-students', adminAuth, async (req, res) => {
    try {
        const { studentIds } = req.body;
        
        const subject = await Subject.findById(req.params.id);
        
        if (!subject) {
            return res.status(404).json({ msg: 'Subject not found' });
        }
        
        // Add students to subject
        subject.students = [...new Set([...subject.students, ...studentIds])];
        await subject.save();
        
        // Add subject to students
        await User.updateMany(
            { _id: { $in: studentIds } },
            { $addToSet: { subjects: subject._id } }
        );
        
        res.json(subject);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;