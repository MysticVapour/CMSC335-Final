const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');

const router = express.Router();

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function pickBookFields(body) {
  const fields = {};
  if (body.title !== undefined) fields.title = body.title;
  if (body.author !== undefined) fields.author = body.author;
  if (body.coverUrl !== undefined) fields.coverUrl = body.coverUrl;
  if (body.openLibraryId !== undefined) fields.openLibraryId = body.openLibraryId;
  if (body.publishYear !== undefined && body.publishYear !== '') {
    const yr = Number(body.publishYear);
    if (!Number.isNaN(yr)) fields.publishYear = yr;
  }
  if (body.status !== undefined) fields.status = body.status;
  if (body.rating !== undefined && body.rating !== '') {
    const r = Number(body.rating);
    if (!Number.isNaN(r)) fields.rating = r;
  }
  if (body.notes !== undefined) fields.notes = body.notes;
  return fields;
}

router.get('/', async (_req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load shelf' });
  }
});

router.post('/', async (req, res) => {
  try {
    const fields = pickBookFields(req.body);
    if (!fields.title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    const book = await Book.create(fields);
    res.status(201).json(book);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'Failed to save book' });
  }
});

router.get('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load book' });
  }
});

router.put('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  try {
    const fields = pickBookFields(req.body);
    const book = await Book.findByIdAndUpdate(req.params.id, fields, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ error: 'Not found' });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || 'Failed to update book' });
  }
});

router.delete('/:id', async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete book' });
  }
});

module.exports = router;
