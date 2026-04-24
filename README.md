# ✦ InkFlow — MERN Stack Blogging Platform

A full-featured blogging platform with AI-powered summaries, role-based access control, and a modern dark editorial UI.

## 🚀 Tech Stack (MERN)

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + React Router v6 |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT (JSON Web Tokens) + bcryptjs |
| AI Integration | Google Gemini 1.5 Flash API (free tier) |
| Deployment | Vercel (frontend) + Render/Railway (backend) |

---

## ✦ Features

### User Roles
- **Viewer** — Read posts, view AI summaries, comment on posts
- **Author** — Everything Viewer does + create/edit their own posts
- **Admin** — Full access: manage all posts, users, and comments; change user roles

### Blog Posts
- Title, featured image URL, body content, tags
- AI-generated ~200-word summary (generated once on creation, stored in DB)
- Full-text search across title, body, and summary
- Pagination (6 posts per page)
- Edit/Delete (Author for own posts, Admin for all)

### AI Summary Feature
- On post creation → calls Google Gemini 1.5 Flash API
- Generated once and stored in MongoDB (no repeated API calls = token/cost efficient)
- On post body edit → summary regenerated once
- Displayed on both post listing and post detail pages
- Falls back to first 300 chars if API key not configured

### Authentication
- JWT tokens stored in localStorage
- Protected routes with role-based access
- Passwords hashed with bcryptjs (12 rounds)

---

## 🛠 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Google AI API key (free at [aistudio.google.com](https://aistudio.google.com))

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/inkflow-blog.git
cd inkflow-blog
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

**Backend `.env`:**
```
MONGODB_URI=mongodb://localhost:27017/blogplatform
JWT_SECRET=your_super_secret_key_here
GOOGLE_AI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:3000
PORT=5000
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000/api
npm start
```

### 4. Seed the database (Optional)
To quickly populate the database with dummy data and default users (including an Admin):
```bash
cd backend
node seed.js
```

### 5. Accessing the Admin Panel
Once the database is seeded or you have registered an account:

1.  **Login**: Go to [http://localhost:3000/login](http://localhost:3000/login)
2.  **Default Credentials** (if seeded):
    - **Admin**: `alice@inkflow.com` `password123`
    - **Author**: `bob@inkflow.com` `password123`
3.  **Admin Route**: Navigate to [http://localhost:3000/admin](http://localhost:3000/admin) to access the dashboard.

> [!TIP]
> If you registered a new account and want to make it an admin without seeding, use the MongoDB shell:
> ```js
> db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "admin" } })
> ```


---

## 📦 Running Locally (both services)

```bash
# From root directory
npm install
npm run install:all
npm run dev
```

Frontend: http://localhost:3000  
Backend: http://localhost:5000

---

## 🚢 Deployment

### Backend — Render / Railway
1. Push to GitHub
2. Create a new Web Service on [render.com](https://render.com)
3. Set environment variables (MONGODB_URI, JWT_SECRET, GOOGLE_AI_API_KEY, CLIENT_URL)
4. Build command: `npm install` | Start: `node server.js`

### Frontend — Vercel
1. Import GitHub repo on [vercel.com](https://vercel.com)
2. Set root directory to `frontend`
3. Add env var: `REACT_APP_API_URL=https://your-backend.onrender.com/api`
4. Deploy

---

## 📐 Database Schema

```
Users:    id | name | email | password | role | avatar | createdAt
Posts:    id | title | body | image_url | author_id | summary | tags | createdAt | updatedAt
Comments: id | post_id | user_id | comment_text | createdAt
```

---

## 🤖 AI Tool Used

**Claude (Anthropic)** — Used for architectural decisions, generating boilerplate, debugging logic, and writing this README. The conversational interface made it easy to iterate on complex features like the role-based auth middleware and AI summary integration.

---

## 📋 Submission Explanation

### AI Tools
Used Claude as an AI coding assistant for planning the full architecture, generating route/model boilerplate, debugging edge cases in JWT auth, and structuring the React context pattern.

### Feature Logic
- **Auth flow**: User registers → password hashed → JWT issued → stored in localStorage → `Authorization: Bearer <token>` header on every API request → backend verifies and attaches `req.user`
- **Role-based access**: Middleware `protect` verifies JWT, `authorize(...roles)` checks role. Frontend `PrivateRoute` wraps protected pages
- **Post creation**: Author submits form → backend calls Gemini API → summary stored with post in one DB write → populated post returned to client
- **AI summary flow**: `generateSummary(title, body)` calls Gemini 1.5 Flash, stores result in `posts.summary` field; only called on create or when body changes

### Cost Optimization
- Summary generated **once** on post creation and stored — never regenerated unless body changes
- On edit, only regenerates if `body !== post.body` (comparison before API call)
- Short `maxOutputTokens: 300` limit keeps cost minimal
- Graceful fallback if API key is missing (uses first 300 chars of body)

### Development Understanding
- **Bug**: Initial `populate()` calls weren't chained correctly in Mongoose, causing `author_id` to return as ObjectId instead of user object. Fixed by always calling `.populate()` on the query or using `post.populate()` after creation.
- **Key architectural decision**: Storing summaries in the DB rather than generating on-demand keeps read performance high and API costs bounded. The tradeoff is slightly stale summaries on edits, which is acceptable for a blog.
