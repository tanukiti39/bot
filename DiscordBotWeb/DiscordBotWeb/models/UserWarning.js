const mongoose = require('mongoose');

const userWarningSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  warnings: [{
    moderatorId: String,
    reason: String,
    timestamp: { type: Date, default: Date.now }
  }],
  bans: [{
    moderatorId: String,
    reason: String,
    timestamp: { type: Date, default: Date.now }
  }],
  kicks: [{
    moderatorId: String,
    reason: String,
    timestamp: { type: Date, default: Date.now }
  }]
});

userWarningSchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('UserWarning', userWarningSchema);
