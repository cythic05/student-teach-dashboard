import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const Messages = () => {
    const { user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('inbox');
    const [messages, setMessages] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [conversationMessages, setConversationMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [subject, setSubject] = useState('');
    const [showCompose, setShowCompose] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMessages();
        if (user?.role === 'student') {
            fetchTeachers();
        }
    }, [activeTab]);

    const fetchMessages = async () => {
        try {
            const res = await api.get(`/messages?type=${activeTab}`);
            setMessages(res.data);
        } catch (err) {
            console.error('Error fetching messages:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchTeachers = async () => {
        try {
            const res = await api.get('/messages/teachers/list');
            setTeachers(res.data);
        } catch (err) {
            console.error('Error fetching teachers:', err);
        }
    };

    const fetchConversation = async (userId) => {
        try {
            const res = await api.get(`/messages/conversation/${userId}`);
            setConversationMessages(res.data);
            setSelectedConversation(userId);
        } catch (err) {
            console.error('Error fetching conversation:', err);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        
        try {
            const messageData = {
                receiver: selectedConversation || selectedTeacher,
                subject,
                content: newMessage
            };

            await api.post('/messages', messageData);
            setNewMessage('');
            setSubject('');
            setShowCompose(false);
            
            if (selectedConversation) {
                fetchConversation(selectedConversation);
            }
            fetchMessages();
        } catch (err) {
            console.error('Error sending message:', err);
            alert('Failed to send message');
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
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">💬 Messages</h1>
                <button
                    onClick={() => setShowCompose(!showCompose)}
                    className="btn-primary"
                >
                    ✉️ Compose
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Message List */}
                <div className="lg:col-span-1">
                    <div className="card">
                        {/* Tabs */}
                        <div className="flex gap-2 mb-4">
                            <button
                                onClick={() => setActiveTab('inbox')}
                                className={`flex-1 py-2 rounded-lg font-medium ${
                                    activeTab === 'inbox'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Inbox
                            </button>
                            <button
                                onClick={() => setActiveTab('sent')}
                                className={`flex-1 py-2 rounded-lg font-medium ${
                                    activeTab === 'sent'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Sent
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="space-y-2 max-h-[600px] overflow-y-auto">
                            {messages.length === 0 ? (
                                <p className="text-center text-gray-500 py-8">No messages</p>
                            ) : (
                                messages.map((message) => {
                                    const contact = activeTab === 'inbox' ? message.sender : message.receiver;
                                    return (
                                        <div
                                            key={message._id}
                                            onClick={() => fetchConversation(contact._id)}
                                            className={`p-3 rounded-lg cursor-pointer transition ${
                                                selectedConversation === contact._id
                                                    ? 'bg-blue-50 border-l-4 border-blue-600'
                                                    : 'hover:bg-gray-50'
                                            } ${!message.isRead && activeTab === 'inbox' ? 'bg-blue-50' : ''}`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <p className="font-semibold text-gray-800">
                                                        {contact.name}
                                                        {!message.isRead && activeTab === 'inbox' && (
                                                            <span className="ml-2 w-2 h-2 bg-blue-600 rounded-full inline-block"></span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {contact.role} • {contact.rollNumber || contact.employeeId}
                                                    </p>
                                                    {message.subject && (
                                                        <p className="text-sm text-gray-700 mt-1 font-medium">
                                                            {message.subject}
                                                        </p>
                                                    )}
                                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                        {message.content}
                                                    </p>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-2">
                                                {new Date(message.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Conversation / Compose */}
                <div className="lg:col-span-2">
                    <div className="card h-[700px] flex flex-col">
                        {showCompose ? (
                            /* Compose Form */
                            <form onSubmit={handleSendMessage} className="flex flex-col h-full">
                                <h2 className="text-xl font-bold text-gray-800 mb-4">New Message</h2>
                                
                                {user?.role === 'student' && (
                                    <div className="mb-4">
                                        <label className="block text-gray-700 font-medium mb-2">To:</label>
                                        <select
                                            className="input-field"
                                            value={selectedTeacher}
                                            onChange={(e) => setSelectedTeacher(e.target.value)}
                                            required
                                        >
                                            <option value="">Select Teacher</option>
                                            {teachers.map(teacher => (
                                                <option key={teacher._id} value={teacher._id}>
                                                    {teacher.name} - {teacher.department}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div className="mb-4">
                                    <label className="block text-gray-700 font-medium mb-2">Subject:</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="Enter subject"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="flex-1 mb-4">
                                    <label className="block text-gray-700 font-medium mb-2">Message:</label>
                                    <textarea
                                        className="input-field h-full min-h-[300px]"
                                        placeholder="Type your message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        required
                                    ></textarea>
                                </div>

                                <div className="flex gap-2">
                                    <button type="submit" className="btn-primary">
                                        Send Message
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowCompose(false)}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : selectedConversation ? (
                            /* Conversation View */
                            <>
                                <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                                    {conversationMessages.map((message) => {
                                        const isMe = message.sender._id === user?.id;
                                        return (
                                            <div
                                                key={message._id}
                                                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div className={`max-w-[70%] ${
                                                    isMe ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'
                                                } rounded-lg p-4`}>
                                                    {message.subject && (
                                                        <p className="font-semibold mb-2">{message.subject}</p>
                                                    )}
                                                    <p>{message.content}</p>
                                                    <p className={`text-xs mt-2 ${
                                                        isMe ? 'text-blue-100' : 'text-gray-500'
                                                    }`}>
                                                        {new Date(message.createdAt).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Reply Box */}
                                <form onSubmit={handleSendMessage} className="flex gap-2">
                                    <input
                                        type="text"
                                        className="input-field flex-1"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        required
                                    />
                                    <button type="submit" className="btn-primary">
                                        Send
                                    </button>
                                </form>
                            </>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                Select a conversation to view messages
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Messages;