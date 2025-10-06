const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  name: { type: String, required: true },
  creatorId: String,
  songs: [{
    title: String,
    url: String,
    duration: Number,
    addedBy: String,
    addedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

playlistSchema.index({ guildId: 1, name: 1 }, { unique: true });

playlistSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Playlist', playlistSchema);
