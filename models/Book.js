const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, trim: true, default: 'Unknown' },
  coverUrl: { type: String, default: '' },
  openLibraryId: { type: String, index: true, default: '' },
  publishYear: { type: Number },
  status: {
    type: String,
    enum: ['Want to Read', 'Reading', 'Finished'],
    default: 'Want to Read',
  },
  rating: { type: Number, min: 1, max: 5 },
  notes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Book', BookSchema);
