const noteForm = document.getElementById('noteForm');
const notesList = document.getElementById('notesList');
const statusMessage = document.getElementById('statusMessage');
const clearAllBtn = document.getElementById('clearAllBtn');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

async function setStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = 'status-message';
  if (type) {
    statusMessage.classList.add(type);
  }
}

async function fetchNotes() {
  const response = await fetch('/api/notes');
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Unable to load notes.');
  }

  return data;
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
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function loadNotes() {
  try {
    const notes = await fetchNotes();
    renderNotes(notes);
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

noteForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const title = document.getElementById('title').value.trim();
  const details = document.getElementById('details').value.trim();

  if (!title || !details) {
    setStatus('Please fill in both title and details.', 'error');
    return;
  }

  try {
    const editId = noteForm.dataset.editId;
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `/api/notes/${editId}` : '/api/notes';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, details })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to save note.');
    }

    resetForm();
    await loadNotes();
    setStatus(editId ? 'Note updated successfully.' : 'Note saved successfully.', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

clearAllBtn.addEventListener('click', async () => {
  try {
    const response = await fetch('/api/notes', { method: 'DELETE' });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to clear notes.');
    }

    await loadNotes();
    setStatus('All notes were cleared.', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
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

    if (!response.ok) {
      throw new Error(data.message || 'Unable to delete note.');
    }

    await loadNotes();
    if (noteForm.dataset.editId === id) {
      resetForm();
    }
    setStatus('Note deleted.', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

cancelEditBtn.addEventListener('click', () => {
  resetForm();
  setStatus('Edit cancelled.', 'success');
});

resetForm();
loadNotes();
