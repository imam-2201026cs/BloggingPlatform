import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Post from './models/Post.js';
import Comment from './models/Comment.js';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blogplatform';

const users = [
  {
    name: 'Alice Johnson',
    email: 'alice@inkflow.com',
    password: 'password123',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
  },
  {
    name: 'Bob Williams',
    email: 'bob@inkflow.com',
    password: 'password123',
    role: 'author',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
  },
  {
    name: 'Clara Davis',
    email: 'clara@inkflow.com',
    password: 'password123',
    role: 'author',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Clara',
  },
  {
    name: 'David Kim',
    email: 'david@inkflow.com',
    password: 'password123',
    role: 'viewer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
  },
  {
    name: 'Emma Wilson',
    email: 'emma@inkflow.com',
    password: 'password123',
    role: 'viewer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
  },
];

const getPosts = (authorIds) => [
  {
    title: 'Getting Started with JavaScript in 2024',
    summary: 'A comprehensive guide to learning JavaScript from scratch, covering fundamentals to advanced concepts.',
    body: `JavaScript is the backbone of modern web development. Whether you're a complete beginner or looking to solidify your fundamentals, this guide has everything you need.

## Why JavaScript?

JavaScript is the only programming language that runs natively in the browser. This makes it an essential skill for anyone who wants to build web applications.

## Setting Up Your Environment

Start by installing Node.js from nodejs.org. This gives you access to the Node Package Manager (npm) which you'll use to install libraries and tools.

\`\`\`bash
node --version
npm --version
\`\`\`

## Core Concepts

**Variables**: Use \`const\` for values that don't change and \`let\` for values that do. Avoid \`var\` in modern code.

\`\`\`javascript
const name = "Alice";
let age = 25;
\`\`\`

**Functions**: Arrow functions are concise and preferred in modern JavaScript.

\`\`\`javascript
const greet = (name) => \`Hello, \${name}!\`;
console.log(greet("World")); // Hello, World!
\`\`\`

**Promises & Async/Await**: Handling asynchronous operations cleanly.

\`\`\`javascript
const fetchData = async () => {
  const response = await fetch('https://api.example.com/data');
  const data = await response.json();
  return data;
};
\`\`\`

## Next Steps

Once you're comfortable with the basics, explore frameworks like React or Vue.js to build dynamic user interfaces. Happy coding!`,
    image_url: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800&auto=format&fit=crop',
    author_id: authorIds[0],
    tags: ['javascript', 'programming', 'web development', 'beginners'],
    published: true,
    createdAt: new Date('2024-03-01'),
  },
  {
    title: 'Building Stunning UIs with React and Tailwind CSS',
    summary: 'Learn how to combine React\'s component model with Tailwind\'s utility-first CSS to build beautiful, responsive interfaces.',
    body: `React and Tailwind CSS are a match made in heaven. Together, they let you build complex UIs quickly without ever leaving your JSX.

## Why This Combination Works

React gives you a powerful component model. Tailwind gives you a comprehensive set of utility classes. Together, you get reusable, styled components without the overhead of writing custom CSS for every element.

## Setting Up

\`\`\`bash
npx create-react-app my-app
cd my-app
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
\`\`\`

## Your First Component

Here's a beautiful card component built with Tailwind:

\`\`\`jsx
const BlogCard = ({ title, excerpt, author, date }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
    <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
    <p className="text-gray-500 mb-4">{excerpt}</p>
    <div className="flex items-center justify-between text-sm text-gray-400">
      <span>{author}</span>
      <span>{date}</span>
    </div>
  </div>
);
\`\`\`

## Responsive Design

Tailwind makes responsive design trivial with breakpoint prefixes:

- \`sm:\` - 640px and up
- \`md:\` - 768px and up
- \`lg:\` - 1024px and up
- \`xl:\` - 1280px and up

\`\`\`jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* cards */}
</div>
\`\`\`

## Dark Mode

Enable dark mode support with the \`dark:\` prefix and a \`darkMode: 'class'\` setting in your Tailwind config.

This combination truly elevates the developer experience. Give it a try!`,
    image_url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop',
    author_id: authorIds[1],
    tags: ['react', 'tailwindcss', 'ui', 'frontend'],
    published: true,
    createdAt: new Date('2024-03-05'),
  },
  {
    title: 'Mastering Node.js: Building REST APIs That Scale',
    summary: 'A deep dive into building production-ready REST APIs with Node.js, Express, and MongoDB.',
    body: `Node.js has revolutionized backend development by bringing JavaScript to the server. In this guide, we'll build a scalable REST API from the ground up.

## Project Setup

\`\`\`bash
mkdir my-api && cd my-api
npm init -y
npm install express mongoose dotenv bcryptjs jsonwebtoken
npm install -D nodemon
\`\`\`

## Folder Structure

A clean architecture is key to maintainability:

\`\`\`
src/
├── controllers/
├── middleware/
├── models/
├── routes/
└── server.js
\`\`\`

## Creating Your First Route

\`\`\`javascript
import express from 'express';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
\`\`\`

## Authentication with JWT

JWTs (JSON Web Tokens) are a standard way to secure your API routes:

\`\`\`javascript
import jwt from 'jsonwebtoken';

const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id).select('-password');
  next();
};
\`\`\`

## Error Handling

Always implement centralized error handling to keep your controllers clean:

\`\`\`javascript
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ message: err.message });
});
\`\`\`

Building APIs is an art form. Focus on consistency, security, and performance from day one.`,
    image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop',
    author_id: authorIds[0],
    tags: ['nodejs', 'express', 'api', 'backend', 'mongodb'],
    published: true,
    createdAt: new Date('2024-03-10'),
  },
  {
    title: 'The Art of Writing Clean Code',
    summary: 'Principles and patterns that separate good developers from great ones. Learn how to write code that\'s readable, maintainable, and elegant.',
    body: `"Any fool can write code that a computer can understand. Good programmers write code that humans can understand." — Martin Fowler

Clean code is not just an aesthetic preference — it's a professional responsibility. Let's explore what makes code truly clean.

## Meaningful Names

The most important aspect of clean code is naming. Your variable, function, and class names should reveal intent.

**Bad:**
\`\`\`javascript
const d = 86400; // seconds in a day
const fn = (x) => x * 2;
\`\`\`

**Good:**
\`\`\`javascript
const SECONDS_PER_DAY = 86400;
const double = (value) => value * 2;
\`\`\`

## Functions Should Do One Thing

A function should do one thing, do it well, and do it only.

**Bad:**
\`\`\`javascript
function processUser(user) {
  // validates user
  // sends email
  // saves to database
  // logs the action
}
\`\`\`

**Good:**
\`\`\`javascript
function validateUser(user) { /* ... */ }
function sendWelcomeEmail(user) { /* ... */ }
function saveUser(user) { /* ... */ }
\`\`\`

## DRY — Don't Repeat Yourself

Every piece of knowledge should have a single, authoritative representation in your system. If you find yourself copying code, it's time to refactor.

## Comments: The Good, The Bad, The Ugly

Good comments explain *why*, not *what*. The code itself should explain what it does.

\`\`\`javascript
// BAD: what the code does
const age = Date.now() - user.birthday; // calculate age

// GOOD: why it's done this way
// Using UTC to avoid timezone discrepancies in age calculation
const age = Date.now() - user.birthdayUTC;
\`\`\`

Writing clean code is a habit. It requires discipline and constant refactoring. But the payoff — in maintainability and team collaboration — is immeasurable.`,
    image_url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&auto=format&fit=crop',
    author_id: authorIds[2],
    tags: ['clean code', 'best practices', 'software engineering', 'programming'],
    published: true,
    createdAt: new Date('2024-03-15'),
  },
  {
    title: 'Understanding CSS Grid: A Complete Visual Guide',
    summary: 'CSS Grid has changed how we build layouts. This visual guide walks through every major feature with real-world examples.',
    body: `CSS Grid is the most powerful layout system in CSS. It lets you create two-dimensional layouts that were previously impossible without complex hacks.

## The Basics

To start using Grid, just set \`display: grid\` on a container:

\`\`\`css
.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
\`\`\`

This creates a 3-column layout with equal-width columns.

## Naming Grid Areas

One of Grid's most powerful features is named template areas, which makes your layout extremely readable:

\`\`\`css
.layout {
  display: grid;
  grid-template-areas:
    "header header header"
    "sidebar main main"
    "footer footer footer";
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
}

.header { grid-area: header; }
.sidebar { grid-area: sidebar; }
.main { grid-area: main; }
.footer { grid-area: footer; }
\`\`\`

## Responsive Grid Without Media Queries

The \`auto-fill\` and \`minmax\` combination creates a naturally responsive grid:

\`\`\`css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}
\`\`\`

This will automatically fit as many 300px columns as possible, wrapping to the next line when needed.

## Grid vs Flexbox

Use **Flexbox** for:
- One-dimensional layouts (rows OR columns)
- Navigation bars
- Centering content

Use **Grid** for:
- Two-dimensional layouts (rows AND columns)
- Page-level layouts
- Card grids

CSS Grid has given developers superpowers. Master it, and you'll never struggle with layouts again.`,
    image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop',
    author_id: authorIds[1],
    tags: ['css', 'grid', 'layout', 'frontend', 'web design'],
    published: true,
    createdAt: new Date('2024-03-20'),
  },
  {
    title: 'An Introduction to TypeScript for JavaScript Developers',
    summary: 'TypeScript adds static types to JavaScript. Discover why thousands of developers consider it an essential upgrade.',
    body: `TypeScript is a superset of JavaScript that adds optional static typing. It compiles to plain JavaScript and runs anywhere JavaScript runs.

## Why TypeScript?

The number one benefit of TypeScript is **catching errors at compile time** rather than at runtime. It also makes your code dramatically more self-documenting.

## Getting Started

\`\`\`bash
npm install -D typescript ts-node
npx tsc --init
\`\`\`

## Basic Types

\`\`\`typescript
// Primitives
const name: string = "Alice";
const age: number = 30;
const isAdmin: boolean = true;

// Arrays
const scores: number[] = [98, 87, 76];
const tags: string[] = ["react", "typescript"];

// Union types
const id: string | number = "abc-123";
\`\`\`

## Interfaces

Interfaces define the shape of objects:

\`\`\`typescript
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'author' | 'viewer';
  avatar?: string; // Optional property
}

const createUser = (userData: User): User => {
  return { ...userData };
};
\`\`\`

## Generics

Generics let you write reusable, type-safe code:

\`\`\`typescript
function getFirst<T>(arr: T[]): T | undefined {
  return arr[0];
}

const firstNumber = getFirst([1, 2, 3]); // Type: number | undefined
const firstString = getFirst(["a", "b"]); // Type: string | undefined
\`\`\`

## With React

TypeScript shines especially bright in React applications:

\`\`\`tsx
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'primary', disabled = false }) => (
  <button
    className={\`btn btn-\${variant}\`}
    onClick={onClick}
    disabled={disabled}
  >
    {label}
  </button>
);
\`\`\`

Make the switch to TypeScript. Your future self (and your teammates) will thank you.`,
    image_url: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&auto=format&fit=crop',
    author_id: authorIds[2],
    tags: ['typescript', 'javascript', 'programming', 'web development'],
    published: true,
    createdAt: new Date('2024-03-25'),
  },
];

