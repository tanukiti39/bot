const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('utility')
    .setDescription('ユーティリティコマンド')
    .addSubcommand(subcommand =>
      subcommand
        .setName('reaction-role')
        .setDescription('リアクションロールを設定')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('メッセージID')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('emoji')
            .setDescription('絵文字')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('付与する役職')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('warn')
        .setDescription('ユーザーに警告を発行')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('対象ユーザー')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('理由')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('kick')
        .setDescription('ユーザーをキック')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('対象ユーザー')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('理由')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('ban')
        .setDescription('ユーザーをBAN')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('対象ユーザー')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('理由')
            .setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const utilityHandler = require('../utils/utilityHandler');
    if (utilityHandler && utilityHandler.handleUtilityCommand) {
      await utilityHandler.handleUtilityCommand(interaction);
    } else {
      await interaction.reply({ content: 'ユーティリティ機能は現在準備中です。', ephemeral: true });
    }
  },
};
