const { SlashCommandBuilder, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vc')
    .setDescription('ボイスチャンネル関連コマンド')
    .addSubcommand(subcommand =>
      subcommand
        .setName('join')
        .setDescription('VCに参加して読み上げを開始')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('参加するVC')
            .setRequired(true)
            .addChannelTypes(ChannelType.GuildVoice)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('leave')
        .setDescription('VCから退出'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('set-voice')
        .setDescription('読み上げ音声を変更')
        .addStringOption(option =>
          option.setName('voice')
            .setDescription('音声タイプ')
            .setRequired(true)
            .addChoices(
              { name: 'ずんだもん', value: 'zundamon' },
              { name: '東北きりたん', value: 'kiritan' }
            )))
    .addSubcommand(subcommand =>
      subcommand
        .setName('panel')
        .setDescription('VC作成パネルを投稿')),

  async execute(interaction, client) {
    const vcUtils = require('../utils/vcUtils');
    if (vcUtils && vcUtils.handleVCCommand) {
      await vcUtils.handleVCCommand(interaction, client);
    } else {
      await interaction.reply({ content: 'VC機能は現在準備中です。', ephemeral: true });
    }
  },
};