const getComments = (postIds, userIds) => [
  { post_id: postIds[0], user_id: userIds[3], comment_text: 'This is an excellent guide! I finally understand async/await after reading this. Thank you so much!' },
  { post_id: postIds[0], user_id: userIds[4], comment_text: 'Great article. I\'d suggest also mentioning ES2023 features like Array.findLast(). Bookmarking this for my students.' },
  { post_id: postIds[0], user_id: userIds[1], comment_text: 'The code examples are super clear. Perfect for beginners!' },
  { post_id: postIds[1], user_id: userIds[3], comment_text: 'I\'ve been using React for 2 years but never paired it with Tailwind properly. This article changed my workflow completely.' },
  { post_id: postIds[1], user_id: userIds[4], comment_text: 'Could you write a follow-up about Tailwind with Next.js? That combo is also amazing.' },
  { post_id: postIds[2], user_id: userIds[4], comment_text: 'The JWT implementation is exactly what I was looking for. Clean and straightforward!' },
  { post_id: postIds[2], user_id: userIds[3], comment_text: 'Excellent breakdown. One thing to add: always validate and sanitize inputs before they hit your database!' },
  { post_id: postIds[2], user_id: userIds[2], comment_text: 'Really appreciate the folder structure section. Consistent architecture is so underrated.' },
  { post_id: postIds[3], user_id: userIds[3], comment_text: 'The Martin Fowler quote at the top says it all. This is a great reminder of the fundamentals.' },
  { post_id: postIds[3], user_id: userIds[4], comment_text: 'My team should read this. We have a codebase full of single-letter variable names 😅' },
  { post_id: postIds[4], user_id: userIds[1], comment_text: 'The named grid areas section was a revelation for me. Never knew you could do that!' },
  { post_id: postIds[4], user_id: userIds[3], comment_text: 'Finally a clear comparison between Grid and Flexbox. I\'ve been using them wrong this whole time.' },
  { post_id: postIds[5], user_id: userIds[3], comment_text: 'Switched to TypeScript 6 months ago and I\'ll never go back. The autocomplete alone is worth it.' },
  { post_id: postIds[5], user_id: userIds[4], comment_text: 'The generics example is the clearest explanation I\'ve seen. Most tutorials make it so confusing.' },
  { post_id: postIds[5], user_id: userIds[2], comment_text: 'Great intro! Don\'t forget to mention strict mode — it\'s painful at first but absolutely worth it.' },
];

