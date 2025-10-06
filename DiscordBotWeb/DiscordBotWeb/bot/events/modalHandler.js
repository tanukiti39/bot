const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = async (interaction, client) => {
  if (interaction.customId === 'genshin_recruit_modal') {
    const title = interaction.fields.getTextInputValue('recruit_title');
    const description = interaction.fields.getTextInputValue('recruit_description');

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(description)
      .setColor('#5865F2')
      .setAuthor({ 
        name: interaction.user.tag, 
        iconURL: interaction.user.displayAvatarURL() 
      })
      .setFooter({ text: interaction.user.id })
      .setTimestamp();

    const message = await interaction.channel.send({ embeds: [embed] });

    const thread = await message.startThread({
      name: title.substring(0, 100),
      autoArchiveDuration: 60,
    });

    const createVCButton = new ButtonBuilder()
      .setCustomId(`recruit_create_vc_${thread.id}`)
      .setLabel('VCを作成')
      .setStyle(ButtonStyle.Success)
      .setEmoji('🎤');

    const closeButton = new ButtonBuilder()
      .setCustomId(`recruit_close_${thread.id}`)
      .setLabel('〆')
      .setStyle(ButtonStyle.Danger)
      .setEmoji('🔒');

    const row = new ActionRowBuilder().addComponents(createVCButton, closeButton);

    await thread.send({ 
      content: `${interaction.user} さんの募集スレッドです！`, 
      components: [row] 
    });

    await interaction.reply({ 
      content: `✅ マルチ募集を投稿しました！ ${thread}`, 
      ephemeral: true 
    });
  }

  if (interaction.customId === 'vc_create_modal') {
    const name = interaction.fields.getTextInputValue('vc_name');

    const voiceChannel = await interaction.guild.channels.create({
      name: `🔊 ${name}`,
      type: 2,
      parent: interaction.channel.parent,
    });

    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (config) {
      config.tempVoiceChannels.push(voiceChannel.id);
      await config.save();
    }

    await interaction.reply({ 
      content: `✅ ボイスチャンネル ${voiceChannel} を作成しました！`, 
      ephemeral: true 
    });
  }
};
