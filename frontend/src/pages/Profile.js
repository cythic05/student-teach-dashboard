import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const Profile = () => {
    const { user, loadUser } = useContext(AuthContext);
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        department: ''
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                department: user.department || ''
            });
        }
    }, [user]);

    const { name, email, phone, department } = formData;

    const onChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await api.put(`/admin/users/${user.id}`, formData);
            setSuccess('Profile updated successfully!');
            setEditing(false);
            // Reload user data
            if (loadUser) loadUser();
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">👤 My Profile</h1>

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
                    ✅ {success}
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    ❌ {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Picture */}
                <div className="lg:col-span-1">
                    <div className="card text-center">
                        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-5xl font-bold mb-4">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
                        <p className="text-gray-600 capitalize">{user?.role}</p>
                        <div className="mt-4 space-y-2 text-sm">
                            {user?.role === 'student' && (
                                <>
                                    <p className="text-gray-600">
                                        Roll No: <span className="font-semibold">{user?.rollNumber}</span>
                                    </p>
                                    <p className="text-gray-600">
                                        Semester: <span className="font-semibold">{user?.semester}</span>
                                    </p>
                                    <p className="text-gray-600">
                                        Batch: <span className="font-semibold">{user?.batch}</span>
                                    </p>
                                </>
                            )}
                            {user?.role === 'teacher' && (
                                <>
                                    <p className="text-gray-600">
                                        Employee ID: <span className="font-semibold">{user?.employeeId}</span>
                                    </p>
                                    <p className="text-gray-600">
                                        Designation: <span className="font-semibold">{user?.designation}</span>
                                    </p>
                                </>
                            )}
                            <p className="text-gray-600">
                                Department: <span className="font-semibold">{user?.department}</span>
                            </p>
                        </div>
                        <div className="mt-6">
                            <span className={`badge ${user?.isActive ? 'badge-success' : 'badge-danger'}`}>
                                {user?.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Profile Information */}
                <div className="lg:col-span-2">
                    <div className="card">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Personal Information</h2>
                            {!editing && (
                                <button
                                    onClick={() => setEditing(true)}
                                    className="btn-primary"
                                >
                                    ✏️ Edit Profile
                                </button>
                            )}
                        </div>

                        {editing ? (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-gray-700 font-medium mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="input-field"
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
                                        value={email}
                                        onChange={onChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-700 font-medium mb-2">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="input-field"
                                        value={phone}
                                        onChange={onChange}
                                    />
                                </div>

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

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary disabled:opacity-50"
                                    >
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditing(false);
                                            setFormData({
                                                name: user.name || '',
                                                email: user.email || '',
                                                phone: user.phone || '',
                                                department: user.department || ''
                                            });
                                        }}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Full Name</p>
                                        <p className="font-semibold text-gray-800">{user?.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Email</p>
                                        <p className="font-semibold text-gray-800">{user?.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Phone</p>
                                        <p className="font-semibold text-gray-800">{user?.phone || 'Not provided'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Department</p>
                                        <p className="font-semibold text-gray-800">{user?.department}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Account Created</p>
                                        <p className="font-semibold text-gray-800">
                                            {new Date(user?.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Last Login</p>
                                        <p className="font-semibold text-gray-800">
                                            {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Account Stats */}
                    <div className="card mt-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Account Statistics</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center p-4 bg-blue-50 rounded-lg">
                                <p className="text-2xl font-bold text-blue-600">
                                    {user?.subjects?.length || 0}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">Subjects</p>
                            </div>
                            <div className="text-center p-4 bg-green-50 rounded-lg">
                                <p className="text-2xl font-bold text-green-600">
                                    {Math.floor(Math.random() * 100)}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">Activities</p>
                            </div>
                            <div className="text-center p-4 bg-purple-50 rounded-lg">
                                <p className="text-2xl font-bold text-purple-600">
                                    {Math.floor(Math.random() * 50)}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">Messages</p>
                            </div>
                            <div className="text-center p-4 bg-orange-50 rounded-lg">
                                <p className="text-2xl font-bold text-orange-600">
                                    {user?.role === 'student' ? user?.semester : 'N/A'}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">
                                    {user?.role === 'student' ? 'Semester' : 'Experience'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;