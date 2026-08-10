const noteForm = document.getElementById('noteForm');
const notesList = document.getElementById('notesList');
const statusMessage = document.getElementById('statusMessage');
const clearAllBtn = document.getElementById('clearAllBtn');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const STORAGE_KEY = 'github-notes-local-data';

function getLocalNotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function setLocalNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function makeTimestamp() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

async function setStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = 'status-message';
  if (type) {
    statusMessage.classList.add(type);
  }
}

async function fetchNotes() {
  try {
    const response = await fetch('/api/notes');
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load notes.');
    }

    setLocalNotes(Array.isArray(data) ? data : []);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    const localNotes = getLocalNotes();
    return localNotes.length ? localNotes : [{
      id: 1,
      title: 'GitHub Pages demo note',
      details: 'Your notes are now stored in the browser on this device.',
      created_at: makeTimestamp()
    }];
  }
}

function renderNotes(notes) {
  notesList.innerHTML = '';

  if (!notes.length) {
    notesList.innerHTML = '<li class="empty-state">No notes yet. Create your first one.</li>';
    return;
  }

  notes.forEach((note) => {
    const item = document.createElement('li');
    item.className = 'note-item';

    item.innerHTML = `
      <div class="note-title">${escapeHtml(note.title)}</div>
      <div class="note-body">${escapeHtml(note.details)}</div>
      <div class="note-meta">Created: ${note.created_at || 'just now'}</div>
      <div>
        <button class="edit-btn" type="button" data-action="edit" data-id="${note.id}">Edit</button>
        <button class="delete-btn" type="button" data-action="delete" data-id="${note.id}">Delete</button>
      </div>
    `;

    notesList.appendChild(item);
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function loadNotes() {
  try {
    const notes = await fetchNotes();
    renderNotes(notes);
    const isLocalMode = notes.some((note) => note.title === 'GitHub Pages demo note');
    if (isLocalMode) {
      setStatus('Browser storage is active. Your notes are saved on this device.', 'success');
    }
  } catch (error) {
    renderNotes([]);
    setStatus(error.message, 'error');
  }
}

function resetForm() {
  noteForm.reset();
  noteForm.dataset.editId = '';
  submitBtn.textContent = 'Save Note';
  cancelEditBtn.classList.add('hidden');
}

function saveNoteLocally(note) {
  const notes = getLocalNotes();
  const nextNotes = [note, ...notes.filter((item) => item.id !== note.id)];
  setLocalNotes(nextNotes);
  return nextNotes;
}

function updateNoteLocally(id, title, details) {
  const notes = getLocalNotes();
  const nextNotes = notes.map((note) => {
    if (Number(note.id) === Number(id)) {
      return { ...note, title, details, created_at: note.created_at || makeTimestamp() };
    }
    return note;
  });
  setLocalNotes(nextNotes);
  return nextNotes;
}

function deleteNoteLocally(id) {
  const notes = getLocalNotes().filter((note) => Number(note.id) !== Number(id));
  setLocalNotes(notes);
  return notes;
}

noteForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const title = document.getElementById('title').value.trim();
  const details = document.getElementById('details').value.trim();

  if (!title || !details) {
    setStatus('Please fill in both title and details.', 'error');
    return;
  }

  const editId = noteForm.dataset.editId;

  try {
    const response = await fetch(editId ? `/api/notes/${editId}` : '/api/notes', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, details })
    });

    const data = await response.json();

    if (response.ok) {
      resetForm();
      await loadNotes();
      setStatus(editId ? 'Note updated successfully.' : 'Note saved successfully.', 'success');
      return;
    }

    throw new Error(data.message || 'Unable to save note.');
  } catch (error) {
    const saved = editId
      ? updateNoteLocally(editId, title, details)
      : saveNoteLocally({
          id: Date.now(),
          title,
          details,
          created_at: makeTimestamp()
        });

    resetForm();
    renderNotes(saved);
    setStatus(editId ? 'Updated locally in browser storage.' : 'Saved locally in browser storage.', 'success');
  }
});

clearAllBtn.addEventListener('click', async () => {
  try {
    const response = await fetch('/api/notes', { method: 'DELETE' });
    const data = await response.json();

    if (response.ok) {
      await loadNotes();
      setStatus('All notes were cleared.', 'success');
      return;
    }

    throw new Error(data.message || 'Unable to clear notes.');
  } catch (error) {
    setLocalNotes([]);
    renderNotes([]);
    setStatus('All local notes were cleared.', 'success');
  }
});

notesList.addEventListener('click', async (event) => {
  const targetButton = event.target.closest('button');
  if (!targetButton) {
    return;
  }

  const id = targetButton.getAttribute('data-id');
  const action = targetButton.getAttribute('data-action');

  if (action === 'edit') {
    const noteItem = targetButton.closest('.note-item');
    const title = noteItem.querySelector('.note-title')?.textContent || '';
    const details = noteItem.querySelector('.note-body')?.textContent || '';

    document.getElementById('title').value = title;
    document.getElementById('details').value = details;
    noteForm.dataset.editId = id;
    submitBtn.textContent = 'Update Note';
    cancelEditBtn.classList.remove('hidden');
    setStatus('Editing note...', 'success');
    return;
  }

  if (action !== 'delete') {
    return;
  }

  try {
    const response = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    const data = await response.json();

    if (response.ok) {
      await loadNotes();
      if (noteForm.dataset.editId === id) {
        resetForm();
      }
      setStatus('Note deleted.', 'success');
      return;
    }

    throw new Error(data.message || 'Unable to delete note.');
  } catch (error) {
    const nextNotes = deleteNoteLocally(id);
    renderNotes(nextNotes);
    if (noteForm.dataset.editId === id) {
      resetForm();
    }
    setStatus('Note deleted from local storage.', 'success');
  }
});

cancelEditBtn.addEventListener('click', () => {
  resetForm();
  setStatus('Edit cancelled.', 'success');
});

resetForm();
loadNotes();
