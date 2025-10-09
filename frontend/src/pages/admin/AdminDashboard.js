import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get('/admin/stats');
            setStats(res.data);
        } catch (err) {
            console.error('Error fetching stats:', err);
        } finally {
            setLoading(false);
        }
    };

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">🔐 Admin Dashboard</h1>
                <p className="text-gray-600 mt-2">Manage your college management system</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm">Total Students</p>
                            <h3 className="text-4xl font-bold mt-2">{stats?.totalStudents}</h3>
                        </div>
                        <div className="text-5xl opacity-50">👨‍🎓</div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm">Total Teachers</p>
                            <h3 className="text-4xl font-bold mt-2">{stats?.totalTeachers}</h3>
                        </div>
                        <div className="text-5xl opacity-50">👨‍🏫</div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm">Total Subjects</p>
                            <h3 className="text-4xl font-bold mt-2">{stats?.totalSubjects}</h3>
                        </div>
                        <div className="text-5xl opacity-50">📚</div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-100 text-sm">Total Users</p>
                            <h3 className="text-4xl font-bold mt-2">
                                {stats?.totalStudents + stats?.totalTeachers}
                            </h3>
                        </div>
                        <div className="text-5xl opacity-50">👥</div>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Students by Department */}
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Students by Department</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stats?.studentsByDepartment}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="_id" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#3b82f6" name="Students" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Students by Semester */}
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Students by Semester</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={stats?.studentsBySemester}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ _id, count }) => `Sem ${_id}: ${count}`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="count"
                            >
                                {stats?.studentsBySemester?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Link
                        to="/admin/users?role=student"
                        className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition text-center"
                    >
                        <div className="text-3xl mb-2">👨‍🎓</div>
                        <p className="font-semibold text-blue-700">Manage Students</p>
                    </Link>
                    <Link
                        to="/admin/users?role=teacher"
                        className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition text-center"
                    >
                        <div className="text-3xl mb-2">👨‍🏫</div>
                        <p className="font-semibold text-green-700">Manage Teachers</p>
                    </Link>
                    <Link
                        to="/admin/subjects"
                        className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition text-center"
                    >
                        <div className="text-3xl mb-2">📚</div>
                        <p className="font-semibold text-purple-700">Manage Subjects</p>
                    </Link>
                    <Link
                        to="/announcements/create"
                        className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition text-center"
                    >
                        <div className="text-3xl mb-2">📢</div>
                        <p className="font-semibold text-orange-700">Create Announcement</p>
                    </Link>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">System Status</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">✅</span>
                                <span className="font-medium text-gray-800">Database</span>
                            </div>
                            <span className="badge badge-success">Online</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">✅</span>
                                <span className="font-medium text-gray-800">Server</span>
                            </div>
                            <span className="badge badge-success">Running</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">✅</span>
                                <span className="font-medium text-gray-800">Storage</span>
                            </div>
                            <span className="badge badge-success">Available</span>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Department Distribution</h2>
                    <div className="space-y-3">
                        {stats?.studentsByDepartment?.map((dept, index) => (
                            <div key={index}>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">{dept._id}</span>
                                    <span className="text-sm font-bold text-gray-800">{dept.count}</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-blue-600 h-2 rounded-full"
                                        style={{
                                            width: `${(dept.count / stats?.totalStudents) * 100}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;