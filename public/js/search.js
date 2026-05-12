const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('status');
const modal = document.getElementById('saveModal');
const modalClose = document.getElementById('modalClose');
const modalBookInfo = document.getElementById('modalBookInfo');
const saveForm = document.getElementById('saveForm');

let pendingBook = null;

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

function renderResults(results) {
  resultsEl.innerHTML = '';
  if (!results.length) {
    setStatus('No results found. Try another search.');
    return;
  }
  setStatus(`Found ${results.length} result${results.length === 1 ? '' : 's'}.`);

  for (const book of results) {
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
        <button class="btn btn-secondary save-btn">Save to Shelf</button>
      </div>
    `;
    card.querySelector('.save-btn').addEventListener('click', () => openModal(book));
    resultsEl.appendChild(card);
  }
}

async function search(query) {
  setStatus('Searching...');
  resultsEl.innerHTML = '';
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setStatus(err.error || `Search failed (${res.status})`);
      return;
    }
    const data = await res.json();
    renderResults(data.results || []);
  } catch (err) {
    console.error(err);
    setStatus('Network error. Try again.');
  }
}

function openModal(book) {
  pendingBook = book;
  modalBookInfo.innerHTML = `
    <strong>${escapeHtml(book.title)}</strong>
    <span class="muted"> by ${escapeHtml(book.author)}</span>
  `;
  saveForm.reset();
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  pendingBook = null;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = searchInput.value.trim();
  if (q) search(q);
});

saveForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!pendingBook) return;
  const formData = new FormData(saveForm);
  const payload = {
    title: pendingBook.title,
    author: pendingBook.author,
    coverUrl: pendingBook.coverUrl,
    openLibraryId: pendingBook.openLibraryId,
    publishYear: pendingBook.publishYear,
    status: formData.get('status'),
    rating: formData.get('rating') || undefined,
    notes: formData.get('notes') || '',
  };
  try {
    const res = await fetch('/api/shelf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Failed to save');
      return;
    }
    closeModal();
    setStatus('Saved to your shelf! Visit "My Shelf" to view it.');
  } catch (err) {
    console.error(err);
    alert('Network error while saving.');
  }
});
