const GuildConfig = require('../../models/GuildConfig');
const UserWarning = require('../../models/UserWarning');

async function handleUtilityCommand(interaction) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'reaction-role') {
    const messageId = interaction.options.getString('message_id');
    const emoji = interaction.options.getString('emoji');
    const role = interaction.options.getRole('role');

    let config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!config) {
      config = new GuildConfig({ guildId: interaction.guild.id });
    }

    config.reactionRoles.push({
      messageId,
      emoji,
      roleId: role.id,
    });

    await config.save();

    const message = await interaction.channel.messages.fetch(messageId);
    await message.react(emoji).catch(() => {});

    await interaction.reply({ content: `✅ リアクションロールを設定しました: ${emoji} → ${role}`, ephemeral: true });
  }

  if (subcommand === 'warn') {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason');

    let userWarning = await UserWarning.findOne({
      guildId: interaction.guild.id,
      userId: user.id,
    });

    if (!userWarning) {
      userWarning = new UserWarning({
        guildId: interaction.guild.id,
        userId: user.id,
        warnings: [],
      });
    }

    userWarning.warnings.push({
      moderatorId: interaction.user.id,
      reason,
    });

    await userWarning.save();

    await interaction.reply({ content: `⚠️ ${user} に警告を発行しました (${userWarning.warnings.length}回目)\n理由: ${reason}`, ephemeral: true });

    if (userWarning.warnings.length >= 3) {
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (member) {
        await member.ban({ reason: '警告3回達成' });
        await interaction.followUp({ content: `🔨 ${user} は警告3回により自動的にBANされました。`, ephemeral: true });
      }
    }
  }

  if (subcommand === 'kick') {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason');

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: 'ユーザーが見つかりません。', ephemeral: true });
    }

    await member.kick(reason);

    let userWarning = await UserWarning.findOne({
      guildId: interaction.guild.id,
      userId: user.id,
    });

    if (!userWarning) {
      userWarning = new UserWarning({
        guildId: interaction.guild.id,
        userId: user.id,
        kicks: [],
      });
    }

    userWarning.kicks.push({
      moderatorId: interaction.user.id,
      reason,
    });

    await userWarning.save();

    await interaction.reply({ content: `👢 ${user} をキックしました\n理由: ${reason}`, ephemeral: true });
  }

  if (subcommand === 'ban') {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason');

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (member) {
      await member.ban({ reason });
    } else {
      await interaction.guild.bans.create(user.id, { reason });
    }

    let userWarning = await UserWarning.findOne({
      guildId: interaction.guild.id,
      userId: user.id,
    });

    if (!userWarning) {
      userWarning = new UserWarning({
        guildId: interaction.guild.id,
        userId: user.id,
        bans: [],
      });
    }

    userWarning.bans.push({
      moderatorId: interaction.user.id,
      reason,
    });

    await userWarning.save();

    await interaction.reply({ content: `🔨 ${user} をBANしました\n理由: ${reason}`, ephemeral: true });
  }
}

module.exports = { handleUtilityCommand };
