# 🎓 College Student-Teacher Dashboard

A comprehensive full-stack web application for managing college activities including attendance tracking, assignment submissions, announcements, messaging, and performance analytics.

## 🚀 Features

### For Students
- ✅ **Attendance Tracking** - View attendance records and statistics
- 📝 **Assignment Submission** - Submit assignments with file uploads
- 📢 **Announcements** - Stay updated with college notices
- 💬 **Messaging** - Direct messaging with teachers
- 📊 **Performance Analytics** - Visual insights into academic performance
- 📚 **Subject Management** - View enrolled subjects and details

### For Teachers
- ✅ **Mark Attendance** - Easy attendance marking interface
- 📝 **Assignment Management** - Create and grade assignments
- 📢 **Post Announcements** - Communicate with students
- 💬 **Messaging** - Respond to student queries
- 📊 **Analytics Dashboard** - Track student performance
- 👥 **Class Management** - Manage subjects and students

### For Admins
- 👥 **User Management** - Manage students and teachers
- 📚 **Subject Management** - Create and assign subjects
- 📊 **System Analytics** - Overall system statistics
- 🔐 **Access Control** - Manage user permissions

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **Socket.io Client** - Real-time messaging

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **Socket.io** - Real-time communication

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your configuration
MONGO_URI=mongodb://localhost:27017/college-dashboard
JWT_SECRET=your_super_secret_jwt_key
PORT=5000

# Seed database with sample data
npm run seed

# Start development server
npm run dev