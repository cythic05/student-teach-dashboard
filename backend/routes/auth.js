const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', async (req, res) => {
    try {
        const { 
            name, email, password, role, 
            rollNumber, semester, department, batch,
            employeeId, designation, phone 
        } = req.body;
        
        // Validation
        if (!name || !email || !password || !role) {
            return res.status(400).json({ msg: 'Please enter all required fields' });
        }
        
        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }
        
        // Create new user
        user = new User({
            name,
            email,
            password,
            role,
            phone
        });
        
        // Role-specific fields
        if (role === 'student') {
            if (!rollNumber || !semester || !department) {
                return res.status(400).json({ msg: 'Student details incomplete' });
            }
            user.rollNumber = rollNumber;
            user.semester = semester;
            user.department = department;
            user.batch = batch;
        } else if (role === 'teacher') {
            if (!employeeId || !department) {
                return res.status(400).json({ msg: 'Teacher details incomplete' });
            }
            user.employeeId = employeeId;
            user.department = department;
            user.designation = designation;
        }
        
        // Hash password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        
        await user.save();
        
        // Create JWT payload
        const payload = {
            user: {
                id: user.id,
                role: user.role,
                email: user.email
            }
        };
        
        // Sign token
        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '7d' },
            (err, token) => {
                if (err) throw err;
                res.json({ 
                    token, 
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        rollNumber: user.rollNumber,
                        semester: user.semester,
                        department: user.department
                    }
                });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Validation
        if (!email || !password) {
            return res.status(400).json({ msg: 'Please enter all fields' });
        }
        
        // Check for user
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }
        
        // Check if user is active
        if (!user.isActive) {
            return res.status(403).json({ msg: 'Account is deactivated. Contact admin.' });
        }
        
        // Validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }
        
        // Update last login
        user.lastLogin = Date.now();
        await user.save();
        
        // Create JWT payload
        const payload = {
            user: {
                id: user.id,
                role: user.role,
                email: user.email
            }
        };
        
        // Sign token
        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '7d' },
            (err, token) => {
                if (err) throw err;
                res.json({ 
                    token, 
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        rollNumber: user.rollNumber,
                        employeeId: user.employeeId,
                        semester: user.semester,
                        department: user.department,
                        profilePicture: user.profilePicture
                    }
                });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password')
            .populate('subjects');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;