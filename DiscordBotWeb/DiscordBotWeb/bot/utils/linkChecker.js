const axios = require('axios');

async function checkLinks(message, client) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = message.content.match(urlRegex);

  if (!urls || urls.length === 0) return;

  for (const url of urls) {
    if (await isMalicious(url)) {
      await message.delete().catch(() => {});
      await message.channel.send(`⚠️ ${message.author} 悪意のあるリンクを検知したため、メッセージを削除しました。`);
      break;
    }
  }
}

async function isMalicious(url) {
  try {
    if (!process.env.SAFE_BROWSING_API_KEY) {
      return false;
    }

    const response = await axios.post(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${process.env.SAFE_BROWSING_API_KEY}`,
      {
        client: {
          clientId: 'discord-bot',
          clientVersion: '1.0.0'
        },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE'],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url }]
        }
      }
    );

    return response.data.matches && response.data.matches.length > 0;
  } catch (error) {
    console.error('リンクチェックエラー:', error.message);
    return false;
  }
}

module.exports = { checkLinks };
