const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Subject = require('../models/Subject');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/attendance
// @desc    Get attendance records
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let attendance;
        
        if (req.user.role === 'student') {
            // Get student's subjects
            const subjects = await Subject.find({ students: req.user.id });
            const subjectIds = subjects.map(s => s._id);
            
            attendance = await Attendance.find({ 
                subject: { $in: subjectIds },
                'records.student': req.user.id
            })
            .populate('subject', 'name code')
            .populate('teacher', 'name')
            .sort({ date: -1 });
            
            // Calculate attendance percentage for each subject
            const attendanceStats = {};
            
            for (let subject of subjects) {
                const subjectAttendance = await Attendance.find({
                    subject: subject._id,
                    'records.student': req.user.id
                });
                
                let present = 0;
                let total = subjectAttendance.length;
                
                subjectAttendance.forEach(att => {
                    const record = att.records.find(r => r.student.toString() === req.user.id);
                    if (record && (record.status === 'present' || record.status === 'late')) {
                        present++;
                    }
                });
                
                attendanceStats[subject._id] = {
                    subject: subject.name,
                    code: subject.code,
                    present,
                    total,
                    percentage: total > 0 ? ((present / total) * 100).toFixed(2) : 0
                };
            }
            
            res.json({ attendance, stats: Object.values(attendanceStats) });
            
        } else if (req.user.role === 'teacher') {
            const { subjectId } = req.query;
            
            const query = { teacher: req.user.id };
            if (subjectId) query.subject = subjectId;
            
            attendance = await Attendance.find(query)
                .populate('subject', 'name code')
                .populate('records.student', 'name rollNumber')
                .sort({ date: -1 });
            
            res.json(attendance);
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST /api/attendance
// @desc    Mark attendance (Teacher only)
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const { subject, date, session, records } = req.body;
        
        // Verify teacher teaches this subject
        const subjectDoc = await Subject.findById(subject);
        if (!subjectDoc || subjectDoc.teacher.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'You do not teach this subject' });
        }
        
        // Check if attendance already marked for this date
        const existingAttendance = await Attendance.findOne({ subject, date });
        if (existingAttendance) {
            return res.status(400).json({ msg: 'Attendance already marked for this date' });
        }
        
        const attendance = new Attendance({
            subject,
            teacher: req.user.id,
            date,
            session,
            records,
            markedBy: req.user.id
        });
        
        await attendance.save();
        
        res.json(attendance);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/attendance/:id
// @desc    Update attendance (Teacher only)
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const { records } = req.body;
        
        const attendance = await Attendance.findById(req.params.id);
        
        if (!attendance) {
            return res.status(404).json({ msg: 'Attendance record not found' });
        }
        
        if (attendance.teacher.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }
        
        attendance.records = records;
        await attendance.save();
        
        res.json(attendance);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/attendance/student/:studentId
// @desc    Get specific student's attendance (Teacher/Admin)
// @access  Private
router.get('/student/:studentId', auth, async (req, res) => {
    try {
        if (req.user.role === 'student' && req.user.id !== req.params.studentId) {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const attendance = await Attendance.find({
            'records.student': req.params.studentId
        })
        .populate('subject', 'name code')
        .sort({ date: -1 });
        
        res.json(attendance);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;