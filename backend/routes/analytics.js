const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');
const Subject = require('../models/Subject');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/analytics/student
// @desc    Get student analytics
// @access  Private (Student)
router.get('/student', auth, async (req, res) => {
    try {
        if (req.user.role !== 'student') {
            return res.status(403).json({ msg: 'Access denied' });
        }

        // Get student's subjects
        const subjects = await Subject.find({ students: req.user.id })
            .populate('teacher', 'name');

        // Attendance Analytics
        const attendanceData = [];
        for (let subject of subjects) {
            const attendance = await Attendance.find({
                subject: subject._id,
                'records.student': req.user.id
            });

            let present = 0;
            let total = attendance.length;

            attendance.forEach(att => {
                const record = att.records.find(r => r.student.toString() === req.user.id);
                if (record && (record.status === 'present' || record.status === 'late')) {
                    present++;
                }
            });

            attendanceData.push({
                subject: subject.name,
                code: subject.code,
                present,
                total,
                percentage: total > 0 ? ((present / total) * 100).toFixed(2) : 0
            });
        }

        // Assignment Analytics
        const assignments = await Assignment.find({
            subject: { $in: subjects.map(s => s._id) }
        });

        let totalAssignments = 0;
        let submittedAssignments = 0;
        let gradedAssignments = 0;
        let totalMarksObtained = 0;
        let totalMaxMarks = 0;

        assignments.forEach(assignment => {
            totalAssignments++;
            const submission = assignment.submissions.find(
                sub => sub.student.toString() === req.user.id
            );
            if (submission) {
                submittedAssignments++;
                if (submission.status === 'graded') {
                    gradedAssignments++;
                    totalMarksObtained += submission.marks;
                    totalMaxMarks += assignment.totalMarks;
                }
            }
        });

        const assignmentStats = {
            total: totalAssignments,
            submitted: submittedAssignments,
            pending: totalAssignments - submittedAssignments,
            graded: gradedAssignments,
            averageScore: totalMaxMarks > 0 ? ((totalMarksObtained / totalMaxMarks) * 100).toFixed(2) : 0
        };

        // Overall Performance
        const overallAttendance = attendanceData.reduce((acc, curr) => {
            return acc + parseFloat(curr.percentage);
        }, 0) / (attendanceData.length || 1);

        res.json({
            subjects: subjects.length,
            attendance: attendanceData,
            overallAttendance: overallAttendance.toFixed(2),
            assignments: assignmentStats,
            performanceTrend: {
                attendance: overallAttendance >= 75 ? 'good' : overallAttendance >= 60 ? 'average' : 'poor',
                assignments: assignmentStats.averageScore >= 70 ? 'good' : assignmentStats.averageScore >= 50 ? 'average' : 'poor'
            }
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/analytics/teacher
// @desc    Get teacher analytics
// @access  Private (Teacher)
router.get('/teacher', auth, async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ msg: 'Access denied' });
        }

        // Get teacher's subjects
        const subjects = await Subject.find({ teacher: req.user.id })
            .populate('students', 'name rollNumber');

        // Total students across all subjects
        const totalStudents = subjects.reduce((acc, subject) => {
            return acc + subject.students.length;
        }, 0);

        // Assignment Analytics
        const assignments = await Assignment.find({ teacher: req.user.id });
        
        let totalSubmissions = 0;
        let gradedSubmissions = 0;
        let pendingGrading = 0;

        assignments.forEach(assignment => {
            totalSubmissions += assignment.submissions.length;
            assignment.submissions.forEach(sub => {
                if (sub.status === 'graded') {
                    gradedSubmissions++;
                } else {
                    pendingGrading++;
                }
            });
        });

        // Attendance Analytics
        const attendanceRecords = await Attendance.find({ teacher: req.user.id });
        
        const subjectWiseData = [];
        for (let subject of subjects) {
            const subjectAttendance = await Attendance.find({ subject: subject._id });
            
            subjectWiseData.push({
                subject: subject.name,
                code: subject.code,
                students: subject.students.length,
                classesHeld: subjectAttendance.length,
                assignments: assignments.filter(a => a.subject.toString() === subject._id.toString()).length
            });
        }

        res.json({
            subjects: subjects.length,
            totalStudents,
            assignments: {
                total: assignments.length,
                totalSubmissions,
                graded: gradedSubmissions,
                pendingGrading
            },
            classesHeld: attendanceRecords.length,
            subjectWiseData
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/analytics/subject/:subjectId
// @desc    Get subject-specific analytics
// @access  Private (Teacher)
router.get('/subject/:subjectId', auth, async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ msg: 'Access denied' });
        }

        const subject = await Subject.findById(req.params.subjectId)
            .populate('students', 'name rollNumber email');

        if (!subject || subject.teacher.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }

        // Student-wise attendance
        const studentAttendance = [];
        for (let student of subject.students) {
            const attendance = await Attendance.find({
                subject: subject._id,
                'records.student': student._id
            });

            let present = 0;
            let total = attendance.length;

            attendance.forEach(att => {
                const record = att.records.find(r => r.student.toString() === student._id.toString());
                if (record && (record.status === 'present' || record.status === 'late')) {
                    present++;
                }
            });

            studentAttendance.push({
                student: student.name,
                rollNumber: student.rollNumber,
                present,
                total,
                percentage: total > 0 ? ((present / total) * 100).toFixed(2) : 0
            });
        }

        // Assignment statistics
        const assignments = await Assignment.find({ subject: subject._id });
        
        res.json({
            subject: {
                name: subject.name,
                code: subject.code,
                students: subject.students.length
            },
            attendance: studentAttendance,
            assignments: assignments.length,
            averageAttendance: (studentAttendance.reduce((acc, curr) => acc + parseFloat(curr.percentage), 0) / (studentAttendance.length || 1)).toFixed(2)
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;