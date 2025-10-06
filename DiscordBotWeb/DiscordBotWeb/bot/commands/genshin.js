const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('genshin')
    .setDescription('原神関連コマンド')
    .addSubcommand(subcommand =>
      subcommand
        .setName('buildcard')
        .setDescription('ビルドカードを生成')
        .addStringOption(option =>
          option.setName('uid')
            .setDescription('原神UID')
            .setRequired(true))),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'buildcard') {
      const uid = interaction.options.getString('uid');
      await interaction.deferReply();

      const buildCard = require('../utils/buildCard');
      if (buildCard && buildCard.generateBuildCard) {
        await buildCard.generateBuildCard(interaction, uid);
      } else {
        await interaction.editReply('ビルドカード生成機能は現在準備中です。');
      }
    }
  },
};