async function seed() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Comment.deleteMany({});
    await Post.deleteMany({});
    await User.deleteMany({});
    console.log('✅ Database cleared\n');

    // Create users (let the model's pre-save hook handle password hashing)
    console.log('👥 Creating users...');
    const createdUsers = [];
    for (const userData of users) {
      const user = await User.create({ ...userData });
      createdUsers.push(user);
      console.log(`   ✔ Created user: ${user.name} (${user.role})`);
    }
    console.log(`\n✅ ${createdUsers.length} users created\n`);

    // Create posts
    console.log('📝 Creating posts...');
    const userIds = createdUsers.map((u) => u._id);
    const postsData = getPosts(userIds);
    const createdPosts = await Post.insertMany(postsData);
    createdPosts.forEach((p) => console.log(`   ✔ Created post: "${p.title}"`));
    console.log(`\n✅ ${createdPosts.length} posts created\n`);

    // Create comments
    console.log('💬 Creating comments...');
    const postIds = createdPosts.map((p) => p._id);
    const commentsData = getComments(postIds, userIds);
    const createdComments = await Comment.insertMany(commentsData);
    console.log(`✅ ${createdComments.length} comments created\n`);

    console.log('='.repeat(50));
    console.log('🎉 Database seeded successfully!');
    console.log('='.repeat(50));
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin:  alice@inkflow.com  / password123');
    console.log('   Author: bob@inkflow.com    / password123');
    console.log('   Author: clara@inkflow.com  / password123');
    console.log('   Viewer: david@inkflow.com  / password123');
    console.log('\n🌐 Open http://localhost:3000 to see the website\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
