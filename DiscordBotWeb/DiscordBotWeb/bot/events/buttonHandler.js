const { EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = async (interaction, client) => {
  if (interaction.customId === 'verify_start') {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!config || !config.verificationChannelId) {
      return interaction.reply({ content: '認証システムが設定されていません。', ephemeral: true });
    }

    const verifyUrl = `${process.env.WEB_URL || 'http://localhost:5000'}/verify/${interaction.user.id}/${interaction.guild.id}`;
    
    const embed = new EmbedBuilder()
      .setTitle('🔐 認証手続き')
      .setDescription(`以下のリンクをクリックして認証を完了してください:\n\n[認証ページを開く](${verifyUrl})`)
      .setColor('#5865F2')
      .setFooter({ text: 'このメッセージはあなただけに表示されています' });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (interaction.customId === 'genshin_recruit_start') {
    const modal = new ModalBuilder()
      .setCustomId('genshin_recruit_modal')
      .setTitle('マルチ募集');

    const titleInput = new TextInputBuilder()
      .setCustomId('recruit_title')
      .setLabel('募集タイトル')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('例: 魔人任務 手伝ってください')
      .setRequired(true)
      .setMaxLength(100);

    const descInput = new TextInputBuilder()
      .setCustomId('recruit_description')
      .setLabel('詳細説明')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('募集の詳細を入力してください')
      .setRequired(true)
      .setMaxLength(1000);

    const row1 = new ActionRowBuilder().addComponents(titleInput);
    const row2 = new ActionRowBuilder().addComponents(descInput);

    modal.addComponents(row1, row2);
    await interaction.showModal(modal);
  }

  if (interaction.customId.startsWith('recruit_create_vc_')) {
    const threadId = interaction.customId.split('_').pop();
    const thread = await interaction.channel.threads.fetch(threadId);
    
    if (!thread) {
      return interaction.reply({ content: 'スレッドが見つかりません。', ephemeral: true });
    }

    const firstMessage = await thread.fetchStarterMessage();
    const embed = firstMessage.embeds[0];
    const title = embed.title || 'マルチ募集';

    const voiceChannel = await interaction.guild.channels.create({
      name: `🎮 ${title}`,
      type: 2,
      parent: interaction.channel.parent,
    });

    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (config) {
      config.tempVoiceChannels.push(voiceChannel.id);
      await config.save();
    }

    await thread.send(`✅ ボイスチャンネルを作成しました: ${voiceChannel}`);
    await interaction.reply({ content: 'VCを作成しました！', ephemeral: true });
  }

  if (interaction.customId.startsWith('recruit_close_')) {
    const threadId = interaction.customId.split('_').pop();
    const thread = await interaction.channel.threads.fetch(threadId);
    const firstMessage = await thread.fetchStarterMessage();
    
    if (firstMessage.embeds[0].footer?.text !== interaction.user.id) {
      return interaction.reply({ content: '募集を立てた本人のみ締め切ることができます。', ephemeral: true });
    }

    const originalMessage = await interaction.channel.messages.fetch(thread.id);
    const oldEmbed = originalMessage.embeds[0];
    const newEmbed = EmbedBuilder.from(oldEmbed)
      .setTitle(`[〆] ${oldEmbed.title}`)
      .setColor('#95a5a6');

    await originalMessage.edit({ embeds: [newEmbed] });
    await thread.send('✅ この募集は締め切られました。');

    const buttons = interaction.message.components[0].components.map(btn => 
      ButtonBuilder.from(btn).setDisabled(true)
    );
    const row = new ActionRowBuilder().addComponents(buttons);
    await interaction.message.edit({ components: [row] });

    await interaction.reply({ content: '募集を締め切りました。', ephemeral: true });
  }

  if (interaction.customId === 'vc_create_panel') {
    const modal = new ModalBuilder()
      .setCustomId('vc_create_modal')
      .setTitle('VC作成');

    const nameInput = new TextInputBuilder()
      .setCustomId('vc_name')
      .setLabel('チャンネル名')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('例: 雑談')
      .setRequired(true)
      .setMaxLength(50);

    const row = new ActionRowBuilder().addComponents(nameInput);
    modal.addComponents(row);
    await interaction.showModal(modal);
  }
};
