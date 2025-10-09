import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const Sidebar = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600' : 'text-gray-700 hover:bg-gray-50';
    };

    const studentLinks = [
        { path: '/dashboard', icon: '📊', label: 'Dashboard' },
        { path: '/subjects', icon: '📚', label: 'My Subjects' },
        { path: '/assignments', icon: '📝', label: 'Assignments' },
        { path: '/attendance', icon: '✅', label: 'Attendance' },
        { path: '/announcements', icon: '📢', label: 'Announcements' },
        { path: '/messages', icon: '💬', label: 'Messages' },
        { path: '/analytics', icon: '📈', label: 'Performance' },
    ];

    const teacherLinks = [
        { path: '/dashboard', icon: '📊', label: 'Dashboard' },
        { path: '/my-classes', icon: '👥', label: 'My Classes' },
        { path: '/assignments', icon: '📝', label: 'Assignments' },
        { path: '/attendance', icon: '✅', label: 'Mark Attendance' },
        { path: '/announcements', icon: '📢', label: 'Announcements' },
        { path: '/messages', icon: '💬', label: 'Messages' },
        { path: '/analytics', icon: '📈', label: 'Analytics' },
    ];

    const links = user?.role === 'student' ? studentLinks : teacherLinks;

    return (
        <div className="w-64 bg-white h-screen shadow-lg fixed left-0 top-16 overflow-y-auto">
            <div className="p-4">
                <div className="mb-6">
                    <p className="text-xs text-gray-500 uppercase">
                        {user?.role === 'student' ? 'Student Portal' : 'Teacher Portal'}
                    </p>
                    <p className="text-sm font-semibold text-gray-700 mt-1">
                        {user?.role === 'student' ? user?.rollNumber : user?.employeeId}
                    </p>
                </div>

                <nav>
                    {links.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`flex items-center space-x-3 px-4 py-3 mb-1 transition duration-200 ${isActive(link.path)}`}
                        >
                            <span className="text-xl">{link.icon}</span>
                            <span className="font-medium">{link.label}</span>
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    );
};

export default Sidebar;