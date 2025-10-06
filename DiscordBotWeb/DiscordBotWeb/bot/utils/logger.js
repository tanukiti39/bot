const { EmbedBuilder } = require('discord.js');

async function logMessageDelete(message, client, config) {
  const logChannel = await message.guild.channels.fetch(config.logChannelId).catch(() => null);
  if (!logChannel) return;

  const embed = new EmbedBuilder()
    .setTitle('🗑️ メッセージ削除')
    .setColor('#e74c3c')
    .addFields(
      { name: 'ユーザー', value: `${message.author?.tag || '不明'} (${message.author?.id || 'N/A'})`, inline: true },
      { name: 'チャンネル', value: `${message.channel}`, inline: true },
      { name: '内容', value: message.content || 'なし' }
    )
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
}

async function logMessageUpdate(oldMessage, newMessage, client, config) {
  if (oldMessage.content === newMessage.content) return;

  const logChannel = await newMessage.guild.channels.fetch(config.logChannelId).catch(() => null);
  if (!logChannel) return;

  const embed = new EmbedBuilder()
    .setTitle('✏️ メッセージ編集')
    .setColor('#f39c12')
    .addFields(
      { name: 'ユーザー', value: `${newMessage.author.tag} (${newMessage.author.id})`, inline: true },
      { name: 'チャンネル', value: `${newMessage.channel}`, inline: true },
      { name: '編集前', value: oldMessage.content || 'なし' },
      { name: '編集後', value: newMessage.content || 'なし' }
    )
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
}

async function logMemberJoin(member, client, config) {
  const logChannel = await member.guild.channels.fetch(config.logChannelId).catch(() => null);
  if (!logChannel) return;

  const accountAge = Date.now() - member.user.createdTimestamp;
  const days = Math.floor(accountAge / (1000 * 60 * 60 * 24));

  const embed = new EmbedBuilder()
    .setTitle('📥 メンバー参加')
    .setColor('#2ecc71')
    .setThumbnail(member.user.displayAvatarURL())
    .addFields(
      { name: 'ユーザー', value: `${member.user.tag} (${member.id})`, inline: true },
      { name: 'アカウント作成', value: `${days}日前`, inline: true }
    )
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
}

async function logMemberLeave(member, client, config) {
  const logChannel = await member.guild.channels.fetch(config.logChannelId).catch(() => null);
  if (!logChannel) return;

  const embed = new EmbedBuilder()
    .setTitle('📤 メンバー退出')
    .setColor('#e74c3c')
    .addFields(
      { name: 'ユーザー', value: `${member.user?.tag || '不明'} (${member.id})`, inline: true }
    )
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
}

module.exports = {
  logMessageDelete,
  logMessageUpdate,
  logMemberJoin,
  logMemberLeave,
};
