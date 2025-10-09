import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const CreateAssignment = () => {
    const navigate = useNavigate();
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        subject: '',
        dueDate: '',
        totalMarks: 100,
        allowLateSubmission: false
    });
    const [attachments, setAttachments] = useState([]);

    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        try {
            const res = await api.get('/subjects');
            setSubjects(res.data);
        } catch (err) {
            console.error('Error fetching subjects:', err);
        }
    };

    const { title, description, subject, dueDate, totalMarks, allowLateSubmission } = formData;

    const onChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        if (selectedFiles.length > 5) {
            setError('Maximum 5 files allowed');
            return;
        }
        setAttachments(selectedFiles);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('title', title);
            formDataToSend.append('description', description);
            formDataToSend.append('subject', subject);
            formDataToSend.append('dueDate', dueDate);
            formDataToSend.append('totalMarks', totalMarks);
            formDataToSend.append('allowLateSubmission', allowLateSubmission);

            attachments.forEach(file => {
                formDataToSend.append('attachments', file);
            });

            await api.post('/assignments', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            navigate('/assignments');
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to create assignment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-6">
                <button
                    onClick={() => navigate('/assignments')}
                    className="text-blue-600 hover:underline mb-4"
                >
                    ← Back to Assignments
                </button>
                <h1 className="text-3xl font-bold text-gray-800">Create New Assignment</h1>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Assignment Details</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">
                                Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                className="input-field"
                                placeholder="e.g., Machine Learning Assignment 1"
                                value={title}
                                onChange={onChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                className="input-field"
                                rows="6"
                                placeholder="Detailed description of the assignment..."
                                value={description}
                                onChange={onChange}
                                required
                            ></textarea>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">
                                    Subject <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="subject"
                                    className="input-field"
                                    value={subject}
                                    onChange={onChange}
                                    required
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.map(sub => (
                                        <option key={sub._id} value={sub._id}>
                                            {sub.name} ({sub.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-gray-700 font-medium mb-2">
                                    Due Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    name="dueDate"
                                    className="input-field"
                                    value={dueDate}
                                    onChange={onChange}
                                    min={new Date().toISOString().slice(0, 16)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-medium mb-2">
                                    Total Marks
                                </label>
                                <input
                                    type="number"
                                    name="totalMarks"
                                    className="input-field"
                                    value={totalMarks}
                                    onChange={onChange}
                                    min="1"
                                    required
                                />
                            </div>

                            <div className="flex items-center">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="allowLateSubmission"
                                        checked={allowLateSubmission}
                                        onChange={onChange}
                                        className="mr-2"
                                    />
                                    <span className="text-gray-700 font-medium">
                                        Allow Late Submission
                                    </span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Attachments (Optional)</h2>
                    
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                        <input
                            type="file"
                            multiple
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.jpg,.jpeg,.png"
                            onChange={handleFileChange}
                            className="hidden"
                            id="attachment-upload"
                        />
                        <label
                            htmlFor="attachment-upload"
                            className="cursor-pointer inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                        >
                            📎 Attach Files
                        </label>
                        <p className="text-sm text-gray-500 mt-2">
                            Max 5 files • PDF, DOC, DOCX, PPT, PPTX, ZIP, Images
                        </p>
                    </div>

                    {attachments.length > 0 && (
                        <div className="mt-4 space-y-2">
                            <p className="font-medium text-gray-700">Attached Files:</p>
                            {attachments.map((file, index) => (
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
                                        onClick={() => setAttachments(attachments.filter((_, i) => i !== index))}
                                        className="text-red-600 hover:text-red-800"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="card bg-blue-50">
                    <h3 className="font-bold text-gray-800 mb-2">📋 Summary</h3>
                    <ul className="space-y-1 text-sm text-gray-700">
                        <li>• Assignment will be visible to all students enrolled in the selected subject</li>
                        <li>• Students will be able to submit their assignments before the due date</li>
                        <li>• You can grade submissions and provide feedback after the due date</li>
                        {allowLateSubmission && (
                            <li className="text-yellow-700">• Late submissions will be accepted and marked accordingly</li>
                        )}
                    </ul>
                </div>

                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary disabled:opacity-50"
                    >
                        {loading ? 'Creating...' : 'Create Assignment'}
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
    );
};

export default CreateAssignment;