import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Modal from '../../components/shared/Modal';

const ManageSubjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [subjectsRes, teachersRes, studentsRes] = await Promise.all([
                api.get('/admin/subjects'),
                api.get('/admin/users?role=teacher'),
                api.get('/admin/users?role=student')
            ]);

            setSubjects(subjectsRes.data);
            setTeachers(teachersRes.data);
            setStudents(studentsRes.data);
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSubject = async (subjectData) => {
        try {
            await api.post('/admin/subjects', subjectData);
            await fetchData();
            setShowCreateModal(false);
        } catch (err) {
            console.error('Error creating subject:', err);
            alert(err.response?.data?.msg || 'Failed to create subject');
        }
    };

    const handleAssignStudents = (subject) => {
        setSelectedSubject(subject);
        setShowAssignModal(true);
    };

    const handleSaveAssignments = async (studentIds) => {
        try {
            await api.put(`/admin/subjects/${selectedSubject._id}/assign-students`, { studentIds });
            await fetchData();
            setShowAssignModal(false);
            setSelectedSubject(null);
        } catch (err) {
            console.error('Error assigning students:', err);
            alert('Failed to assign students');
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
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">📚 Manage Subjects</h1>
                    <p className="text-gray-600 mt-2">Create and manage college subjects</p>
                </div>
                <button onClick={() => setShowCreateModal(true)} className="btn-primary">
                    ➕ Create Subject
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="card bg-purple-50">
                    <p className="text-sm text-gray-600">Total Subjects</p>
                    <p className="text-2xl font-bold text-purple-600">{subjects.length}</p>
                </div>
                <div className="card bg-blue-50">
                    <p className="text-sm text-gray-600">Active Subjects</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {subjects.filter(s => s.isActive).length}
                    </p>
                </div>
                <div className="card bg-green-50">
                    <p className="text-sm text-gray-600">Total Teachers</p>
                    <p className="text-2xl font-bold text-green-600">{teachers.length}</p>
                </div>
                <div className="card bg-orange-50">
                    <p className="text-sm text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-orange-600">{students.length}</p>
                </div>
            </div>

            {/* Subjects Grid */}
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

                        <div className="space-y-2 mb-4 text-sm">
                            <div className="flex items-center text-gray-600">
                                <span className="mr-2">👨‍🏫</span>
                                <span>{subject.teacher?.name || 'Not assigned'}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <span className="mr-2">👥</span>
                                <span>{subject.students?.length || 0} Students</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <span className="mr-2">🏢</span>
                                <span>{subject.department}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <span className="mr-2">📅</span>
                                <span>Semester {subject.semester}</span>
                            </div>
                        </div>

                        {subject.description && (
                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{subject.description}</p>
                        )}

                        <div className="pt-4 border-t flex gap-2">
                            <button
                                onClick={() => handleAssignStudents(subject)}
                                className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                            >
                                👥 Assign Students
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {subjects.length === 0 && (
                <div className="card text-center py-12">
                    <p className="text-gray-500 text-lg">No subjects found. Create your first subject!</p>
                </div>
            )}

            {/* Create Subject Modal */}
            {showCreateModal && (
                <Modal title="Create New Subject" onClose={() => setShowCreateModal(false)}>
                    <CreateSubjectForm
                        teachers={teachers}
                        onSave={handleCreateSubject}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>
            )}

            {/* Assign Students Modal */}
            {showAssignModal && selectedSubject && (
                <Modal title={`Assign Students - ${selectedSubject.name}`} onClose={() => setShowAssignModal(false)}>
                    <AssignStudentsForm
                        subject={selectedSubject}
                        students={students.filter(s => 
                            s.department === selectedSubject.department && 
                            s.semester === selectedSubject.semester
                        )}
                        onSave={handleSaveAssignments}
                        onCancel={() => {
                            setShowAssignModal(false);
                            setSelectedSubject(null);
                        }}
                    />
                </Modal>
            )}
        </div>
    );
};

const CreateSubjectForm = ({ teachers, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        department: '',
        semester: '',
        credits: 3,
        teacher: '',
        description: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-gray-700 font-medium mb-2">Subject Name *</label>
                    <input
                        type="text"
                        className="input-field"
                        placeholder="e.g., Machine Learning"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium mb-2">Subject Code *</label>
                    <input
                        type="text"
                        className="input-field"
                        placeholder="e.g., CS501"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium mb-2">Department *</label>
                    <select
                        className="input-field"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        required
                    >
                        <option value="">Select Department</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="AI & DS">AI & DS</option>
                        <option value="Information Technology">Information Technology</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Mechanical">Mechanical</option>
                        <option value="Civil">Civil</option>
                    </select>
                </div>

                <div>
                    <label className="block text-gray-700 font-medium mb-2">Semester *</label>
                    <select
                        className="input-field"
                        value={formData.semester}
                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                        required
                    >
                        <option value="">Select Semester</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                            <option key={sem} value={sem}>{sem}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-gray-700 font-medium mb-2">Credits</label>
                    <input
                        type="number"
                        className="input-field"
                        min="1"
                        max="6"
                        value={formData.credits}
                        onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium mb-2">Teacher *</label>
                    <select
                        className="input-field"
                        value={formData.teacher}
                        onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
                        required
                    >
                        <option value="">Select Teacher</option>
                        {teachers.map(teacher => (
                            <option key={teacher._id} value={teacher._id}>
                                {teacher.name} ({teacher.employeeId})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-gray-700 font-medium mb-2">Description</label>
                <textarea
                    className="input-field"
                    rows="3"
                    placeholder="Brief description of the subject"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                ></textarea>
            </div>

            <div className="flex gap-4 pt-4">
                <button type="submit" className="btn-primary">
                    Create Subject
                </button>
                <button type="button" onClick={onCancel} className="btn-secondary">
                    Cancel
                </button>
            </div>
        </form>
    );
};

const AssignStudentsForm = ({ subject, students, onSave, onCancel }) => {
    const [selectedStudents, setSelectedStudents] = useState(
        subject.students?.map(s => s._id) || []
    );
    const [search, setSearch] = useState('');

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(search.toLowerCase())
    );

    const toggleStudent = (studentId) => {
        setSelectedStudents(prev =>
            prev.includes(studentId)
                ? prev.filter(id => id !== studentId)
                : [...prev, studentId]
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(selectedStudents);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <input
                    type="text"
                    className="input-field"
                    placeholder="Search students..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="max-h-96 overflow-y-auto border rounded-lg">
                {filteredStudents.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">
                        No students found for this department and semester
                    </p>
                ) : (
                    <div className="divide-y">
                        {filteredStudents.map(student => (
                            <label
                                key={student._id}
                                className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedStudents.includes(student._id)}
                                    onChange={() => toggleStudent(student._id)}
                                    className="mr-3"
                                />
                                <div>
                                    <p className="font-medium text-gray-800">{student.name}</p>
                                    <p className="text-sm text-gray-600">
                                        {student.rollNumber} • {student.email}
                                    </p>
                                </div>
                            </label>
                        ))}
                    </div>
                )}
            </div>

            <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                    <strong>{selectedStudents.length}</strong> student(s) selected
                </p>
            </div>

            <div className="flex gap-4">
                <button type="submit" className="btn-primary">
                    Assign Students
                </button>
                <button type="button" onClick={onCancel} className="btn-secondary">
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default ManageSubjects;