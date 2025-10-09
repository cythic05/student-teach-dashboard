import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const Subjects = () => {
    const { user } = useContext(AuthContext);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        try {
            const res = await api.get('/subjects');
            setSubjects(res.data);
        } catch (err) {
            console.error('Error fetching subjects:', err);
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
            <h1 className="text-3xl font-bold text-gray-800 mb-6">
                📚 {user?.role === 'student' ? 'My Subjects' : 'Teaching Subjects'}
            </h1>

            {subjects.length === 0 ? (
                <div className="card text-center py-12">
                    <p className="text-gray-500 text-lg">No subjects found</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjects.map((subject) => (
                        <div key={subject._id} className="card hover:shadow-xl transition">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">{subject.name}</h3>
                                    <p className="text-sm text-gray-600">{subject.code}</p>
                                </div>
                                <span className="badge badge-info">{subject.credits} Credits</span>
                            </div>

                            <p className="text-gray-700 mb-4 line-clamp-2">
                                {subject.description || 'No description available'}
                            </p>

                            <div className="space-y-2 mb-4">
                                {user?.role === 'student' ? (
                                    <div className="flex items-center text-sm text-gray-600">
                                        <span className="mr-2">👨‍🏫</span>
                                        <span>{subject.teacher?.name}</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center text-sm text-gray-600">
                                        <span className="mr-2">👥</span>
                                        <span>{subject.students?.length} Students</span>
                                    </div>
                                )}
                                <div className="flex items-center text-sm text-gray-600">
                                    <span className="mr-2">📅</span>
                                    <span>Semester {subject.semester}</span>
                                </div>
                                <div className="flex items-center text-sm text-gray-600">
                                    <span className="mr-2">🏢</span>
                                    <span>{subject.department}</span>
                                </div>
                            </div>

                            {subject.schedule && subject.schedule.length > 0 && (
                                <div className="border-t pt-4">
                                    <p className="text-sm font-medium text-gray-700 mb-2">Class Schedule:</p>
                                    <div className="space-y-1">
                                        {subject.schedule.map((sch, index) => (
                                            <div key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                                                <span className="font-medium">{sch.day}</span>: {sch.startTime} - {sch.endTime}
                                                {sch.room && <span className="ml-2">({sch.room})</span>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mt-4 pt-4 border-t flex gap-2">
                                <Link
                                    to={`/subject/${subject._id}`}
                                    className="flex-1 text-center py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    View Details
                                </Link>
                                {subject.syllabus && (
                                    <a
                                        href={subject.syllabus}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                                        title="Download Syllabus"
                                    >
                                        📄
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Subjects;