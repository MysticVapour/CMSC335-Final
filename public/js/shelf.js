const shelfEl = document.getElementById('shelf');
const statusEl = document.getElementById('status');
const statusFilter = document.getElementById('statusFilter');

let allBooks = [];

function setStatus(msg) {
  statusEl.textContent = msg || '';
}

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function render() {
  const filter = statusFilter.value;
  const books = filter ? allBooks.filter((b) => b.status === filter) : allBooks;

  shelfEl.innerHTML = '';
  if (!books.length) {
    setStatus(
      allBooks.length
        ? 'No books match this filter.'
        : 'Your shelf is empty. Search for a book and save it!'
    );
    return;
  }
  setStatus(`${books.length} book${books.length === 1 ? '' : 's'} on your shelf.`);

  for (const book of books) {
    const card = document.createElement('article');
    card.className = 'card';
    const cover = book.coverUrl
      ? `<img class="cover" src="${escapeHtml(book.coverUrl)}" alt="Cover of ${escapeHtml(book.title)}" loading="lazy" />`
      : `<div class="cover cover-placeholder">No Cover</div>`;
    card.innerHTML = `
      ${cover}
      <div class="card-body">
        <h3 class="card-title">${escapeHtml(book.title)}</h3>
        <p class="card-author">${escapeHtml(book.author)}</p>
        <p class="card-year muted">${book.publishYear ? escapeHtml(book.publishYear) : ''}</p>
        <form class="edit-form" data-id="${book._id}">
          <label>
            Status
            <select name="status">
              <option value="Want to Read"${book.status === 'Want to Read' ? ' selected' : ''}>Want to Read</option>
              <option value="Reading"${book.status === 'Reading' ? ' selected' : ''}>Reading</option>
              <option value="Finished"${book.status === 'Finished' ? ' selected' : ''}>Finished</option>
            </select>
          </label>
          <label>
            Rating
            <input type="number" name="rating" min="1" max="5" value="${book.rating ?? ''}" />
          </label>
          <label>
            Notes
            <textarea name="notes" rows="2">${escapeHtml(book.notes || '')}</textarea>
          </label>
          <div class="card-actions">
            <button type="submit" class="btn btn-primary">Update</button>
            <button type="button" class="btn btn-danger delete-btn">Delete</button>
          </div>
        </form>
      </div>
    `;
    const form = card.querySelector('.edit-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      updateBook(book._id, form);
    });
    card.querySelector('.delete-btn').addEventListener('click', () => deleteBook(book._id));
    shelfEl.appendChild(card);
  }
}

async function load() {
  setStatus('Loading shelf...');
  try {
    const res = await fetch('/api/shelf');
    if (!res.ok) {
      setStatus('Failed to load shelf.');
      return;
    }
    allBooks = await res.json();
    render();
  } catch (err) {
    console.error(err);
    setStatus('Network error.');
  }
}

async function updateBook(id, form) {
  const formData = new FormData(form);
  const payload = {
    status: formData.get('status'),
    rating: formData.get('rating') || undefined,
    notes: formData.get('notes') || '',
  };
  try {
    const res = await fetch(`/api/shelf/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Failed to update');
      return;
    }
    const updated = await res.json();
    allBooks = allBooks.map((b) => (b._id === id ? updated : b));
    render();
  } catch (err) {
    console.error(err);
    alert('Network error while updating.');
  }
}

async function deleteBook(id) {
  if (!confirm('Remove this book from your shelf?')) return;
  try {
    const res = await fetch(`/api/shelf/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Failed to delete');
      return;
    }
    allBooks = allBooks.filter((b) => b._id !== id);
    render();
  } catch (err) {
    console.error(err);
    alert('Network error while deleting.');
  }
}

statusFilter.addEventListener('change', render);
load();
