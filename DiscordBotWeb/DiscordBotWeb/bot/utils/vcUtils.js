const { joinVoiceChannel, createAudioPlayer, createAudioResource } = require('@discordjs/voice');
const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const axios = require('axios');

async function handleVCCommand(interaction, client) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'join') {
    const channel = interaction.options.getChannel('channel');

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: interaction.guild.id,
      adapterCreator: interaction.guild.voiceAdapterCreator,
    });

    client.ttsConnections.set(interaction.guild.id, {
      connection,
      textChannelId: interaction.channel.id,
      voice: 'zundamon',
    });

    await interaction.reply(`✅ ${channel} に参加しました。このチャンネルでの発言を読み上げます。`);
  }

  if (subcommand === 'leave') {
    const ttsData = client.ttsConnections.get(interaction.guild.id);
    if (!ttsData) {
      return interaction.reply({ content: 'VCに参加していません。', ephemeral: true });
    }

    ttsData.connection.destroy();
    client.ttsConnections.delete(interaction.guild.id);

    await interaction.reply('👋 VCから退出しました。');
  }

  if (subcommand === 'set-voice') {
    const voice = interaction.options.getString('voice');
    const ttsData = client.ttsConnections.get(interaction.guild.id);
    
    if (!ttsData) {
      return interaction.reply({ content: 'VCに参加していません。', ephemeral: true });
    }

    ttsData.voice = voice;
    const voiceName = voice === 'zundamon' ? 'ずんだもん' : '東北きりたん';
    await interaction.reply(`🔊 読み上げ音声を ${voiceName} に変更しました。`);
  }

  if (subcommand === 'panel') {
    const embed = new EmbedBuilder()
      .setTitle('🎤 VC作成パネル')
      .setDescription('下のボタンをクリックして、一時的なボイスチャンネルを作成できます。')
      .setColor('#5865F2');

    const button = new ButtonBuilder()
      .setCustomId('vc_create_panel')
      .setLabel('VCを作成')
      .setStyle(ButtonStyle.Primary)
      .setEmoji('🔊');

    const row = new ActionRowBuilder().addComponents(button);

    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ content: 'VC作成パネルを投稿しました。', ephemeral: true });
  }
}

async function speakText(text, ttsData) {
  try {
    const speakerId = ttsData.voice === 'zundamon' ? 3 : 2;
    
    const audioQuery = await axios.post(`https://api.tts.quest/v3/voicevox/audio_query`, null, {
      params: { text, speaker: speakerId }
    });

    const synthesis = await axios.post(
      `https://api.tts.quest/v3/voicevox/synthesis`,
      audioQuery.data,
      {
        params: { speaker: speakerId },
        responseType: 'arraybuffer'
      }
    );

    const resource = createAudioResource(Buffer.from(synthesis.data));
    const player = createAudioPlayer();
    
    player.play(resource);
    ttsData.connection.subscribe(player);
  } catch (error) {
    console.error('音声合成エラー:', error.message);
  }
}

module.exports = { handleVCCommand, speakText };
