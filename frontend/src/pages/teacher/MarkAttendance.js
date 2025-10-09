import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const MarkAttendance = () => {
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [students, setStudents] = useState([]);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [session, setSession] = useState('lecture');
    const [attendance, setAttendance] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchSubjects();
    }, []);

    useEffect(() => {
        if (selectedSubject) {
            fetchStudents();
        }
    }, [selectedSubject]);

    const fetchSubjects = async () => {
        try {
            const res = await api.get('/subjects');
            setSubjects(res.data);
        } catch (err) {
            console.error('Error fetching subjects:', err);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await api.get(`/subjects/${selectedSubject}`);
            setStudents(res.data.students || []);
            // Initialize attendance state
            const initialAttendance = {};
            res.data.students.forEach(student => {
                initialAttendance[student._id] = 'present';
            });
            setAttendance(initialAttendance);
        } catch (err) {
            console.error('Error fetching students:', err);
        }
    };

    const handleAttendanceChange = (studentId, status) => {
        setAttendance(prev => ({
            ...prev,
            [studentId]: status
        }));
    };

    const markAll = (status) => {
        const updatedAttendance = {};
        students.forEach(student => {
            updatedAttendance[student._id] = status;
        });
        setAttendance(updatedAttendance);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const records = Object.keys(attendance).map(studentId => ({
                student: studentId,
                status: attendance[studentId]
            }));

            await api.post('/attendance', {
                subject: selectedSubject,
                date,
                session,
                records
            });

            setSuccess('Attendance marked successfully!');
            setTimeout(() => {
                setSuccess('');
                setSelectedSubject('');
                setStudents([]);
                setAttendance({});
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to mark attendance');
        } finally {
            setLoading(false);
        }
    };

    const getAttendanceStats = () => {
        const stats = {
            present: 0,
            absent: 0,
            late: 0,
            excused: 0
        };
        Object.values(attendance).forEach(status => {
            stats[status]++;
        });
        return stats;
    };

    const stats = getAttendanceStats();

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">✅ Mark Attendance</h1>

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
                    {success}
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="card mb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Class Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Subject</label>
                            <select
                                className="input-field"
                                value={selectedSubject}
                                onChange={(e) => setSelectedSubject(e.target.value)}
                                required
                            >
                                <option value="">Select Subject</option>
                                {subjects.map(subject => (
                                    <option key={subject._id} value={subject._id}>
                                        {subject.name} ({subject.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Date</label>
                            <input
                                type="date"
                                className="input-field"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                max={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Session Type</label>
                            <select
                                className="input-field"
                                value={session}
                                onChange={(e) => setSession(e.target.value)}
                                required
                            >
                                <option value="lecture">Lecture</option>
                                <option value="lab">Lab</option>
                                <option value="tutorial">Tutorial</option>
                            </select>
                        </div>
                    </div>
                </div>

                {students.length > 0 && (
                    <>
                        {/* Quick Actions */}
                        <div className="card mb-6">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => markAll('present')}
                                    className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
                                >
                                    Mark All Present
                                </button>
                                <button
                                    type="button"
                                    onClick={() => markAll('absent')}
                                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                                >
                                    Mark All Absent
                                </button>
                            </div>
                        </div>

                        {/* Statistics */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="card bg-green-50">
                                <p className="text-sm text-gray-600">Present</p>
                                <p className="text-2xl font-bold text-green-600">{stats.present}</p>
                            </div>
                            <div className="card bg-red-50">
                                <p className="text-sm text-gray-600">Absent</p>
                                <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
                            </div>
                            <div className="card bg-yellow-50">
                                <p className="text-sm text-gray-600">Late</p>
                                <p className="text-2xl font-bold text-yellow-600">{stats.late}</p>
                            </div>
                            <div className="card bg-blue-50">
                                <p className="text-sm text-gray-600">Excused</p>
                                <p className="text-2xl font-bold text-blue-600">{stats.excused}</p>
                            </div>
                        </div>

                        {/* Student List */}
                        <div className="card">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">
                                Students ({students.length})
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                Roll No.
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                Name
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                                Email
                                            </th>
                                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                                                Attendance
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {students.map((student) => (
                                            <tr key={student._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {student.rollNumber}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {student.name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                    {student.email}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <div className="flex justify-center gap-2">
                                                        {['present', 'absent', 'late', 'excused'].map(status => (
                                                            <button
                                                                key={status}
                                                                type="button"
                                                                onClick={() => handleAttendanceChange(student._id, status)}
                                                                className={`px-3 py-1 rounded-lg text-sm font-medium capitalize transition ${
                                                                    attendance[student._id] === status
                                                                        ? status === 'present' ? 'bg-green-600 text-white' :
                                                                          status === 'absent' ? 'bg-red-600 text-white' :
                                                                          status === 'late' ? 'bg-yellow-600 text-white' :
                                                                          'bg-blue-600 text-white'
                                                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                                                }`}
                                                            >
                                                                {status}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary disabled:opacity-50"
                            >
                                {loading ? 'Submitting...' : 'Submit Attendance'}
                            </button>
                        </div>
                    </>
                )}
            </form>
        </div>
    );
};

export default MarkAttendance;