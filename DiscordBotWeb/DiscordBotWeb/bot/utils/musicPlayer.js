const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, VoiceConnectionStatus } = require('@discordjs/voice');
const play = require('play-dl');

async function handleMusicCommand(interaction, client) {
  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'play') {
    const query = interaction.options.getString('query');
    
    if (!interaction.member.voice.channel) {
      return interaction.reply({ content: 'ボイスチャンネルに参加してください。', ephemeral: true });
    }

    await interaction.deferReply();

    try {
      let stream;
      if (query.includes('youtube.com') || query.includes('youtu.be')) {
        stream = await play.stream(query);
      } else {
        const searched = await play.search(query, { limit: 1 });
        if (searched.length === 0) {
          return interaction.editReply('曲が見つかりませんでした。');
        }
        stream = await play.stream(searched[0].url);
      }

      const connection = joinVoiceChannel({
        channelId: interaction.member.voice.channel.id,
        guildId: interaction.guild.id,
        adapterCreator: interaction.guild.voiceAdapterCreator,
      });

      const player = createAudioPlayer();
      const resource = createAudioResource(stream.stream, { inputType: stream.type });

      player.play(resource);
      connection.subscribe(player);

      if (!client.musicQueues.has(interaction.guild.id)) {
        client.musicQueues.set(interaction.guild.id, {
          connection,
          player,
          queue: [],
          volume: 100,
          loop: false,
          shuffle: false,
        });
      }

      await interaction.editReply(`🎵 再生中: ${query}`);
    } catch (error) {
      console.error('音楽再生エラー:', error);
      await interaction.editReply('音楽の再生中にエラーが発生しました。');
    }
  }

  if (subcommand === 'stop') {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue) {
      return interaction.reply({ content: '再生中の曲はありません。', ephemeral: true });
    }

    queue.player.stop();
    queue.connection.destroy();
    client.musicQueues.delete(interaction.guild.id);

    await interaction.reply('⏹️ 再生を停止しました。');
  }

  if (subcommand === 'skip') {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue || queue.queue.length === 0) {
      return interaction.reply({ content: 'スキップする曲がありません。', ephemeral: true });
    }

    queue.player.stop();
    await interaction.reply('⏭️ スキップしました。');
  }

  if (subcommand === 'queue') {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue || queue.queue.length === 0) {
      return interaction.reply({ content: 'キューは空です。', ephemeral: true });
    }

    const queueList = queue.queue.map((song, i) => `${i + 1}. ${song.title}`).join('\n');
    await interaction.reply(`📋 再生キュー:\n${queueList}`);
  }

  if (subcommand === 'volume') {
    const level = interaction.options.getInteger('level');
    const queue = client.musicQueues.get(interaction.guild.id);
    
    if (!queue) {
      return interaction.reply({ content: '再生中の曲はありません。', ephemeral: true });
    }

    queue.volume = level;
    await interaction.reply(`🔊 音量を ${level}% に設定しました。`);
  }

  if (subcommand === 'loop') {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue) {
      return interaction.reply({ content: '再生中の曲はありません。', ephemeral: true });
    }

    queue.loop = !queue.loop;
    await interaction.reply(`🔁 ループ: ${queue.loop ? 'ON' : 'OFF'}`);
  }

  if (subcommand === 'shuffle') {
    const queue = client.musicQueues.get(interaction.guild.id);
    if (!queue) {
      return interaction.reply({ content: '再生中の曲はありません。', ephemeral: true });
    }

    queue.shuffle = !queue.shuffle;
    await interaction.reply(`🔀 シャッフル: ${queue.shuffle ? 'ON' : 'OFF'}`);
  }
}

module.exports = { handleMusicCommand };
