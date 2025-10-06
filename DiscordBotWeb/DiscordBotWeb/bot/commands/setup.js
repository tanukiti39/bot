const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Bot設定コマンド')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(subcommand =>
      subcommand
        .setName('logging')
        .setDescription('ログチャンネルを設定')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('ログチャンネル')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('verification')
        .setDescription('認証システムを設定')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('認証チャンネル')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText))
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('認証後に付与する役職')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('set-afk-channel')
        .setDescription('AFKチャンネルを設定')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('AFKチャンネル')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildVoice)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('ai-chat')
        .setDescription('AIチャットチャンネルを設定')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('AIチャットチャンネル')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('genshin-recruit')
        .setDescription('原神マルチ募集チャンネルを設定')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('マルチ募集チャンネル')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('genshin-materials')
        .setDescription('原神育成素材通知チャンネルを設定')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('育成素材通知チャンネル')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('genshin-events')
        .setDescription('原神イベント通知チャンネルを設定')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('イベント通知チャンネル')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildText))),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    let config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    
    if (!config) {
      config = new GuildConfig({ guildId: interaction.guild.id });
    }

    switch (subcommand) {
      case 'logging': {
        const channel = interaction.options.getChannel('channel');
        config.logChannelId = channel.id;
        await config.save();
        await interaction.reply({ content: `✅ ログチャンネルを ${channel} に設定しました。`, ephemeral: true });
        break;
      }

      case 'verification': {
        const channel = interaction.options.getChannel('channel');
        const role = interaction.options.getRole('role');
        config.verificationChannelId = channel.id;
        config.verificationRoleId = role.id;
        await config.save();

        const embed = new EmbedBuilder()
          .setTitle('🔐 認証システム')
          .setDescription('下のボタンをクリックして認証を開始してください。\nWebサイトでreCAPTCHAとVPN判定を行います。')
          .setColor('#000000');

        const button = new ButtonBuilder()
          .setCustomId('verify_start')
          .setLabel('認証する')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('✅');

        const row = new ActionRowBuilder().addComponents(button);
        
        await channel.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: `✅ 認証システムを ${channel} に設定しました。`, ephemeral: true });
        break;
      }

      case 'set-afk-channel': {
        const channel = interaction.options.getChannel('channel');
        config.afkChannelId = channel.id;
        await config.save();
        await interaction.reply({ content: `✅ AFKチャンネルを ${channel} に設定しました。`, ephemeral: true });
        break;
      }

      case 'ai-chat': {
        const channel = interaction.options.getChannel('channel');
        config.aiChatChannelId = channel.id;
        await config.save();
        await interaction.reply({ content: `✅ AIチャットチャンネルを ${channel} に設定しました。`, ephemeral: true });
        break;
      }

      case 'genshin-recruit': {
        const channel = interaction.options.getChannel('channel');
        config.genshinRecruitChannelId = channel.id;
        await config.save();

        const embed = new EmbedBuilder()
          .setTitle('⚔️ 原神マルチ募集')
          .setDescription('下のボタンをクリックして、マルチ募集を開始できます。')
          .setColor('#5865F2');

        const button = new ButtonBuilder()
          .setCustomId('genshin_recruit_start')
          .setLabel('マルチ募集を開始')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('🎮');

        const row = new ActionRowBuilder().addComponents(button);
        
        await channel.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: `✅ 原神マルチ募集を ${channel} に設定しました。`, ephemeral: true });
        break;
      }

      case 'genshin-materials': {
        const channel = interaction.options.getChannel('channel');
        config.genshinMaterialChannelId = channel.id;
        await config.save();
        await interaction.reply({ content: `✅ 原神育成素材通知チャンネルを ${channel} に設定しました。`, ephemeral: true });
        break;
      }

      case 'genshin-events': {
        const channel = interaction.options.getChannel('channel');
        config.genshinEventChannelId = channel.id;
        await config.save();
        await interaction.reply({ content: `✅ 原神イベント通知チャンネルを ${channel} に設定しました。`, ephemeral: true });
        break;
      }
    }
  },
};
