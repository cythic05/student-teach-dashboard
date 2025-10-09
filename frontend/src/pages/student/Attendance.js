import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const Attendance = () => {
    const [attendanceData, setAttendanceData] = useState({ attendance: [], stats: [] });
    const [selectedSubject, setSelectedSubject] = useState('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAttendance();
    }, []);

    const fetchAttendance = async () => {
        try {
            const res = await api.get('/attendance');
            setAttendanceData(res.data);
        } catch (err) {
            console.error('Error fetching attendance:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredAttendance = selectedSubject === 'all' 
        ? attendanceData.attendance 
        : attendanceData.attendance.filter(a => a.subject._id === selectedSubject);

    const COLORS = {
        present: '#10b981',
        absent: '#ef4444',
        late: '#f59e0b',
        excused: '#6366f1'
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
            <h1 className="text-3xl font-bold text-gray-800 mb-6">✅ My Attendance</h1>

            {/* Subject-wise Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {attendanceData.stats?.map((stat, index) => (
                    <div key={index} className="card">
                        <h3 className="text-sm text-gray-600 font-medium">{stat.subject}</h3>
                        <p className="text-xs text-gray-500 mb-2">{stat.code}</p>
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-3xl font-bold text-gray-800">{stat.percentage}%</p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {stat.present}/{stat.total} classes
                                </p>
                            </div>
                            <div className={`text-2xl ${
                                stat.percentage >= 75 ? 'text-green-500' :
                                stat.percentage >= 60 ? 'text-yellow-500' : 'text-red-500'
                            }`}>
                                {stat.percentage >= 75 ? '😊' : stat.percentage >= 60 ? '😐' : '😟'}
                            </div>
                        </div>
                        <div className="mt-3">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                    className={`h-2 rounded-full ${
                                        stat.percentage >= 75 ? 'bg-green-500' :
                                        stat.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${stat.percentage}%` }}
                                ></div>
                            </div>
                        </div>
                        {stat.percentage < 75 && (
                            <p className="text-xs text-red-600 mt-2">
                                ⚠️ Below 75% requirement
                            </p>
                        )}
                    </div>
                ))}
            </div>

            {/* Overall Statistics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="lg:col-span-2 card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Attendance Overview</h2>
                    <div className="space-y-4">
                        {attendanceData.stats?.map((stat, index) => (
                            <div key={index}>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">
                                        {stat.subject} ({stat.code})
                                    </span>
                                    <span className="text-sm font-bold text-gray-800">
                                        {stat.percentage}%
                                    </span>
                                </div>
                                <div className="flex gap-1">
                                    {Array.from({ length: stat.total }).map((_, i) => (
                                        <div
                                            key={i}
                                            className={`flex-1 h-6 rounded ${
                                                i < stat.present ? 'bg-green-500' : 'bg-red-300'
                                            }`}
                                            title={i < stat.present ? 'Present' : 'Absent'}
                                        ></div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Overall Status</h2>
                    {attendanceData.stats?.length > 0 && (
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie
                                    data={[
                                        {
                                            name: 'Present',
                                            value: attendanceData.stats.reduce((acc, s) => acc + s.present, 0)
                                        },
                                        {
                                            name: 'Absent',
                                            value: attendanceData.stats.reduce((acc, s) => acc + (s.total - s.present), 0)
                                        }
                                    ]}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    label
                                >
                                    <Cell fill="#10b981" />
                                    <Cell fill="#ef4444" />
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                    <div className="mt-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Total Classes:</span>
                            <span className="font-bold">
                                {attendanceData.stats?.reduce((acc, s) => acc + s.total, 0)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Present:</span>
                            <span className="font-bold text-green-600">
                                {attendanceData.stats?.reduce((acc, s) => acc + s.present, 0)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Absent:</span>
                            <span className="font-bold text-red-600">
                                {attendanceData.stats?.reduce((acc, s) => acc + (s.total - s.present), 0)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter */}
            <div className="card mb-6">
                <label className="block text-gray-700 font-medium mb-2">Filter by Subject</label>
                <select
                    className="input-field max-w-md"
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                >
                    <option value="all">All Subjects</option>
                    {attendanceData.stats?.map((stat) => (
                        <option key={stat.code} value={stat._id}>
                            {stat.subject} ({stat.code})
                        </option>
                    ))}
                </select>
            </div>

            {/* Attendance Records */}
            <div className="card">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Attendance History</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Subject
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Session
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Remarks
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredAttendance.map((record) => {
                                const myRecord = record.records.find(r => r.student._id === record.student);
                                return (
                                    <tr key={record._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(record.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {record.subject?.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {record.session}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`badge ${
                                                myRecord?.status === 'present' ? 'badge-success' :
                                                myRecord?.status === 'late' ? 'badge-warning' :
                                                myRecord?.status === 'excused' ? 'badge-info' :
                                                'badge-danger'
                                            }`}>
                                                {myRecord?.status || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {myRecord?.remarks || '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Attendance;