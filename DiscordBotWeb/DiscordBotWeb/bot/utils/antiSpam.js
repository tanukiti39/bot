async function checkSpam(message, client, config) {
  const userId = message.author.id;
  const now = Date.now();

  if (!client.userMessageTimestamps.has(userId)) {
    client.userMessageTimestamps.set(userId, []);
  }

  const timestamps = client.userMessageTimestamps.get(userId);
  timestamps.push(now);

  const recentTimestamps = timestamps.filter(
    timestamp => now - timestamp < config.antiSpamTimeWindow * 1000
  );
  
  client.userMessageTimestamps.set(userId, recentTimestamps);

  if (recentTimestamps.length > config.antiSpamMessageLimit) {
    await message.delete().catch(() => {});
    await message.channel.send(`⚠️ ${message.author} スパム検知により、メッセージを削除しました。`);
    
    const member = message.member;
    if (member) {
      await member.timeout(5 * 60 * 1000, 'スパム検知').catch(() => {});
    }
    
    client.userMessageTimestamps.set(userId, []);
  }
}

module.exports = { checkSpam };
