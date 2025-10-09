import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [analytics, setAnalytics] = useState(null);
    const [announcements, setAnnouncements] = useState([]);
    const [recentAssignments, setRecentAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [analyticsRes, announcementsRes, assignmentsRes] = await Promise.all([
                api.get('/analytics/student'),
                api.get('/announcements'),
                api.get('/assignments')
            ]);

            setAnalytics(analyticsRes.data);
            setAnnouncements(announcementsRes.data.slice(0, 5));
            setRecentAssignments(assignmentsRes.data.slice(0, 5));
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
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

    return (
        <div className="p-6">
            {/* Welcome Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">
                    Welcome back, {user?.name}! 👋
                </h1>
                <p className="text-gray-600 mt-2">Here's what's happening with your studies today.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm">Overall Attendance</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.overallAttendance}%</h3>
                        </div>
                        <div className="text-5xl opacity-50">✅</div>
                    </div>
                    <div className="mt-4">
                        <div className="w-full bg-blue-400 rounded-full h-2">
                            <div 
                                className="bg-white rounded-full h-2" 
                                style={{ width: `${analytics?.overallAttendance}%` }}
                            ></div>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm">Enrolled Subjects</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.subjects}</h3>
                        </div>
                        <div className="text-5xl opacity-50">📚</div>
                    </div>
                    <p className="text-green-100 text-sm mt-4">Semester {user?.semester}</p>
                </div>

                <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-100 text-sm">Pending Assignments</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.assignments?.pending}</h3>
                        </div>
                        <div className="text-5xl opacity-50">📝</div>
                    </div>
                    <p className="text-orange-100 text-sm mt-4">
                        {analytics?.assignments?.submitted} submitted
                    </p>
                </div>

                <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm">Average Score</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.assignments?.averageScore}%</h3>
                        </div>
                        <div className="text-5xl opacity-50">📈</div>
                    </div>
                    <p className="text-purple-100 text-sm mt-4">
                        {analytics?.assignments?.graded} assignments graded
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Attendance & Assignments */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Attendance Chart */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">
                            Attendance Overview
                        </h2>
                        <div className="space-y-4">
                            {analytics?.attendance?.map((item, index) => (
                                <div key={index}>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-medium text-gray-700">
                                            {item.subject}
                                        </span>
                                        <span className="text-sm font-bold text-gray-800">
                                            {item.percentage}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div 
                                            className={`h-2 rounded-full ${
                                                item.percentage >= 75 ? 'bg-green-500' : 
                                                item.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                            }`}
                                            style={{ width: `${item.percentage}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {item.present} / {item.total} classes
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Assignments */}
                    <div className="card">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-800">Recent Assignments</h2>
                            <Link to="/assignments" className="text-blue-600 text-sm hover:underline">
                                View All
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {recentAssignments.map((assignment) => (
                                <div 
                                    key={assignment._id} 
                                    className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50 transition"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold text-gray-800">
                                                {assignment.title}
                                            </h3>
                                            <p className="text-sm text-gray-600 mt-1">
                                                {assignment.subject?.name}
                                            </p>
                                        </div>
                                        {assignment.isSubmitted ? (
                                            <span className="badge badge-success">Submitted</span>
                                        ) : (
                                            <span className="badge badge-warning">Pending</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">
                                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column - Announcements */}
                <div className="space-y-6">
                    <div className="card">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-800">
                                📢 Announcements
                            </h2>
                            <Link to="/announcements" className="text-blue-600 text-sm hover:underline">
                                View All
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {announcements.map((announcement) => (
                                <div 
                                    key={announcement._id} 
                                    className="pb-4 border-b border-gray-200 last:border-b-0"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`
                                            w-2 h-2 rounded-full mt-2
                                            ${announcement.priority === 'high' ? 'bg-red-500' : 
                                              announcement.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'}
                                        `}></div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-800 text-sm">
                                                {announcement.title}
                                            </h3>
                                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                                {announcement.content}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-2">
                                                {new Date(announcement.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
                        <div className="space-y-2">
                            <Link 
                                to="/assignments" 
                                className="block w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                            >
                                <span className="font-medium text-blue-700">📝 View Assignments</span>
                            </Link>
                            <Link 
                                to="/attendance" 
                                className="block w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg transition"
                            >
                                <span className="font-medium text-green-700">✅ Check Attendance</span>
                            </Link>
                            <Link 
                                to="/messages" 
                                className="block w-full text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition"
                            >
                                <span className="font-medium text-purple-700">💬 Message Teacher</span>
                            </Link>
                            <Link 
                                to="/analytics" 
                                className="block w-full text-left px-4 py-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition"
                            >
                                <span className="font-medium text-orange-700">📊 View Analytics</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;