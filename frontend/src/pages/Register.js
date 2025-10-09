import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'student',
        rollNumber: '',
        employeeId: '',
        department: '',
        semester: '',
        phone: '',
        batch: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const { name, email, password, confirmPassword, role, rollNumber, employeeId, department, semester, phone, batch } = formData;

    const onChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
    }

    if (role === 'student' && (!rollNumber || !semester || !batch)) {
        setError('Please fill all student details');
        return;
    }

    if (role === 'teacher' && !employeeId) {
        setError('Please fill employee ID');
        return;
    }

    setLoading(true);

    // Add console logging to see what's being sent
    console.log('Sending registration data:', formData);

    try {
        await register(formData);
        navigate('/dashboard');
    } catch (err) {
        console.error('Registration error:', err);
        console.error('Error response:', err.response?.data);
        setError(err.response?.data?.msg || 'Registration failed. Please try again.');
    } finally {
        setLoading(false);
    }
};

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 py-12">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-2xl">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">Create Account</h1>
                    <p className="text-gray-600">Join EduDashboard today</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Role Selection */}
                    <div className="mb-6">
                        <label className="block text-gray-700 font-medium mb-2">I am a</label>
                        <div className="flex gap-4">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="role"
                                    value="student"
                                    checked={role === 'student'}
                                    onChange={onChange}
                                    className="mr-2"
                                />
                                <span>Student</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="role"
                                    value="teacher"
                                    checked={role === 'teacher'}
                                    onChange={onChange}
                                    className="mr-2"
                                />
                                <span>Teacher</span>
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Common Fields */}
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                className="input-field"
                                placeholder="John Doe"
                                value={name}
                                onChange={onChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Email</label>
                            <input
                                type="email"
                                name="email"
                                className="input-field"
                                placeholder="john@example.com"
                                value={email}
                                onChange={onChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="input-field"
                                placeholder="••••••••"
                                value={password}
                                onChange={onChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Confirm Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                className="input-field"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={onChange}
                                required
                            />
                        </div>

                        {/* Student-specific fields */}
                        {role === 'student' && (
                            <>
                                <div>
                                    <label className="block text-gray-700 font-medium mb-2">Roll Number</label>
                                    <input
                                        type="text"
                                        name="rollNumber"
                                        className="input-field"
                                        placeholder="2021001"
                                        value={rollNumber}
                                        onChange={onChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-700 font-medium mb-2">Semester</label>
                                    <select
                                        name="semester"
                                        className="input-field"
                                        value={semester}
                                        onChange={onChange}
                                        required
                                    >
                                        <option value="">Select Semester</option>
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                            <option key={sem} value={sem}>{sem}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-gray-700 font-medium mb-2">Batch</label>
                                    <input
                                        type="text"
                                        name="batch"
                                        className="input-field"
                                        placeholder="2021-2025"
                                        value={batch}
                                        onChange={onChange}
                                        required
                                    />
                                </div>
                            </>
                        )}

                        {/* Teacher-specific fields */}
                        {role === 'teacher' && (
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Employee ID</label>
                                <input
                                    type="text"
                                    name="employeeId"
                                    className="input-field"
                                    placeholder="EMP001"
                                    value={employeeId}
                                    onChange={onChange}
                                    required
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Department</label>
                            <select
                                name="department"
                                className="input-field"
                                value={department}
                                onChange={onChange}
                                required
                            >
                                <option value="">Select Department</option>
                                <option value="Computer Science">Computer Science</option>
                                <option value="AI & DS">AI & DS</option>
                                <option value="Information Technology">Information Technology</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Mechanical">Mechanical</option>
                                <option value="Civil">Civil</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Phone</label>
                            <input
                                type="tel"
                                name="phone"
                                className="input-field"
                                placeholder="+91 9876543210"
                                value={phone}
                                onChange={onChange}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold disabled:opacity-50"
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-600 hover:underline font-semibold">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;