const GuildConfig = require('../../models/GuildConfig');

async function handleVoiceStateUpdate(oldState, newState, client) {
  const config = await GuildConfig.findOne({ guildId: newState.guild.id });
  if (!config) return;

  if (config.tempVoiceChannels.includes(oldState.channelId)) {
    const channel = oldState.channel;
    if (channel && channel.members.size === 0) {
      await channel.delete();
      config.tempVoiceChannels = config.tempVoiceChannels.filter(id => id !== oldState.channelId);
      await config.save();
      console.log(`🗑️ 一時VC削除: ${oldState.channelId}`);
    }
  }

  if (config.tempVoiceChannels.includes(newState.channelId)) {
    const channel = newState.channel;
    if (channel && channel.members.size === 1) {
      const memberId = channel.members.first().id;
      
      if (!client.afkTimers.has(memberId)) {
        const timer = setTimeout(async () => {
          const member = await newState.guild.members.fetch(memberId).catch(() => null);
          if (member && member.voice.channelId === newState.channelId) {
            if (config.afkChannelId) {
              const afkChannel = await newState.guild.channels.fetch(config.afkChannelId).catch(() => null);
              if (afkChannel) {
                await member.voice.setChannel(afkChannel);
                setTimeout(async () => {
                  await member.voice.disconnect();
                }, 1000);
              }
            }
          }
          client.afkTimers.delete(memberId);
        }, 3 * 60 * 60 * 1000);

        client.afkTimers.set(memberId, timer);
      }
    } else if (channel && channel.members.size > 1) {
      channel.members.forEach(member => {
        if (client.afkTimers.has(member.id)) {
          clearTimeout(client.afkTimers.get(member.id));
          client.afkTimers.delete(member.id);
        }
      });
    }
  }
}

module.exports = { handleVoiceStateUpdate };
