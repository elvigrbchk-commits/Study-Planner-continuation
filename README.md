# Study Planner

## Project Description

Study Planner is a web-based application designed to help students organize their academic workload, manage tasks and subjects, track deadlines, and monitor their study progress.

This project is a continuation of the original Study Planner application. The updated version introduces a backend built with Node.js and Express.js, REST API integration, server-side task management, validation, and error handling.

## Team Members

Group: SE-2525

| Name | Responsibilities |
|---|---|
| Aruzhan Marat | Model, CRUD functions, subject filtering, frontend Fetch API integration, architecture diagram |
| Elvira Grabchuk | Routes, controllers, validation |
| Talshyn Otegen | Express setup, middleware, error handling, report preparation |

## Application Pages

- Dashboard
- Subjects
- Tasks
- Calendar
- Progress
- About Us
- Contact Us

## Project Features

### Task Management

- Create, view, update, and delete academic tasks.
- Assign subjects and deadlines.
- Mark tasks as completed.
- Search for tasks by ID.
- Filter tasks by subject and completion status.
- Confirm task deletion.
- Display success and error messages.

### REST API Integration

- Communication between the frontend and backend using Fetch API.
- Asynchronous requests using async/await.
- JSON request and response processing.
- Server-side CRUD operations.
- Input validation and HTTP error handling.

### Existing Frontend Features

- Dashboard and progress statistics.
- Subject management.
- Calendar and schedule planning.
- Study goals and daily focus.
- Book search using the Open Library API.
- Responsive user interface.

## Technologies Used

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API
- DOM Manipulation
- JSON
- Async/await
- Local Storage for selected frontend features

### Backend

- Node.js
- Express.js
- ES Modules
- REST API
- MVC Architecture
- In-memory data storage
- Middleware

### Development Tools

- Visual Studio Code
- Git
- GitHub

## Project Structure

```text
Study-Planner-continuation/
├── client/
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   │   └── taskModel.js
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md
```

## Application Architecture

The application follows the MVC architecture.

- **Model:** manages the in-memory task array and CRUD functions.
- **View:** displays application data using HTML, CSS, and JavaScript.
- **Controller:** processes requests and returns HTTP responses.
- **Router:** connects REST API endpoints to controller functions.
- **Middleware:** handles request processing, validation, logging, and errors.

Request flow:

```text
Client → Express Middleware → Router → Controller → Model
Client ← HTTP Response ← Controller ← Model
```

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Retrieve all tasks |
| GET | /api/tasks/:id | Retrieve a task by ID |
| GET | /api/tasks?subject=Math | Filter tasks by subject |
| POST | /api/tasks | Create a new task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

## Task Data Structure

```json
{
  "id": 1,
  "name": "Finish homework",
  "subject": "Math",
  "date": "2026-12-30",
  "completed": false
}
```

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 404 | Not Found |
| 500 | Internal Server Error |

## Data Storage

Task data is stored in an in-memory array on the server.

Tasks remain available when the browser page is refreshed while the server is running. Restarting the server resets the task data.

No external database is required.

## External API — Open Library

Endpoint:

https://openlibrary.org/search.json

The Open Library API allows students to search for books by topic. Search results are retrieved asynchronously and displayed dynamically in the interface.

No API key is required.

## How to Run

### 1. Clone the repository

```bash
git clone https://github.com/elvigrbchk-commits/Study-Planner-continuation.git
```

### 2. Navigate to the server directory

```bash
cd Study-Planner-continuation/server
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Alternatively, start the server without watch mode:

```bash
npm start
```

### 5. Open the application

Frontend:

http://localhost:3000/tasks.html

REST API:

http://localhost:3000/api/tasks

The frontend is served directly by Express. Live Server is not required.

## Testing

The application can be tested through the frontend or by sending HTTP requests to the REST API.

Main test cases:

- Retrieve existing tasks.
- Create a new task.
- Retrieve a task by ID.
- Update task information.
- Mark a task as completed.
- Filter tasks by subject.
- Delete a task.
- Submit invalid input.
- Request a nonexistent task.

## GitHub Repository

https://github.com/elvigrbchk-commits/Study-Planner-continuation

## Purpose

The purpose of Study Planner is to help students manage their academic responsibilities while demonstrating practical implementation of REST APIs, MVC architecture, server-side CRUD operations, middleware, and frontend-backend communication.
