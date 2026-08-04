# MySQL Notes App

A simple notes application with full CRUD support using Node.js, Express, and MySQL.

## Features
- Create a note
- View all notes
- Update a note
- Delete a note
- Clear all notes
- MySQL-backed persistence

## Tech Stack
- Node.js
- Express
- MySQL 8
- mysql2
- dotenv

## Project Structure
```bash
.
├── public/
│   ├── index.html
│   ├── script.js
│   └── styles.css
├── src/
│   ├── db.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── .env
```

## Prerequisites
- Node.js installed
- MySQL Server installed and running
- MySQL root access or a valid MySQL user

## Setup
1. Open MySQL and create the database:
```sql
CREATE DATABASE notes_app;
```

2. Copy the example environment file:
```bash
copy .env.example .env
```

3. Update the values in `.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=notes_app
PORT=3001
```

4. Install dependencies:
```bash
npm install
```

5. Start the app:
```bash
npm start
```

6. Open the app in your browser:
```text
http://localhost:3001
```

## MySQL Table
The app automatically creates the `notes` table if it does not already exist:

```sql
CREATE TABLE IF NOT EXISTS notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## API Endpoints
### GET /api/notes
Returns all notes.

### POST /api/notes
Creates a new note.

### PUT /api/notes/:id
Updates a note by its ID.

### DELETE /api/notes/:id
Deletes a single note by ID.

### DELETE /api/notes
Clears all notes.

### GET /api/health
Checks if the app is connected to MySQL.

## License
This project is for educational/demo purposes.
