const mongoose = require('mongoose');

const guildConfigSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  
  logChannelId: String,
  verificationChannelId: String,
  verificationRoleId: String,
  afkChannelId: String,
  
  genshinRecruitChannelId: String,
  genshinMaterialChannelId: String,
  genshinEventChannelId: String,
  notifiedEventIds: [String],
  
  aiChatChannelId: String,
  
  reactionRoles: [{
    messageId: String,
    emoji: String,
    roleId: String
  }],
  
  tempVoiceChannels: [String],
  
  antiRaidEnabled: { type: Boolean, default: true },
  antiRaidThreshold: { type: Number, default: 5 },
  antiRaidTimeWindow: { type: Number, default: 60 },
  
  antiSpamEnabled: { type: Boolean, default: true },
  antiSpamMessageLimit: { type: Number, default: 5 },
  antiSpamTimeWindow: { type: Number, default: 10 },
  
  maliciousLinkCheckEnabled: { type: Boolean, default: true },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

guildConfigSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('GuildConfig', guildConfigSchema);
