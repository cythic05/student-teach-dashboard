import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const CreateAnnouncement = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        type: 'general',
        priority: 'medium',
        audienceRole: ['all'],
        departments: [],
        semesters: [],
        isPinned: false,
        expiresAt: ''
    });

    const { title, content, type, priority, audienceRole, departments, semesters, isPinned, expiresAt } = formData;

    const onChange = (e) => {
        const { name, value, type: inputType, checked } = e.target;
        setFormData({
            ...formData,
            [name]: inputType === 'checkbox' ? checked : value
        });
    };

    const handleAudienceChange = (role) => {
        if (role === 'all') {
            setFormData({ ...formData, audienceRole: ['all'] });
        } else {
            const newAudience = audienceRole.includes(role)
                ? audienceRole.filter(r => r !== role)
                : [...audienceRole.filter(r => r !== 'all'), role];
            setFormData({ ...formData, audienceRole: newAudience });
        }
    };

    const handleDepartmentChange = (dept) => {
        const newDepts = departments.includes(dept)
            ? departments.filter(d => d !== dept)
            : [...departments, dept];
        setFormData({ ...formData, departments: newDepts });
    };

    const handleSemesterChange = (sem) => {
        const newSems = semesters.includes(sem)
            ? semesters.filter(s => s !== sem)
            : [...semesters, sem];
        setFormData({ ...formData, semesters: newSems });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('title', title);
            formDataToSend.append('content', content);
            formDataToSend.append('type', type);
            formDataToSend.append('priority', priority);
            formDataToSend.append('audienceRole', JSON.stringify(audienceRole));
            formDataToSend.append('departments', JSON.stringify(departments));
            formDataToSend.append('semesters', JSON.stringify(semesters));
            formDataToSend.append('isPinned', isPinned);
            if (expiresAt) formDataToSend.append('expiresAt', expiresAt);

            await api.post('/announcements', formDataToSend, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            navigate('/announcements');
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to create announcement');
        } finally {
            setLoading(false);
        }
    };

    const departmentsList = ['Computer Science', 'AI & DS', 'Information Technology', 'Electronics', 'Mechanical', 'Civil'];

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">📢 Create Announcement</h1>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Announcement Details</h2>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Title *</label>
                            <input
                                type="text"
                                name="title"
                                className="input-field"
                                placeholder="Enter announcement title"
                                value={title}
                                onChange={onChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Content *</label>
                            <textarea
                                name="content"
                                className="input-field"
                                rows="6"
                                placeholder="Enter announcement content"
                                value={content}
                                onChange={onChange}
                                required
                            ></textarea>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Type</label>
                                <select name="type" className="input-field" value={type} onChange={onChange}>
                                    <option value="general">General</option>
                                    <option value="urgent">Urgent</option>
                                    <option value="event">Event</option>
                                    <option value="exam">Exam</option>
                                    <option value="holiday">Holiday</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Priority</label>
                                <select name="priority" className="input-field" value={priority} onChange={onChange}>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Expiry Date (Optional)</label>
                            <input
                                type="date"
                                name="expiresAt"
                                className="input-field"
                                value={expiresAt}
                                onChange={onChange}
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>

                        <div>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="isPinned"
                                    checked={isPinned}
                                    onChange={onChange}
                                    className="mr-2"
                                />
                                <span className="text-gray-700 font-medium">📌 Pin this announcement</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Audience</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Who can see this?</label>
                            <div className="flex gap-4">
                                {['all', 'student', 'teacher'].map(role => (
                                    <label key={role} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={audienceRole.includes(role)}
                                            onChange={() => handleAudienceChange(role)}
                                            className="mr-2"
                                        />
                                        <span className="capitalize">{role}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Departments (Optional)</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {departmentsList.map(dept => (
                                    <label key={dept} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={departments.includes(dept)}
                                            onChange={() => handleDepartmentChange(dept)}
                                            className="mr-2"
                                        />
                                        <span className="text-sm">{dept}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Semesters (Optional)</label>
                            <div className="flex gap-2 flex-wrap">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                    <label key={sem} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={semesters.includes(sem)}
                                            onChange={() => handleSemesterChange(sem)}
                                            className="mr-2"
                                        />
                                        <span>Sem {sem}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary disabled:opacity-50"
                    >
                        {loading ? 'Creating...' : 'Create Announcement'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/announcements')}
                        className="btn-secondary"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateAnnouncement;