import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const Announcements = () => {
    const { user } = useContext(AuthContext);
    const [announcements, setAnnouncements] = useState([]);
    const [filter, setFilter] = useState('all'); // all, urgent, event, exam
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const res = await api.get('/announcements');
            setAnnouncements(res.data);
        } catch (err) {
            console.error('Error fetching announcements:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this announcement?')) {
            try {
                await api.delete(`/announcements/${id}`);
                setAnnouncements(announcements.filter(a => a._id !== id));
            } catch (err) {
                console.error('Error deleting announcement:', err);
                alert('Failed to delete announcement');
            }
        }
    };

    const filteredAnnouncements = announcements.filter(announcement => {
        if (filter === 'all') return true;
        return announcement.type === filter;
    });

    const pinnedAnnouncements = filteredAnnouncements.filter(a => a.isPinned);
    const regularAnnouncements = filteredAnnouncements.filter(a => !a.isPinned);

    const getTypeIcon = (type) => {
        const icons = {
            general: '📌',
            urgent: '🚨',
            event: '🎉',
            exam: '📝',
            holiday: '🏖️'
        };
        return icons[type] || '📌';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            high: 'border-red-500 bg-red-50',
            medium: 'border-yellow-500 bg-yellow-50',
            low: 'border-blue-500 bg-blue-50'
        };
        return colors[priority] || colors.medium;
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
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">📢 Announcements</h1>
                {(user?.role === 'teacher' || user?.role === 'admin') && (
                    <Link to="/announcements/create" className="btn-primary">
                        ➕ Create Announcement
                    </Link>
                )}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto">
                {['all', 'urgent', 'event', 'exam', 'holiday'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-lg font-medium capitalize whitespace-nowrap transition ${
                            filter === f
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >
                        {getTypeIcon(f)} {f}
                    </button>
                ))}
            </div>

            {/* Pinned Announcements */}
            {pinnedAnnouncements.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                        📌 Pinned Announcements
                    </h2>
                    <div className="space-y-4">
                        {pinnedAnnouncements.map((announcement) => (
                            <AnnouncementCard
                                key={announcement._id}
                                announcement={announcement}
                                user={user}
                                onDelete={handleDelete}
                                getTypeIcon={getTypeIcon}
                                getPriorityColor={getPriorityColor}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Regular Announcements */}
            <div className="space-y-4">
                {regularAnnouncements.length === 0 ? (
                    <div className="card text-center py-12">
                        <p className="text-gray-500 text-lg">No announcements found</p>
                    </div>
                ) : (
                    regularAnnouncements.map((announcement) => (
                        <AnnouncementCard
                            key={announcement._id}
                            announcement={announcement}
                            user={user}
                            onDelete={handleDelete}
                            getTypeIcon={getTypeIcon}
                            getPriorityColor={getPriorityColor}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

const AnnouncementCard = ({ announcement, user, onDelete, getTypeIcon, getPriorityColor }) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className={`card border-l-4 ${getPriorityColor(announcement.priority)}`}>
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{getTypeIcon(announcement.type)}</span>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">
                                {announcement.title}
                            </h3>
                            <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                                <span>👤 {announcement.author?.name}</span>
                                <span>📅 {new Date(announcement.createdAt).toLocaleDateString()}</span>
                                {announcement.isPinned && (
                                    <span className="badge badge-warning">Pinned</span>
                                )}
                                <span className={`badge ${
                                    announcement.priority === 'high' ? 'badge-danger' :
                                    announcement.priority === 'medium' ? 'badge-warning' :
                                    'badge-info'
                                }`}>
                                    {announcement.priority} priority
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className={`text-gray-700 mt-3 ${!expanded && 'line-clamp-3'}`}>
                        {announcement.content}
                    </div>

                    {announcement.content.length > 200 && (
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="text-blue-600 text-sm mt-2 hover:underline"
                        >
                            {expanded ? 'Show less' : 'Read more'}
                        </button>
                    )}

                    {announcement.attachments?.length > 0 && (
                        <div className="mt-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Attachments:</p>
                            <div className="flex flex-wrap gap-2">
                                {announcement.attachments.map((file, index) => (
                                    <a
                                        key={index}
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"
                                    >
                                        📎 {file.filename}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="mt-4 text-xs text-gray-500">
                        👁️ {announcement.views?.length || 0} views
                    </div>
                </div>

                {(user?.role === 'admin' || announcement.author?._id === user?.id) && (
                    <div className="flex gap-2">
                        <button
                            onClick={() => onDelete(announcement._id)}
                            className="text-red-600 hover:text-red-800 p-2"
                            title="Delete"
                        >
                            🗑️
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Announcements;