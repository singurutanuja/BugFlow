# BugFlow – Issue Tracking System

## About the Project

BugFlow is a web-based issue tracking system developed using the MERN stack.

The purpose of this project is to help teams manage their projects and handle bugs in an organised way. Admins can create projects, report issues, assign them to developers, and track their progress. Developers can view their assigned issues and update their status as they work on them.

The application has two roles: Admin and Developer. Each role has its own dashboard and permissions.

## Features

### Admin

- Login to the application.
- Add and manage developers.
- Create and manage projects.
- Report new bugs and issues.
- Assign issues to developers.
- Set issue priorities.
- View and manage all reported issues.
- Track issue status and project progress.
- View dashboard statistics.
- Check developer performance and statistics.

### Developer

- Login using developer credentials.
- View assigned issues.
- Check issue descriptions and details.
- Update issue status.
- Change issue priority.
- Add comments to issues.
- View issue activity and updates.
- Receive notifications.

## Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Tools
- Visual Studio Code
- Postman
- Swagger UI
- Git
- GitHub

## Project Structure

```text
BugFlow/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   └── developer/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these steps to run BugFlow on your local machine.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/singurutanuja/BugFlow.git
```

Move into the project directory:

```bash
cd BugFlow
```

### 2. Backend Setup

Open a terminal and move into the backend folder:

```bash
cd backend
```

Install the required packages:

```bash
npm install
```

Create a `.env` file inside the backend folder and add the following configuration:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Replace the MongoDB connection string and JWT secret with your own values.

Start the backend server:

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:5001
```

### 3. Frontend Setup

Open another terminal and move into the frontend folder:

```bash
cd frontend
```

Install the required packages:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Vite will provide a local URL in the terminal. Open that URL in your browser to access the application.

## Authentication and Role Management

BugFlow uses JWT-based authentication to manage user sessions.

- Users need to log in to access the application.
- Passwords are hashed using bcryptjs.
- Admin and Developer accounts have different permissions.
- Protected routes restrict access based on the user's role.

## API Documentation

Swagger UI is used to view and test the backend API endpoints.

After starting the backend server, open the following URL:

```text
http://localhost:5001/api-docs
```

The available API endpoints can be viewed and tested through the Swagger interface.

## Future Improvements

Some features that can be added to BugFlow in future updates:

- Email notifications.
- File attachments for issues.
- More advanced search and filtering.
- Detailed project reports.
- Additional role-based permissions.

## Author

**Tanuja**

Project: BugFlow – Issue Tracking System

GitHub: https://github.com/singurutanuja/BugFlow

## Conclusion

BugFlow was developed to make project and issue management easier. It brings bug reporting, developer assignment, issue updates, and project tracking together in one application.

