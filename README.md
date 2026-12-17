# GOA Academy — Educational Platform

A full-stack educational platform built independently by me to support the GOA community. It includes user authentication, profiles, posts, project showcases, comments, likes, and administrative features.

**Live Demo:** [GOA Academy](https://goa-academy-luka.netlify.app/)

**GitHub Repository:** [GOA_website](https://github.com/lxka806/GOA_website)

---

## About the Project

GOA Academy is a full-stack web application designed to bring educational content and community interaction together in one place.

I developed this project independently, taking responsibility for the frontend, backend, database integration, authentication system, and overall application structure.

The platform allows users to create profiles, publish posts, share their projects, interact with other content, and explore the community.

## Features

### Authentication & Security
- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- HTTP-only authentication cookies
- Protected routes
- Role-based access control
- Secure logout

### User Profiles
- Personal user profiles
- Profile editing
- Avatar uploads
- Biography and country information
- GitHub and portfolio links

### Posts & Community
- Create and publish posts (admin-only)
- Upload images
- View individual posts
- Like posts
- Comment on posts
- Delete posts

### Project Showcase
- Publish personal projects
- Add project descriptions and images
- Include GitHub repositories and live demo links
- Display technologies used
- Edit and delete projects
- Like and comment on projects

### Administration
- Admin-only routes
- View registered users
- Manage access to admin-only functionality

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite | Development and build tooling |
| Tailwind CSS 4 | Styling |
| Framer Motion | Animations |
| React Router | Client-side navigation |
| React Icons | Icons |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Cloudinary | Image storage |
| Multer | File uploads |

## Project Architecture

### Frontend
Built with React and Vite, the frontend includes reusable components, page navigation, authentication context, and API communication.

### Backend
The backend uses Node.js and Express to provide REST API endpoints for authentication, users, posts, projects, comments, and administration.

### Database
MongoDB stores user accounts, posts, projects, and comments. Mongoose is used to define schemas and manage database operations.

Comments use a shared model that supports both posts and projects.

## Security

- Passwords are hashed before being stored.
- JWT tokens are stored in HTTP-only cookies.
- Protected middleware verifies user authentication.
- Admin-only middleware restricts administrative functionality.
- Environment variables are used for sensitive configuration.
- The frontend sends requests with credentials to support cookie-based authentication.

## Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/lxka806/GOA_website.git
cd GOA_website
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=3000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend:

```bash
node server.js
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

## What I Learned

While developing GOA Academy independently, I gained practical experience with:

- Building full-stack applications
- Designing REST APIs
- Connecting React applications to an Express backend
- Working with MongoDB and Mongoose
- Implementing authentication with JWT and HTTP-only cookies
- Managing user roles and protected routes
- Handling image uploads with Cloudinary and Multer
- Structuring a larger React and Node.js project
- Debugging and connecting frontend and backend systems

## Developer

**Developed independently by Luka Ivanishvili**

Full-Stack Developer · Georgia 🇬🇪

[GitHub](https://github.com/lxka806)

[Portfolio](https://luka-ivanishvili-portfolio.netlify.app/)
