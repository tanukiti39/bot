const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('music')
    .setDescription('音楽再生コマンド')
    .addSubcommand(subcommand =>
      subcommand
        .setName('play')
        .setDescription('曲を再生')
        .addStringOption(option =>
          option.setName('query')
            .setDescription('曲名またはURL')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('skip')
        .setDescription('次の曲へスキップ'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('stop')
        .setDescription('再生を停止'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('queue')
        .setDescription('再生キューを表示'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('volume')
        .setDescription('音量を調整')
        .addIntegerOption(option =>
          option.setName('level')
            .setDescription('音量レベル (0-100)')
            .setRequired(true)
            .setMinValue(0)
            .setMaxValue(100)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('loop')
        .setDescription('ループ設定を切り替え'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('shuffle')
        .setDescription('シャッフル設定を切り替え')),

  async execute(interaction, client) {
    const musicPlayer = require('../utils/musicPlayer');
    if (musicPlayer && musicPlayer.handleMusicCommand) {
      await musicPlayer.handleMusicCommand(interaction, client);
    } else {
      await interaction.reply({ content: '音楽機能は現在準備中です。', ephemeral: true });
    }
  },
};
