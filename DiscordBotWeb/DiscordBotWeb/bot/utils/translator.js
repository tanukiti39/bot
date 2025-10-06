const { translate } = require('@vitalets/google-translate-api');

async function translateMessage(reaction, user, targetLang, client) {
  try {
    const message = reaction.message;
    if (!message.content) return;

    const { text } = await translate(message.content, { to: targetLang });

    await message.reply(`🌐 翻訳 (${targetLang}):\n${text}`);
  } catch (error) {
    console.error('翻訳エラー:', error);
  }
}

module.exports = { translateMessage };
