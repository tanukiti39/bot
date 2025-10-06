const cron = require('node-cron');
const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

function scheduleDailyPost(client) {
  cron.schedule('0 5 * * *', async () => {
    console.log('📅 原神育成素材の自動投稿を実行中...');
    
    const configs = await GuildConfig.find({ genshinMaterialChannelId: { $exists: true, $ne: null } });

    for (const config of configs) {
      try {
        const guild = await client.guilds.fetch(config.guildId);
        const channel = await guild.channels.fetch(config.genshinMaterialChannelId);

        const dayOfWeek = new Date().getDay();
        const materials = getMaterialsForDay(dayOfWeek);

        const embed = new EmbedBuilder()
          .setTitle(`📚 本日の育成素材 (${materials.day})`)
          .setDescription(`**国**: ${materials.region}\n**キャラ**: ${materials.characters}\n**武器**: ${materials.weapons}`)
          .setColor('#5865F2')
          .setTimestamp();

        await channel.send({ embeds: [embed] });
      } catch (error) {
        console.error(`育成素材投稿エラー (${config.guildId}):`, error);
      }
    }
  }, {
    timezone: 'Asia/Tokyo'
  });
}

function getMaterialsForDay(dayOfWeek) {
  const materials = {
    1: { day: '月曜日', region: 'モンド', characters: '自由', weapons: '狼の末路' },
    2: { day: '火曜日', region: '璃月', characters: '繁栄', weapons: '孤雲寒林' },
    3: { day: '水曜日', region: '稲妻', characters: '浮世', weapons: '鳴神御霊' },
    4: { day: '木曜日', region: 'モンド', characters: '抗争', weapons: '獅牙戦士' },
    5: { day: '金曜日', region: '璃月', characters: '勤労', weapons: '漆黒の隕鉄' },
    6: { day: '土曜日', region: '稲妻', characters: '風雅', weapons: '今昔劇画' },
    0: { day: '日曜日', region: '全地域', characters: '全素材', weapons: '全素材' },
  };

  return materials[dayOfWeek] || materials[0];
}

module.exports = { scheduleDailyPost };
