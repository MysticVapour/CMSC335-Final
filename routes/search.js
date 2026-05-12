const express = require('express');

const router = express.Router();

const OPEN_LIBRARY_SEARCH = 'https://openlibrary.org/search.json';

router.get('/', async (req, res) => {
  const q = (req.query.q || '').toString().trim();
  if (!q) {
    return res.status(400).json({ error: 'Missing query parameter "q"' });
  }

  try {
    const url = `${OPEN_LIBRARY_SEARCH}?q=${encodeURIComponent(q)}&limit=20`;
    const response = await fetch(url);
    if (!response.ok) {
      return res
        .status(502)
        .json({ error: `Open Library API responded with ${response.status}` });
    }

    const data = await response.json();
    const docs = Array.isArray(data.docs) ? data.docs : [];

    const results = docs.map((d) => ({
      title: d.title || 'Untitled',
      author: Array.isArray(d.author_name) && d.author_name.length
        ? d.author_name.join(', ')
        : 'Unknown',
      coverUrl: d.cover_i
        ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
        : '',
      openLibraryId: d.key || '',
      publishYear: d.first_publish_year || null,
    }));

    res.json({ query: q, count: results.length, results });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Failed to fetch from Open Library' });
  }
});

module.exports = router;
