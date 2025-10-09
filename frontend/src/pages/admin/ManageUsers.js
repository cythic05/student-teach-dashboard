import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import Modal from '../../components/shared/Modal';

const ManageUsers = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [filters, setFilters] = useState({
        role: searchParams.get('role') || 'all',
        department: 'all',
        semester: 'all',
        search: ''
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [filters, users]);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (err) {
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...users];

        if (filters.role !== 'all') {
            filtered = filtered.filter(u => u.role === filters.role);
        }

        if (filters.department !== 'all') {
            filtered = filtered.filter(u => u.department === filters.department);
        }

        if (filters.semester !== 'all') {
            filtered = filtered.filter(u => u.semester === parseInt(filters.semester));
        }

        if (filters.search) {
            filtered = filtered.filter(u =>
                u.name.toLowerCase().includes(filters.search.toLowerCase()) ||
                u.email.toLowerCase().includes(filters.search.toLowerCase()) ||
                u.rollNumber?.toLowerCase().includes(filters.search.toLowerCase()) ||
                u.employeeId?.toLowerCase().includes(filters.search.toLowerCase())
            );
        }

        setFilteredUsers(filtered);
    };

    const handleFilterChange = (key, value) => {
        setFilters({ ...filters, [key]: value });
    };

    const handleEdit = (user) => {
        setSelectedUser(user);
        setShowEditModal(true);
    };

    const handleUpdateUser = async (updatedData) => {
        try {
            await api.put(`/admin/users/${selectedUser._id}`, updatedData);
            await fetchUsers();
            setShowEditModal(false);
            setSelectedUser(null);
        } catch (err) {
            console.error('Error updating user:', err);
            alert('Failed to update user');
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        if (window.confirm(`Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this user?`)) {
            try {
                await api.put(`/admin/users/${userId}`, { isActive: !currentStatus });
                await fetchUsers();
            } catch (err) {
                console.error('Error updating user status:', err);
                alert('Failed to update user status');
            }
        }
    };

    const departments = ['Computer Science', 'AI & DS', 'Information Technology', 'Electronics', 'Mechanical', 'Civil'];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">👥 Manage Users</h1>
                <p className="text-gray-600 mt-2">View and manage all system users</p>
            </div>

            {/* Filters */}
            <div className="card mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Search</label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Name, email, ID..."
                            value={filters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Role</label>
                        <select
                            className="input-field"
                            value={filters.role}
                            onChange={(e) => handleFilterChange('role', e.target.value)}
                        >
                            <option value="all">All Roles</option>
                            <option value="student">Students</option>
                            <option value="teacher">Teachers</option>
                            <option value="admin">Admins</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Department</label>
                        <select
                            className="input-field"
                            value={filters.department}
                            onChange={(e) => handleFilterChange('department', e.target.value)}
                        >
                            <option value="all">All Departments</option>
                            {departments.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Semester</label>
                        <select
                            className="input-field"
                            value={filters.semester}
                            onChange={(e) => handleFilterChange('semester', e.target.value)}
                        >
                            <option value="all">All Semesters</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                <option key={sem} value={sem}>Semester {sem}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="card bg-blue-50">
                    <p className="text-sm text-gray-600">Total Users</p>
                    <p className="text-2xl font-bold text-blue-600">{filteredUsers.length}</p>
                </div>
                <div className="card bg-green-50">
                    <p className="text-sm text-gray-600">Active</p>
                    <p className="text-2xl font-bold text-green-600">
                        {filteredUsers.filter(u => u.isActive).length}
                    </p>
                </div>
                <div className="card bg-purple-50">
                    <p className="text-sm text-gray-600">Students</p>
                    <p className="text-2xl font-bold text-purple-600">
                        {filteredUsers.filter(u => u.role === 'student').length}
                    </p>
                </div>
                <div className="card bg-orange-50">
                    <p className="text-sm text-gray-600">Teachers</p>
                    <p className="text-2xl font-bold text-orange-600">
                        {filteredUsers.filter(u => u.role === 'teacher').length}
                    </p>
                </div>
            </div>

            {/* Users Table */}
            <div className="card">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredUsers.map((user) => (
                                <tr key={user._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`badge ${
                                            user.role === 'student' ? 'badge-info' :
                                            user.role === 'teacher' ? 'badge-success' :
                                            'badge-danger'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {user.rollNumber || user.employeeId || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {user.department}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`badge ${user.isActive ? 'badge-success' : 'badge-danger'}`}>
                                            {user.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button
                                            onClick={() => handleEdit(user)}
                                            className="text-blue-600 hover:text-blue-900 mr-3"
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => handleToggleStatus(user._id, user.isActive)}
                                            className={`${user.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                                        >
                                            {user.isActive ? '🚫 Deactivate' : '✅ Activate'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredUsers.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        No users found matching your criteria
                    </div>
                )}
            </div>

            {/* Edit User Modal */}
            {showEditModal && selectedUser && (
                <Modal
                    title="Edit User"
                    onClose={() => {
                        setShowEditModal(false);
                        setSelectedUser(null);
                    }}
                >
                    <EditUserForm
                        user={selectedUser}
                        onSave={handleUpdateUser}
                        onCancel={() => {
                            setShowEditModal(false);
                            setSelectedUser(null);
                        }}
                    />
                </Modal>
            )}
        </div>
    );
};

const EditUserForm = ({ user, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email,
        department: user.department,
        semester: user.semester || '',
        phone: user.phone || '',
        isActive: user.isActive
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-gray-700 font-medium mb-2">Name</label>
                <input
                    type="text"
                    className="input-field"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                />
            </div>

            <div>
                <label className="block text-gray-700 font-medium mb-2">Email</label>
                <input
                    type="email"
                    className="input-field"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                />
            </div>

            <div>
                <label className="block text-gray-700 font-medium mb-2">Department</label>
                <select
                    className="input-field"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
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

            {user.role === 'student' && (
                <div>
                    <label className="block text-gray-700 font-medium mb-2">Semester</label>
                    <select
                        className="input-field"
                        value={formData.semester}
                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    >
                        <option value="">Select Semester</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                            <option key={sem} value={sem}>{sem}</option>
                        ))}
                    </select>
                </div>
            )}

            <div>
                <label className="block text-gray-700 font-medium mb-2">Phone</label>
                <input
                    type="tel"
                    className="input-field"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
            </div>

            <div>
                <label className="flex items-center">
                    <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="mr-2"
                    />
                    <span className="text-gray-700 font-medium">Active Account</span>
                </label>
            </div>

            <div className="flex gap-4 pt-4">
                <button type="submit" className="btn-primary">
                    Save Changes
                </button>
                <button type="button" onClick={onCancel} className="btn-secondary">
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default ManageUsers;