const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

async function handleMessage(message, client) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return message.reply('Gemini APIキーが設定されていません。');
    }

    let conversation = client.aiConversations.get(message.author.id);
    
    if (!conversation) {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      const chat = model.startChat({
        history: [],
        generationConfig: {
          maxOutputTokens: 1000,
        },
      });
      conversation = chat;
      client.aiConversations.set(message.author.id, conversation);
    }

    const result = await conversation.sendMessage(message.content);
    const response = result.response.text();

    await message.reply(response);
  } catch (error) {
    console.error('AI応答エラー:', error);
    await message.reply('AI応答の生成中にエラーが発生しました。');
  }
}

module.exports = { handleMessage };
