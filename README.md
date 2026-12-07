# COMP3123 Assignment 2 - Employee Management System

## Student Information

- Name: Carlos Emiliano Barron Sosa
- Student ID: 101533358
- Course: COMP3123 - Full Stack Development
- Assignment: 2

## Project Description

A full-stack Employee Management System developed using
ReactJS, Node.js, Express, and MongoDB.

The application allows authenticated users to manage
employee records, search employees by department or
position, and upload employee profile pictures using
Cloudinary.

## Live Deployment

Frontend:
https://comp3123-assignment2-frontend.vercel.app

Backend:
https://comp3123-assignment2-backend.vercel.app

Backend Health Check:
https://comp3123-assignment2-backend.vercel.app/health

GitHub Repository:
https://github.com/Emiliop29/101533358_comp3123_assignment2_reactjs

## Features

- User registration
- User login and logout
- JWT authentication
- Protected routes
- Employee list
- Add new employees
- View employee details
- Update employee information
- Delete employees
- Search employees by department
- Search employees by position
- Employee profile picture upload
- Cloudinary image storage
- User-specific employee records
- Form validation
- Responsive user interface
- MongoDB Atlas database
- Vercel deployment

## Technologies Used

### Frontend

- ReactJS
- Vite
- React Router DOM
- Axios
- Bootstrap
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Multer
- Cloudinary
- Helmet
- CORS

### Deployment

- Vercel
- MongoDB Atlas
- Cloudinary
- GitHub

## Project Structure

```text
101533358_comp3123_assignment2_reactjs/
├── backend/
├── frontend/
├── evidence/
├── postman/
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/user/signup | Register a user |
| POST | /api/v1/user/login | Authenticate a user |
| GET | /api/v1/emp/employees | Get employees |
| POST | /api/v1/emp/employees | Create an employee |
| GET | /api/v1/emp/employees/:eid | Get employee details |
| PUT | /api/v1/emp/employees/:eid | Update an employee |
| DELETE | /api/v1/emp/employees?eid=ID | Delete an employee |
| GET | /api/v1/emp/employees/search | Search employees |
| GET | /health | API health check |

Employee endpoints require a valid JWT bearer token.

## Local Installation

### Clone the repository

```bash
git clone https://github.com/Emiliop29/101533358_comp3123_assignment2_reactjs.git
cd 101533358_comp3123_assignment2_reactjs
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend:

```bash
npm start
```

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Security

- JWT-based authentication
- Password hashing
- Protected employee API endpoints
- User-specific employee records
- Environment variables for sensitive credentials
- API rate limiting
- Helmet security middleware
- Image file type and size validation

## Testing

The application was tested using Postman and browser-based
functional testing.

Testing includes authentication, employee CRUD operations,
employee search, user isolation, protected routes,
profile picture uploads, and production deployment.

## Author

Carlos Emiliano Barron Sosa

George Brown College

COMP3123 - Full Stack Development