const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Subject = require('./models/Subject');
const Assignment = require('./models/Assignment');
const Attendance = require('./models/Attendance');
const Announcement = require('./models/Announcement');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ MongoDB Connected');
    } catch (err) {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

const seedDatabase = async () => {
    try {
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Subject.deleteMany({});
        await Assignment.deleteMany({});
        await Attendance.deleteMany({});
        await Announcement.deleteMany({});

        console.log('👤 Creating users...');

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password', salt);

        // Create Admin
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@college.com',
            password: hashedPassword,
            role: 'admin',
            department: 'Administration',
            phone: '+91 9876543210',
            isActive: true
        });

        // Create Teachers
        const teachers = await User.insertMany([
            {
                name: 'Dr. Rajesh Kumar',
                email: 'rajesh@college.com',
                password: hashedPassword,
                role: 'teacher',
                employeeId: 'EMP001',
                department: 'AI & DS',
                designation: 'Professor',
                phone: '+91 9876543211',
                isActive: true
            },
            {
                name: 'Prof. Priya Sharma',
                email: 'priya@college.com',
                password: hashedPassword,
                role: 'teacher',
                employeeId: 'EMP002',
                department: 'AI & DS',
                designation: 'Assistant Professor',
                phone: '+91 9876543212',
                isActive: true
            },
            {
                name: 'Dr. Amit Patel',
                email: 'amit@college.com',
                password: hashedPassword,
                role: 'teacher',
                employeeId: 'EMP003',
                department: 'Computer Science',
                designation: 'Associate Professor',
                phone: '+91 9876543213',
                isActive: true
            }
        ]);

        // Create Students
        const students = await User.insertMany([
            {
                name: 'Aarav Gupta',
                email: 'aarav@student.com',
                password: hashedPassword,
                role: 'student',
                rollNumber: '2021001',
                semester: 5,
                department: 'AI & DS',
                batch: '2021-2025',
                phone: '+91 9876543220',
                isActive: true
            },
            {
                name: 'Diya Mehta',
                email: 'diya@student.com',
                password: hashedPassword,
                role: 'student',
                rollNumber: '2021002',
                semester: 5,
                department: 'AI & DS',
                batch: '2021-2025',
                phone: '+91 9876543221',
                isActive: true
            },
            {
                name: 'Rohan Singh',
                email: 'rohan@student.com',
                password: hashedPassword,
                role: 'student',
                rollNumber: '2021003',
                semester: 5,
                department: 'AI & DS',
                batch: '2021-2025',
                phone: '+91 9876543222',
                isActive: true
            },
            {
                name: 'Ananya Reddy',
                email: 'ananya@student.com',
                password: hashedPassword,
                role: 'student',
                rollNumber: '2021004',
                semester: 5,
                department: 'AI & DS',
                batch: '2021-2025',
                phone: '+91 9876543223',
                isActive: true
            },
            {
                name: 'Kabir Joshi',
                email: 'kabir@student.com',
                password: hashedPassword,
                role: 'student',
                rollNumber: '2021005',
                semester: 5,
                department: 'AI & DS',
                batch: '2021-2025',
                phone: '+91 9876543224',
                isActive: true
            }
        ]);

        console.log('📚 Creating subjects...');

        // Create Subjects
        const subjects = await Subject.insertMany([
            {
                name: 'Machine Learning',
                code: 'AIML501',
                department: 'AI & DS',
                semester: 5,
                credits: 4,
                teacher: teachers[0]._id,
                students: students.map(s => s._id),
                description: 'Introduction to Machine Learning algorithms and applications',
                isActive: true
            },
            {
                name: 'Deep Learning',
                code: 'AIML502',
                department: 'AI & DS',
                semester: 5,
                credits: 4,
                teacher: teachers[1]._id,
                students: students.map(s => s._id),
                description: 'Neural Networks and Deep Learning architectures',
                isActive: true
            },
            {
                name: 'Natural Language Processing',
                code: 'AIML503',
                department: 'AI & DS',
                semester: 5,
                credits: 3,
                teacher: teachers[0]._id,
                students: students.map(s => s._id),
                description: 'Processing and analyzing human language data',
                isActive: true
            },
            {
                name: 'Data Visualization',
                code: 'AIML504',
                department: 'AI & DS',
                semester: 5,
                credits: 3,
                teacher: teachers[1]._id,
                students: students.map(s => s._id),
                description: 'Techniques for visualizing complex data',
                isActive: true
            }
        ]);

        // Update users with subjects
        await User.updateMany(
            { _id: { $in: students.map(s => s._id) } },
            { $set: { subjects: subjects.map(s => s._id) } }
        );

        await User.updateOne(
            { _id: teachers[0]._id },
            { $set: { subjects: [subjects[0]._id, subjects[2]._id] } }
        );

        await User.updateOne(
            { _id: teachers[1]._id },
            { $set: { subjects: [subjects[1]._id, subjects[3]._id] } }
        );

        console.log('📝 Creating assignments...');

        // Create Assignments
        const assignments = await Assignment.insertMany([
            {
                title: 'Linear Regression Implementation',
                description: 'Implement linear regression from scratch using Python and NumPy',
                subject: subjects[0]._id,
                teacher: teachers[0]._id,
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                totalMarks: 100,
                allowLateSubmission: true,
                isActive: true,
                submissions: [
                    {
                        student: students[0]._id,
                        submittedAt: new Date(),
                        status: 'graded',
                        marks: 85,
                        feedback: 'Good work! Clean code and accurate results.'
                    },
                    {
                        student: students[1]._id,
                        submittedAt: new Date(),
                        status: 'graded',
                        marks: 92,
                        feedback: 'Excellent implementation with optimization!'
                    }
                ]
            },
            {
                title: 'CNN Image Classification',
                description: 'Build a CNN model for CIFAR-10 image classification',
                subject: subjects[1]._id,
                teacher: teachers[1]._id,
                dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
                totalMarks: 100,
                allowLateSubmission: false,
                isActive: true
            },
            {
                title: 'Sentiment Analysis Project',
                description: 'Perform sentiment analysis on movie reviews dataset',
                subject: subjects[2]._id,
                teacher: teachers[0]._id,
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
                totalMarks: 100,
                allowLateSubmission: true,
                isActive: true
            }
        ]);

        console.log('✅ Creating attendance records...');

        // Create Attendance Records
        const attendanceRecords = [];
        for (let i = 0; i < 10; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            for (const subject of subjects) {
                attendanceRecords.push({
                    subject: subject._id,
                    teacher: subject.teacher,
                    date: date,
                    session: 'lecture',
                    records: students.map(student => ({
                        student: student._id,
                        status: Math.random() > 0.2 ? 'present' : 'absent', // 80% attendance rate
                        markedAt: date
                    })),
                    markedBy: subject.teacher
                });
            }
        }

        await Attendance.insertMany(attendanceRecords);

        console.log('📢 Creating announcements...');

        // Create Announcements
        await Announcement.insertMany([
            {
                title: 'Welcome to Semester 5!',
                content: 'Welcome all students to the new semester. Please check your timetables and subject registrations.',
                author: admin._id,
                type: 'general',
                priority: 'high',
                audience: {
                    role: ['student'],
                    departments: ['AI & DS'],
                    semesters: [5]
                },
                isPinned: true
            },
            {
                title: 'Mid-Semester Examination Schedule',
                content: 'Mid-semester exams will be conducted from 15th to 20th of next month. Detailed schedule will be shared soon.',
                author: admin._id,
                type: 'exam',
                priority: 'high',
                audience: {
                    role: ['all']
                },
                isPinned: true
            },
            {
                title: 'Tech Fest 2024',
                content: 'Annual tech fest is scheduled for next month. Registrations are now open for all events.',
                author: admin._id,
                type: 'event',
                priority: 'medium',
                audience: {
                    role: ['all']
                },
                isPinned: false
            },
            {
                title: 'Library Timings Extended',
                content: 'Library will remain open till 10 PM during exam preparation period.',
                author: admin._id,
                type: 'general',
                priority: 'low',
                audience: {
                    role: ['all']
                },
                isPinned: false
            }
        ]);

        console.log('\n✅ Database seeded successfully!');
        console.log('\n📋 Sample Login Credentials:');
        console.log('━'.repeat(50));
        console.log('ADMIN:');
        console.log('  Email: admin@college.com');
        console.log('  Password: password');
        console.log('\nTEACHER:');
        console.log('  Email: rajesh@college.com');
        console.log('  Password: password');
        console.log('\nSTUDENT:');
        console.log('  Email: aarav@student.com');
        console.log('  Password: password');
        console.log('━'.repeat(50));
        console.log('\n📊 Summary:');
        console.log(`  - Users: ${1 + teachers.length + students.length}`);
        console.log(`  - Subjects: ${subjects.length}`);
        console.log(`  - Assignments: ${assignments.length}`);
        console.log(`  - Attendance Records: ${attendanceRecords.length}`);
        console.log(`  - Announcements: 4`);
        console.log('\n');

    } catch (err) {
        console.error('❌ Error seeding database:', err);
    } finally {
        mongoose.connection.close();
    }
};

// Run seed
connectDB().then(() => seedDatabase());