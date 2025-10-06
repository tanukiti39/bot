const cron = require('node-cron');
const axios = require('axios');
const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

function scheduleEventCheck(client) {
  cron.schedule('*/15 * * * *', async () => {
    console.log('🎉 原神イベントチェック中...');
    
    const configs = await GuildConfig.find({ genshinEventChannelId: { $exists: true, $ne: null } });

    for (const config of configs) {
      try {
        const events = await fetchHoYoLABEvents();

        for (const event of events) {
          if (!config.notifiedEventIds.includes(event.id)) {
            const guild = await client.guilds.fetch(config.guildId);
            const channel = await guild.channels.fetch(config.genshinEventChannelId);

            const embed = new EmbedBuilder()
              .setTitle(`🎊 新イベント: ${event.title}`)
              .setDescription(event.description)
              .setColor('#5865F2')
              .setTimestamp();

            if (event.image) {
              embed.setImage(event.image);
            }

            await channel.send({ embeds: [embed] });

            config.notifiedEventIds.push(event.id);
            await config.save();
          }
        }
      } catch (error) {
        console.error(`イベント通知エラー (${config.guildId}):`, error);
      }
    }
  });
}

async function fetchHoYoLABEvents() {
  try {
    return [];
  } catch (error) {
    console.error('HoYoLABイベント取得エラー:', error);
    return [];
  }
}

module.exports = { scheduleEventCheck };
