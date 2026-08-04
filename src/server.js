const express = require("express");
const path = require("path");
require("dotenv").config();

const {
  ensureSchema,
  getAllNotes,
  createNote,
  updateNoteById,
  deleteNoteById,
  deleteAllNotes
} = require("./db");

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.get("/api/health", async (req, res) => {
  try {
    await ensureSchema();
    res.json({ ok: true, database: "mysql" });
  } catch (error) {
    res.status(503).json({
      ok: false,
      database: "mysql",
      message: error.message
    });
  }
});

app.get("/api/notes", async (req, res) => {
  try {
    await ensureSchema();
    const notes = await getAllNotes();
    res.json(notes);
  } catch (error) {
    res.status(503).json({
      message: error.message
    });
  }
});

app.post("/api/notes", async (req, res) => {
  try {
    await ensureSchema();
    const note = await createNote(req.body || {});
    res.status(201).json(note);
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

app.put("/api/notes/:id", async (req, res) => {
  try {
    await ensureSchema();
    const note = await updateNoteById(req.params.id, req.body || {});
    res.json(note);
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

app.delete("/api/notes/:id", async (req, res) => {
  try {
    await ensureSchema();
    await deleteNoteById(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

app.delete("/api/notes", async (req, res) => {
  try {
    await ensureSchema();
    await deleteAllNotes();
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.listen(PORT, () => {
  console.log(`Notes app running on http://localhost:${PORT}`);
  console.log("MySQL connection will be used when DB_HOST, DB_USER, and DB_NAME are configured in .env");
});
