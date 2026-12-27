# Study Planner — REST API

## Overview

Study Planner is a web application for managing academic tasks. The backend uses Node.js, Express 5, ES Modules and MVC architecture.

Task data is stored in an in-memory array. No database is required.

## Requirements

- Node.js (tested with v24.12.0)
- npm

## Installation

```bash
git clone https://github.com/elvigrbchk-commits/Study-Planner-continuation.git
cd Study-Planner-continuation/server
npm ci
```

## Running the Server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Default port: 3000.

Frontend: http://localhost:3000/tasks.html

API: http://localhost:3000/api/tasks

## Project Structure

```text
server/
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   └── server.js
├── package.json
├── package-lock.json
└── README.md

- controllers/ — Handles requests and responses.
- middleware/ — Handles logging, validation and errors.
- models/ — Stores data and implements CRUD operations.
- routes/ — Defines REST API endpoints.
- app.js — Configures the Express application.
- server.js — Starts the HTTP server.
- client/ — Contains the frontend interface.
```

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

The ID is generated automatically by the server.

## REST API Endpoints

| Method | Endpoint | Request Body | Success | Errors |
|---|---|---|---|---|
| GET | /api/tasks | None | 200 | 500 |
| GET | /api/tasks?subject=Math | None | 200 | 500 |
| GET | /api/tasks/:id | None | 200 | 400, 404, 500 |
| POST | /api/tasks | name, subject, date, completed | 201 | 400, 500 |
| PUT | /api/tasks/:id | name, subject, date, completed | 200 | 400, 404, 500 |
| DELETE | /api/tasks/:id | None | 204 | 400, 404, 500 |

## Example Requests and Responses

The following examples use curl in Bash. On Windows, use curl.exe with appropriate shell quoting.

### GET — Retrieve All Tasks

Request:

```bash
curl -i http://localhost:3000/api/tasks
```

Example response: 200 OK

```json
[
  {
    "id": 1,
    "name": "Finish homework",
    "subject": "Math",
    "date": "2026-12-30",
    "completed": false
  }
]
```

### GET — Retrieve Task by ID

```bash
curl -i http://localhost:3000/api/tasks/1
```

Example response: 200 OK

```json
{
  "id": 1,
  "name": "Finish homework",
  "subject": "Math",
  "date": "2026-12-30",
  "completed": false
}
```

### GET — Filter Tasks by Subject

```bash
curl -i "http://localhost:3000/api/tasks?subject=Math"
```

Response: 200 OK with an array of matching tasks.

### POST — Create a Task

```bash
curl -i -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"name":"Learn JavaScript","subject":"Web Technologies","date":"2026-12-31","completed":false}'
```

Example response: 201 Created

```json
{
  "id": 2,
  "name": "Learn JavaScript",
  "subject": "Web Technologies",
  "date": "2026-12-31",
  "completed": false
}
```

### PUT — Update a Task

```bash
curl -i -X PUT http://localhost:3000/api/tasks/2 \
  -H "Content-Type: application/json" \
  -d '{"name":"Learn JavaScript","subject":"Web Technologies","date":"2026-12-31","completed":true}'
```

Example response: 200 OK

```json
{
  "id": 2,
  "name": "Learn JavaScript",
  "subject": "Web Technologies",
  "date": "2026-12-31",
  "completed": true
}
```

### DELETE — Delete a Task

```bash
curl -i -X DELETE http://localhost:3000/api/tasks/2
```

Response: 204 No Content

The response body is empty.

## Validation

- Task IDs must be valid positive integers.
- Name and subject must be nonempty strings.
- Date must use the YYYY-MM-DD format.
- Completed must be a boolean.
- Invalid requests return HTTP 400.
- Requests for nonexistent tasks return HTTP 404.

## Error Handling

| Status | Description |
|---|---|
| 400 | Bad Request |
| 404 | Not Found |
| 500 | Internal Server Error |

Example unknown route request:

```bash
curl -i http://localhost:3000/api/unknown
```

Response: 404 Not Found

```json
{
  "message": "Route not found"
}
```

Example internal server error response:

```json
{
  "message": "Internal server error"
}
```

## Middleware

- JSON parsing middleware.
- Request logger that records method, URL, status code and response time.
- Task input validation middleware.
- Task ID validation middleware.
- JSON 404 handler.
- Centralized error handler.

## Architecture

Client → Middleware → Router → Controller → Model → In-memory Array

The controller returns an HTTP response to the client. The frontend communicates with the REST API using fetch and async/await.

## Data Storage

Task data remains available while the server is running. Restarting the server resets the in-memory data.

## Team

Group: SE-2525

- Aruzhan Marat — Model, CRUD, frontend integration, architecture diagram and README.
- Elvira Grabchuk — Routes, controllers and validation.
- Talshyn Otegen — Express configuration, middleware, error handling and report.
