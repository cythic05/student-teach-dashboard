const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/assignments
// @desc    Get all assignments (filtered by role)
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let assignments;
        
        if (req.user.role === 'student') {
            // Get student's subjects
            const subjects = await Subject.find({ students: req.user.id });
            const subjectIds = subjects.map(s => s._id);
            
            assignments = await Assignment.find({ 
                subject: { $in: subjectIds },
                isActive: true 
            })
            .populate('subject', 'name code')
            .populate('teacher', 'name email')
            .sort({ dueDate: 1 });
            
            // Add submission status for each assignment
            assignments = assignments.map(assignment => {
                const submission = assignment.submissions.find(
                    sub => sub.student.toString() === req.user.id
                );
                return {
                    ...assignment.toObject(),
                    mySubmission: submission || null,
                    isSubmitted: !!submission
                };
            });
            
        } else if (req.user.role === 'teacher') {
            assignments = await Assignment.find({ teacher: req.user.id })
                .populate('subject', 'name code')
                .populate('submissions.student', 'name rollNumber email')
                .sort({ createdAt: -1 });
        }
        
        res.json(assignments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/assignments/:id
// @desc    Get assignment by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id)
            .populate('subject')
            .populate('teacher', 'name email')
            .populate('submissions.student', 'name rollNumber email');
        
        if (!assignment) {
            return res.status(404).json({ msg: 'Assignment not found' });
        }
        
        res.json(assignment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST /api/assignments
// @desc    Create assignment (Teacher only)
// @access  Private
router.post('/', [auth, upload.array('attachments', 5)], async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const { title, description, subject, dueDate, totalMarks, allowLateSubmission } = req.body;
        
        // Verify teacher teaches this subject
        const subjectDoc = await Subject.findById(subject);
        if (!subjectDoc || subjectDoc.teacher.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'You do not teach this subject' });
        }
        
        const attachments = req.files ? req.files.map(file => ({
            filename: file.originalname,
            url: `/uploads/${file.filename}`
        })) : [];
        
        const assignment = new Assignment({
            title,
            description,
            subject,
            teacher: req.user.id,
            dueDate,
            totalMarks,
            attachments,
            allowLateSubmission: allowLateSubmission === 'true'
        });
        
        await assignment.save();
        
        res.json(assignment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST /api/assignments/:id/submit
// @desc    Submit assignment (Student only)
// @access  Private
router.post('/:id/submit', [auth, upload.array('files', 3)], async (req, res) => {
    try {
        if (req.user.role !== 'student') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const assignment = await Assignment.findById(req.params.id);
        
        if (!assignment) {
            return res.status(404).json({ msg: 'Assignment not found' });
        }
        
        // Check if already submitted
        const existingSubmission = assignment.submissions.find(
            sub => sub.student.toString() === req.user.id
        );
        
        if (existingSubmission) {
            return res.status(400).json({ msg: 'Assignment already submitted' });
        }
        
        // Check due date
        const now = new Date();
        const dueDate = new Date(assignment.dueDate);
        const isLate = now > dueDate;
        
        if (isLate && !assignment.allowLateSubmission) {
            return res.status(400).json({ msg: 'Assignment submission deadline has passed' });
        }
        
        const files = req.files ? req.files.map(file => ({
            filename: file.originalname,
            url: `/uploads/${file.filename}`
        })) : [];
        
        const submission = {
            student: req.user.id,
            submittedAt: Date.now(),
            files,
            status: isLate ? 'late' : 'submitted'
        };
        
        assignment.submissions.push(submission);
        assignment.updatedAt = Date.now();
        
        await assignment.save();
        
        res.json({ msg: 'Assignment submitted successfully', assignment });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/assignments/:assignmentId/grade/:submissionId
// @desc    Grade assignment (Teacher only)
// @access  Private
router.put('/:assignmentId/grade/:submissionId', auth, async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const { marks, feedback } = req.body;
        
        const assignment = await Assignment.findById(req.params.assignmentId);
        
        if (!assignment) {
            return res.status(404).json({ msg: 'Assignment not found' });
        }
        
        // Check if teacher owns this assignment
        if (assignment.teacher.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }
        
        const submission = assignment.submissions.id(req.params.submissionId);
        
        if (!submission) {
            return res.status(404).json({ msg: 'Submission not found' });
        }
        
        submission.marks = marks;
        submission.feedback = feedback;
        submission.status = 'graded';
        submission.gradedAt = Date.now();
        submission.gradedBy = req.user.id;
        
        await assignment.save();
        
        res.json({ msg: 'Assignment graded successfully', assignment });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   DELETE /api/assignments/:id
// @desc    Delete assignment (Teacher only)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const assignment = await Assignment.findById(req.params.id);
        
        if (!assignment) {
            return res.status(404).json({ msg: 'Assignment not found' });
        }
        
        if (assignment.teacher.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }
        
        assignment.isActive = false;
        await assignment.save();
        
        res.json({ msg: 'Assignment deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;