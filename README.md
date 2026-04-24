# ✦ InkFlow — MERN Stack Blogging Platform

InkFlow is a modern, full-featured blogging platform built with the MERN stack. It features AI-powered summaries, role-based access control, and a clean, dark-themed editorial interface.

## 🚀 Key Features

- **AI Summaries**: Automatically generates concise summaries for blog posts using Google Gemini 1.5 Flash.
- **Role-Based Access**: Secure user roles (Viewer, Author, Admin) for content management.
- **Dynamic Search**: Full-text search across titles, summaries, and post content.
- **Responsive Design**: A sleek, dark editorial UI optimized for all devices.
- **Secure Authentication**: JWT-based authentication with role-aware route protection.

## 🛠 Tech Stack

- **Frontend**: React, React Router, Vanilla CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose
- **AI**: Google Gemini 1.5 Flash API

## 🏁 Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (Local or Atlas)
- Google AI API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/inkflow-blog.git
   cd inkflow-blog
   ```

2. **Backend Setup:**
   ```bash
   cd blogplatform/backend
   npm install
   # Create a .env file based on .env.example and add your credentials
   npm run dev
   ```

3. **Frontend Setup:**
   ```bash
   cd blogplatform/frontend
   npm install
   npm start
   ```

### Database Seeding (Optional)

To populate the database with sample data and default users:
```bash
cd blogplatform/backend
node seed.js
```

## 🔑 Accessing the Platform

- **Admin Login**: `alice@inkflow.com` / `password123` (if seeded)
- **Author Login**: `bob@inkflow.com` / `password123` (if seeded)
- **Admin Dashboard**: Accessible at `/admin` for users with administrative privileges.

---

## 📐 Data Architecture

The platform uses three primary collections:
- **Users**: Manages identity and role-based permissions.
- **Posts**: Stores blog content, AI summaries, and metadata.
- **Comments**: Handles user interactions on posts.
