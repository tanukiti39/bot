const axios = require('axios');
const { AttachmentBuilder } = require('discord.js');

async function generateBuildCard(interaction, uid) {
  try {
    const response = await axios.get(`https://enka.network/api/uid/${uid}`);
    const data = response.data;

    if (!data.playerInfo) {
      return interaction.editReply('UIDが見つかりませんでした。');
    }

    await interaction.editReply(`✅ UID ${uid} のプレイヤー情報:\nニックネーム: ${data.playerInfo.nickname}\n冒険ランク: ${data.playerInfo.level}`);
  } catch (error) {
    console.error('ビルドカード生成エラー:', error);
    await interaction.editReply('ビルドカードの生成中にエラーが発生しました。');
  }
}

module.exports = { generateBuildCard };
