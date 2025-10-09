import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const Assignments = () => {
    const { user } = useContext(AuthContext);
    const [assignments, setAssignments] = useState([]);
    const [filter, setFilter] = useState('all'); // all, pending, submitted, graded
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            const res = await api.get('/assignments');
            setAssignments(res.data);
        } catch (err) {
            console.error('Error fetching assignments:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredAssignments = assignments.filter(assignment => {
        if (filter === 'all') return true;
        if (filter === 'pending') return !assignment.isSubmitted;
        if (filter === 'submitted') return assignment.isSubmitted && assignment.mySubmission?.status !== 'graded';
        if (filter === 'graded') return assignment.mySubmission?.status === 'graded';
        return true;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">📝 Assignments</h1>
                {user?.role === 'teacher' && (
                    <Link to="/assignments/create" className="btn-primary">
                        ➕ Create Assignment
                    </Link>
                )}
            </div>

            {/* Filter Tabs */}
            {user?.role === 'student' && (
                <div className="flex gap-2 mb-6">
                    {['all', 'pending', 'submitted', 'graded'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg font-medium capitalize transition ${
                                filter === f
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            )}

            {/* Assignments List */}
            <div className="space-y-4">
                {filteredAssignments.length === 0 ? (
                    <div className="card text-center py-12">
                        <p className="text-gray-500 text-lg">No assignments found</p>
                    </div>
                ) : (
                    filteredAssignments.map((assignment) => (
                        <div key={assignment._id} className="card hover:shadow-lg transition">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-start gap-4">
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-gray-800">
                                                {assignment.title}
                                            </h3>
                                            <p className="text-gray-600 mt-2">{assignment.description}</p>
                                            
                                            <div className="flex flex-wrap gap-4 mt-4 text-sm">
                                                <span className="flex items-center text-gray-600">
                                                    📚 {assignment.subject?.name}
                                                </span>
                                                <span className="flex items-center text-gray-600">
                                                    👨‍🏫 {assignment.teacher?.name}
                                                </span>
                                                <span className="flex items-center text-gray-600">
                                                    📅 Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                                </span>
                                                <span className="flex items-center text-gray-600">
                                                    🎯 {assignment.totalMarks} marks
                                                </span>
                                            </div>

                                            {user?.role === 'student' && assignment.mySubmission && (
                                                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                                    <p className="text-sm font-medium text-gray-700">Your Submission:</p>
                                                    <div className="flex items-center gap-4 mt-2 text-sm">
                                                        <span>
                                                            Submitted: {new Date(assignment.mySubmission.submittedAt).toLocaleDateString()}
                                                        </span>
                                                        {assignment.mySubmission.status === 'graded' && (
                                                            <>
                                                                <span className="font-bold text-green-600">
                                                                    Score: {assignment.mySubmission.marks}/{assignment.totalMarks}
                                                                </span>
                                                                {assignment.mySubmission.feedback && (
                                                                    <span className="text-gray-600">
                                                                        Feedback: {assignment.mySubmission.feedback}
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {user?.role === 'teacher' && (
                                                <div className="mt-4">
                                                    <span className="text-sm text-gray-600">
                                                        📊 {assignment.submissions?.length} submissions
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                    {user?.role === 'student' && (
                                        assignment.isSubmitted ? (
                                            <span className="badge badge-success">Submitted</span>
                                        ) : (
                                            <Link
                                                to={`/assignments/${assignment._id}/submit`}
                                                className="btn-primary"
                                            >
                                                Submit
                                            </Link>
                                        )
                                    )}
                                    {user?.role === 'teacher' && (
                                        <Link
                                            to={`/assignments/${assignment._id}`}
                                            className="btn-primary"
                                        >
                                            View Details
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Assignments;