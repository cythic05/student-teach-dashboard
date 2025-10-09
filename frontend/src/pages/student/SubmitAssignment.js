import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const SubmitAssignment = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [assignment, setAssignment] = useState(null);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchAssignment();
    }, [id]);

    const fetchAssignment = async () => {
        try {
            const res = await api.get(`/assignments/${id}`);
            setAssignment(res.data);
        } catch (err) {
            setError('Failed to load assignment');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        if (selectedFiles.length > 3) {
            setError('Maximum 3 files allowed');
            return;
        }
        setFiles(selectedFiles);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (files.length === 0) {
            setError('Please select at least one file to submit');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const formData = new FormData();
            files.forEach(file => {
                formData.append('files', file);
            });

            await api.post(`/assignments/${id}/submit`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setSuccess('Assignment submitted successfully!');
            setTimeout(() => {
                navigate('/assignments');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to submit assignment');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const dueDate = new Date(assignment?.dueDate);
    const now = new Date();
    const isLate = now > dueDate;
    const daysLeft = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-6">
                <button
                    onClick={() => navigate('/assignments')}
                    className="text-blue-600 hover:underline mb-4"
                >
                    ← Back to Assignments
                </button>
                <h1 className="text-3xl font-bold text-gray-800">Submit Assignment</h1>
            </div>

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
                    ✅ {success}
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    ❌ {error}
                </div>
            )}

            {/* Assignment Details */}
            <div className="card mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{assignment?.title}</h2>
                <p className="text-gray-700 mb-4">{assignment?.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Subject</p>
                        <p className="font-semibold text-gray-800">{assignment?.subject?.name}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Teacher</p>
                        <p className="font-semibold text-gray-800">{assignment?.teacher?.name}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Total Marks</p>
                        <p className="font-semibold text-gray-800">{assignment?.totalMarks}</p>
                    </div>
                    <div className={`p-4 rounded-lg ${isLate ? 'bg-red-50' : 'bg-green-50'}`}>
                        <p className="text-sm text-gray-600">Due Date</p>
                        <p className={`font-semibold ${isLate ? 'text-red-600' : 'text-green-600'}`}>
                            {dueDate.toLocaleDateString()}
                            {!isLate && daysLeft > 0 && (
                                <span className="text-sm ml-2">({daysLeft} days left)</span>
                            )}
                            {isLate && <span className="text-sm ml-2">(Overdue)</span>}
                        </p>
                    </div>
                </div>

                {assignment?.attachments?.length > 0 && (
                    <div>
                        <p className="font-medium text-gray-700 mb-2">Assignment Files:</p>
                        <div className="flex flex-wrap gap-2">
                            {assignment.attachments.map((file, index) => (
                                <a
                                    key={index}
                                    href={`http://localhost:5000${file.url}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100"
                                >
                                    📎 {file.filename}
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Submission Warning */}
            {isLate && !assignment?.allowLateSubmission && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                    ⚠️ This assignment is overdue and late submissions are not allowed.
                </div>
            )}

            {isLate && assignment?.allowLateSubmission && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg mb-6">
                    ⚠️ This assignment is overdue. Your submission will be marked as late.
                </div>
            )}

            {/* Submission Form */}
            {(!isLate || assignment?.allowLateSubmission) && (
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Your Submission</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="mb-6">
                            <label className="block text-gray-700 font-medium mb-2">
                                Upload Files (Max 3 files, 10MB each)
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                <input
                                    type="file"
                                    multiple
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                    className="hidden"
                                    id="file-upload"
                                />
                                <label
                                    htmlFor="file-upload"
                                    className="cursor-pointer inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    Choose Files
                                </label>
                                <p className="text-sm text-gray-500 mt-2">
                                    Supported: PDF, DOC, DOCX, PPT, PPTX, ZIP, Images
                                </p>
                            </div>

                            {files.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <p className="font-medium text-gray-700">Selected Files:</p>
                                    {files.map((file, index) => (
                                        <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <span className="text-2xl">📄</span>
                                                <div>
                                                    <p className="font-medium text-gray-800">{file.name}</p>
                                                    <p className="text-sm text-gray-500">
                                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setFiles(files.filter((_, i) => i !== index))}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
                            <p className="text-sm text-yellow-800">
                                <strong>Note:</strong> Once submitted, you cannot modify your submission. 
                                Please ensure all files are correct before submitting.
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <button
                                type="submit"
                                disabled={submitting || files.length === 0}
                                className="btn-primary disabled:opacity-50"
                            >
                                {submitting ? 'Submitting...' : 'Submit Assignment'}
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/assignments')}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default SubmitAssignment;