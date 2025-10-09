import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

const TeacherDashboard = () => {
    const { user } = useContext(AuthContext);
    const [analytics, setAnalytics] = useState(null);
    const [subjects, setSubjects] = useState([]);
    const [recentAssignments, setRecentAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [analyticsRes, subjectsRes, assignmentsRes] = await Promise.all([
                api.get('/analytics/teacher'),
                api.get('/subjects'),
                api.get('/assignments')
            ]);

            setAnalytics(analyticsRes.data);
            setSubjects(subjectsRes.data);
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
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Welcome Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">
                    Welcome, Prof. {user?.name}! 👨‍🏫
                </h1>
                <p className="text-gray-600 mt-2">Here's your teaching overview for today.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm">Total Subjects</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.subjects}</h3>
                        </div>
                        <div className="text-5xl opacity-50">📚</div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm">Total Students</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.totalStudents}</h3>
                        </div>
                        <div className="text-5xl opacity-50">👥</div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm">Classes Held</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.classesHeld}</h3>
                        </div>
                        <div className="text-5xl opacity-50">🎓</div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-100 text-sm">Pending Grading</p>
                            <h3 className="text-3xl font-bold mt-2">{analytics?.assignments?.pendingGrading}</h3>
                        </div>
                        <div className="text-5xl opacity-50">📝</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* My Subjects */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">My Subjects</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {subjects.map((subject) => (
                                <Link
                                    key={subject._id}
                                    to={`/subject/${subject._id}`}
                                    className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="font-bold text-gray-800">{subject.name}</h3>
                                            <p className="text-sm text-gray-600">{subject.code}</p>
                                        </div>
                                        <span className="badge badge-info">{subject.credits} Credits</span>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between text-sm">
                                        <span className="text-gray-600">
                                            👥 {subject.students?.length} Students
                                        </span>
                                        <span className="text-gray-600">
                                            Sem {subject.semester}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Recent Assignments */}
                    <div className="card">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-800">Recent Assignments</h2>
                            <Link to="/assignments" className="text-purple-600 text-sm hover:underline">
                                View All
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {recentAssignments.map((assignment) => (
                                <div 
                                    key={assignment._id} 
                                    className="border-l-4 border-purple-500 pl-4 py-2"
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
                                        <span className="text-sm text-gray-600">
                                            {assignment.submissions?.length} submissions
                                        </span>
                                    </div>
                                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                                        <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                                        <span>{assignment.totalMarks} marks</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
                        <div className="space-y-2">
                            <Link 
                                to="/assignments/create" 
                                className="block w-full text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition"
                            >
                                <span className="font-medium text-purple-700">➕ Create Assignment</span>
                            </Link>
                            <Link 
                                to="/attendance/mark" 
                                className="block w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                            >
                                <span className="font-medium text-blue-700">✅ Mark Attendance</span>
                            </Link>
                            <Link 
                                to="/announcements/create" 
                                className="block w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg transition"
                            >
                                <span className="font-medium text-green-700">📢 Post Announcement</span>
                            </Link>
                            <Link 
                                to="/analytics" 
                                className="block w-full text-left px-4 py-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition"
                            >
                                <span className="font-medium text-orange-700">📊 View Analytics</span>
                            </Link>
                        </div>
                    </div>

                    {/* Subject-wise Overview */}
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Subject Overview</h2>
                        <div className="space-y-4">
                            {analytics?.subjectWiseData?.map((item, index) => (
                                <div key={index} className="pb-4 border-b border-gray-200 last:border-b-0">
                                    <h3 className="font-semibold text-gray-800">{item.subject}</h3>
                                    <div className="grid grid-cols-3 gap-2 mt-2 text-sm">
                                        <div>
                                            <p className="text-gray-500 text-xs">Students</p>
                                            <p className="font-semibold">{item.students}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs">Classes</p>
                                            <p className="font-semibold">{item.classesHeld}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 text-xs">Assignments</p>
                                            <p className="font-semibold">{item.assignments}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;