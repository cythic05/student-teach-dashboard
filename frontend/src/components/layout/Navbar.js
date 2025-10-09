import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/dashboard" className="flex items-center">
                        <span className="text-2xl font-bold text-blue-600">
                            🎓 EduDashboard
                        </span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center space-x-6">
                        <Link to="/dashboard" className="text-gray-700 hover:text-blue-600">
                            Dashboard
                        </Link>
                        
                        {user?.role === 'student' && (
                            <>
                                <Link to="/assignments" className="text-gray-700 hover:text-blue-600">
                                    Assignments
                                </Link>
                                <Link to="/attendance" className="text-gray-700 hover:text-blue-600">
                                    Attendance
                                </Link>
                            </>
                        )}
                        
                        {user?.role === 'teacher' && (
                            <>
                                <Link to="/my-classes" className="text-gray-700 hover:text-blue-600">
                                    My Classes
                                </Link>
                                <Link to="/assignments" className="text-gray-700 hover:text-blue-600">
                                    Assignments
                                </Link>
                            </>
                        )}
                        
                        <Link to="/announcements" className="text-gray-700 hover:text-blue-600">
                            Announcements
                        </Link>
                        <Link to="/messages" className="text-gray-700 hover:text-blue-600">
                            Messages
                        </Link>
                    </div>

                    {/* User Menu */}
                    <div className="relative">
                        <button
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex items-center space-x-2 focus:outline-none"
                        >
                            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="hidden md:block text-gray-700">{user?.name}</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {showDropdown && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 animate-slideIn">
                                <Link
                                    to="/profile"
                                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                                    onClick={() => setShowDropdown(false)}
                                >
                                    Profile
                                </Link>
                                {user?.role === 'admin' && (
                                    <Link
                                        to="/admin"
                                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                                        onClick={() => setShowDropdown(false)}
                                    >
                                        Admin Panel
                                    </Link>
                                )}
                                <hr className="my-2" />
                                <button
                                    onClick={handleLogout}
                                    className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;