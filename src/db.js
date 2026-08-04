const mysql = require("mysql2/promise");
require("dotenv").config();

let pool = null;

function getPool() {
  if (pool) {
    return pool;
  }

  const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT } = process.env;

  if (!DB_HOST || !DB_USER || !DB_NAME) {
    return null;
  }

  pool = mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT || 3306),
    user: DB_USER,
    password: DB_PASSWORD || "",
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: "Z"
  });

  return pool;
}

async function ensureSchema() {
  const db = getPool();

  if (!db) {
    throw new Error("MySQL configuration is missing. Set DB_HOST, DB_USER, DB_NAME in your .env file.");
  }

  await db.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      details TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

async function getAllNotes() {
  const db = getPool();

  if (!db) {
    throw new Error("MySQL configuration is missing. Set DB_HOST, DB_USER, DB_NAME in your .env file.");
  }

  const [rows] = await db.query(
    "SELECT id, title, details, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at FROM notes ORDER BY created_at DESC"
  );

  return rows;
}

async function createNote({ title, details }) {
  const db = getPool();

  if (!db) {
    throw new Error("MySQL configuration is missing. Set DB_HOST, DB_USER, DB_NAME in your .env file.");
  }

  const trimmedTitle = String(title || "").trim();
  const trimmedDetails = String(details || "").trim();

  if (!trimmedTitle || !trimmedDetails) {
    throw new Error("Title and details are required.");
  }

  const [result] = await db.query(
    "INSERT INTO notes (title, details) VALUES (?, ?)",
    [trimmedTitle, trimmedDetails]
  );

  return {
    id: result.insertId,
    title: trimmedTitle,
    details: trimmedDetails
  };
}

async function updateNoteById(id, { title, details }) {
  const db = getPool();

  if (!db) {
    throw new Error("MySQL configuration is missing. Set DB_HOST, DB_USER, DB_NAME in your .env file.");
  }

  const trimmedTitle = String(title || "").trim();
  const trimmedDetails = String(details || "").trim();

  if (!trimmedTitle || !trimmedDetails) {
    throw new Error("Title and details are required.");
  }

  await db.query(
    "UPDATE notes SET title = ?, details = ? WHERE id = ?",
    [trimmedTitle, trimmedDetails, id]
  );

  return {
    id: Number(id),
    title: trimmedTitle,
    details: trimmedDetails
  };
}

async function deleteNoteById(id) {
  const db = getPool();

  if (!db) {
    throw new Error("MySQL configuration is missing. Set DB_HOST, DB_USER, DB_NAME in your .env file.");
  }

  await db.query("DELETE FROM notes WHERE id = ?", [id]);
}

async function deleteAllNotes() {
  const db = getPool();

  if (!db) {
    throw new Error("MySQL configuration is missing. Set DB_HOST, DB_USER, DB_NAME in your .env file.");
  }

  await db.query("DELETE FROM notes");
}

module.exports = {
  getPool,
  ensureSchema,
  getAllNotes,
  createNote,
  updateNoteById,
  deleteNoteById,
  deleteAllNotes
};
