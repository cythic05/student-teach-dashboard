import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';

// Layout
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAttendance from './pages/student/Attendance';
import SubmitAssignment from './pages/student/SubmitAssignment';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import MarkAttendance from './pages/teacher/MarkAttendance';
import CreateAssignment from './pages/teacher/CreateAssignment';

// Shared Pages
import Assignments from './pages/Assignments';
import Announcements from './pages/Announcements';
import CreateAnnouncement from './pages/CreateAnnouncement';
import Messages from './pages/Messages';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import Subjects from './pages/Subjects';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageSubjects from './pages/admin/ManageSubjects';

// Loading Component
import LoadingSpinner from './components/shared/LoadingSpinner';

function App() {
    return (
        <AuthProvider>
            <Router>
                <AppRoutes />
            </Router>
        </AuthProvider>
    );
}

const AppRoutes = () => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" text="Loading application..." />
            </div>
        );
    }

    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />

            {/* Protected Routes */}
            <Route path="/*" element={
                user ? <AuthenticatedApp /> : <Navigate to="/login" />
            } />
        </Routes>
    );
};

const AuthenticatedApp = () => {
    const { user } = useContext(AuthContext);

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <div className="flex">
                {user?.role !== 'admin' && <Sidebar />}
                <div className={`flex-1 ${user?.role !== 'admin' ? 'ml-64' : ''} mt-16`}>
                    <Routes>
                        {/* Dashboard */}
                        <Route path="/dashboard" element={
                            user?.role === 'admin' ? <AdminDashboard /> :
                            user?.role === 'student' ? <StudentDashboard /> :
                            <TeacherDashboard />
                        } />

                        {/* Student Routes */}
                        {user?.role === 'student' && (
                            <>
                                <Route path="/attendance" element={<StudentAttendance />} />
                                <Route path="/assignments/:id/submit" element={<SubmitAssignment />} />
                            </>
                        )}

                        {/* Teacher Routes */}
                        {user?.role === 'teacher' && (
                            <>
                                <Route path="/attendance/mark" element={<MarkAttendance />} />
                                <Route path="/assignments/create" element={<CreateAssignment />} />
                                <Route path="/my-classes" element={<Subjects />} />
                            </>
                        )}

                        {/* Admin Routes */}
                        {user?.role === 'admin' && (
                            <>
                                <Route path="/admin" element={<AdminDashboard />} />
                                <Route path="/admin/users" element={<ManageUsers />} />
                                <Route path="/admin/subjects" element={<ManageSubjects />} />
                            </>
                        )}

                        {/* Shared Routes */}
                        <Route path="/subjects" element={<Subjects />} />
                        <Route path="/assignments" element={<Assignments />} />
                        <Route path="/announcements" element={<Announcements />} />
                        <Route path="/announcements/create" element={
                            user?.role === 'student' ? <Navigate to="/announcements" /> : <CreateAnnouncement />
                        } />
                        <Route path="/messages" element={<Messages />} />
                        <Route path="/analytics" element={<Analytics />} />
                        <Route path="/profile" element={<Profile />} />

                        {/* Fallback */}
                        <Route path="/" element={<Navigate to="/dashboard" />} />
                        <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
};

export default App;