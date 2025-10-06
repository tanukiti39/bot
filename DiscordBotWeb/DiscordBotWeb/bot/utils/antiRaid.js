const joinTimestamps = new Map();

async function checkRaid(member, client, config) {
  const guildId = member.guild.id;
  const now = Date.now();

  if (!joinTimestamps.has(guildId)) {
    joinTimestamps.set(guildId, []);
  }

  const timestamps = joinTimestamps.get(guildId);
  timestamps.push(now);

  const recentJoins = timestamps.filter(
    timestamp => now - timestamp < config.antiRaidTimeWindow * 1000
  );

  joinTimestamps.set(guildId, recentJoins);

  if (recentJoins.length > config.antiRaidThreshold) {
    const logChannel = await member.guild.channels.fetch(config.logChannelId).catch(() => null);
    if (logChannel) {
      await logChannel.send(`⚠️ @everyone レイド警告: ${config.antiRaidTimeWindow}秒間に${recentJoins.length}人が参加しました！`);
    }

    const accountAge = Date.now() - member.user.createdTimestamp;
    const days = Math.floor(accountAge / (1000 * 60 * 60 * 24));

    if (days < 7) {
      await member.ban({ reason: 'レイド検知 - 新規アカウント' }).catch(() => {});
    }
  }
}

module.exports = { checkRaid };
