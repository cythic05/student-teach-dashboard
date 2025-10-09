import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const Analytics = () => {
    const { user } = useContext(AuthContext);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const endpoint = user?.role === 'student' ? '/analytics/student' : '/analytics/teacher';
            const res = await api.get(endpoint);
            setAnalytics(res.data);
        } catch (err) {
            console.error('Error fetching analytics:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">
                📊 {user?.role === 'student' ? 'My Performance Analytics' : 'Teaching Analytics'}
            </h1>

            {user?.role === 'student' ? (
                /* Student Analytics */
                <>
                    {/* Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                            <p className="text-blue-100 text-sm">Overall Attendance</p>
                            <h3 className="text-4xl font-bold mt-2">{analytics?.overallAttendance}%</h3>
                            <div className="mt-3">
                                <span className={`text-sm ${
                                    analytics?.performanceTrend?.attendance === 'good' ? 'text-green-200' :
                                    analytics?.performanceTrend?.attendance === 'average' ? 'text-yellow-200' :
                                    'text-red-200'
                                }`}>
                                    {analytics?.performanceTrend?.attendance === 'good' ? '✓ Good' :
                                     analytics?.performanceTrend?.attendance === 'average' ? '⚠ Average' :
                                     '✗ Poor'}
                                </span>
                            </div>
                        </div>

                        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                            <p className="text-green-100 text-sm">Total Subjects</p>
                            <h3 className="text-4xl font-bold mt-2">{analytics?.subjects}</h3>
                            <p className="text-green-100 text-sm mt-3">Semester {user?.semester}</p>
                        </div>

                        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                            <p className="text-purple-100 text-sm">Average Score</p>
                            <h3 className="text-4xl font-bold mt-2">{analytics?.assignments?.averageScore}%</h3>
                            <div className="mt-3">
                                <span className={`text-sm ${
                                    analytics?.performanceTrend?.assignments === 'good' ? 'text-green-200' :
                                    analytics?.performanceTrend?.assignments === 'average' ? 'text-yellow-200' :
                                    'text-red-200'
                                }`}>
                                    {analytics?.performanceTrend?.assignments === 'good' ? '✓ Good' :
                                     analytics?.performanceTrend?.assignments === 'average' ? '⚠ Average' :
                                     '✗ Needs Improvement'}
                                </span>
                            </div>
                        </div>

                        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                            <p className="text-orange-100 text-sm">Assignments</p>
                            <h3 className="text-4xl font-bold mt-2">
                                {analytics?.assignments?.submitted}/{analytics?.assignments?.total}
                            </h3>
                            <p className="text-orange-100 text-sm mt-3">
                                {analytics?.assignments?.pending} pending
                            </p>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Attendance Chart */}
                        <div className="card">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Subject-wise Attendance</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={analytics?.attendance}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="code" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="percentage" fill="#3b82f6" name="Attendance %" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Assignment Status Pie Chart */}
                        <div className="card">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Assignment Status</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={[
                                            { name: 'Submitted', value: analytics?.assignments?.submitted },
                                            { name: 'Pending', value: analytics?.assignments?.pending },
                                            { name: 'Graded', value: analytics?.assignments?.graded }
                                        ]}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        <Cell fill="#10b981" />
                                        <Cell fill="#f59e0b" />
                                        <Cell fill="#3b82f6" />
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Detailed Subject Table */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Subject-wise Performance</h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classes</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {analytics?.attendance?.map((item, index) => (
                                        <tr key={index}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {item.subject}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {item.code}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className={`h-2 rounded-full ${
                                                                item.percentage >= 75 ? 'bg-green-500' :
                                                                item.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                                            }`}
                                                            style={{ width: `${item.percentage}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="font-bold">{item.percentage}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {item.present}/{item.total}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`badge ${
                                                    item.percentage >= 75 ? 'badge-success' :
                                                    item.percentage >= 60 ? 'badge-warning' : 'badge-danger'
                                                }`}>
                                                    {item.percentage >= 75 ? 'Good' :
                                                     item.percentage >= 60 ? 'Average' : 'Poor'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                /* Teacher Analytics */
                <>
                    {/* Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                            <p className="text-purple-100 text-sm">Total Subjects</p>
                            <h3 className="text-4xl font-bold mt-2">{analytics?.subjects}</h3>
                        </div>

                        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                            <p className="text-blue-100 text-sm">Total Students</p>
                            <h3 className="text-4xl font-bold mt-2">{analytics?.totalStudents}</h3>
                        </div>

                        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                            <p className="text-green-100 text-sm">Classes Held</p>
                            <h3 className="text-4xl font-bold mt-2">{analytics?.classesHeld}</h3>
                        </div>

                        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                            <p className="text-orange-100 text-sm">Pending Grading</p>
                            <h3 className="text-4xl font-bold mt-2">{analytics?.assignments?.pendingGrading}</h3>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Subject-wise Students */}
                        <div className="card">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Students per Subject</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={analytics?.subjectWiseData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="code" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="students" fill="#8b5cf6" name="Students" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Assignment Distribution */}
                        <div className="card">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Assignment Status</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={[
                                            { name: 'Total Submissions', value: analytics?.assignments?.totalSubmissions },
                                            { name: 'Graded', value: analytics?.assignments?.graded },
                                            { name: 'Pending', value: analytics?.assignments?.pendingGrading }
                                        ]}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {COLORS.map((color, index) => (
                                            <Cell key={`cell-${index}`} fill={color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Subject-wise Details */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Subject-wise Overview</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {analytics?.subjectWiseData?.map((subject, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4">
                                    <h3 className="font-bold text-gray-800">{subject.subject}</h3>
                                    <p className="text-sm text-gray-600 mb-3">{subject.code}</p>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Students:</span>
                                            <span className="font-semibold">{subject.students}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Classes:</span>
                                            <span className="font-semibold">{subject.classesHeld}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Assignments:</span>
                                            <span className="font-semibold">{subject.assignments}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Analytics;