const { Client, GatewayIntentBits, Collection, REST, Routes, Partials } = require('discord.js');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');

const GuildConfig = require('../models/GuildConfig');
const UserWarning = require('../models/UserWarning');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

client.commands = new Collection();
client.musicQueues = new Map();
client.aiConversations = new Map();
client.ttsConnections = new Map();
client.userMessageTimestamps = new Map();
client.afkTimers = new Map();

async function loadCommands() {
  const commandFiles = fs.readdirSync(path.join(__dirname, 'commands')).filter(file => file.endsWith('.js'));
  
  for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    if (command.data && command.execute) {
      client.commands.set(command.data.name, command);
      console.log(`✅ コマンド読み込み: ${command.data.name}`);
    }
  }
}

async function registerCommands() {
  const commands = [];
  client.commands.forEach(command => {
    commands.push(command.data.toJSON());
  });

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

  try {
    console.log('📝 スラッシュコマンドを登録中...');
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands },
    );
    console.log('✅ スラッシュコマンドの登録完了');
  } catch (error) {
    console.error('❌ コマンド登録エラー:', error);
  }
}

client.once('ready', async () => {
  console.log(`🤖 ${client.user.tag} でログインしました`);
  client.user.setActivity('原神 | /help', { type: 'PLAYING' });
  
  await loadCommands();
  await registerCommands();
  
  const genshinMaterials = require('./utils/genshinMaterials');
  if (genshinMaterials && genshinMaterials.scheduleDailyPost) {
    genshinMaterials.scheduleDailyPost(client);
  }
  
  const genshinEvents = require('./utils/genshinEvents');
  if (genshinEvents && genshinEvents.scheduleEventCheck) {
    genshinEvents.scheduleEventCheck(client);
  }
});

client.on('interactionCreate', async interaction => {
  if (interaction.isCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error('コマンド実行エラー:', error);
      const reply = { content: 'コマンドの実行中にエラーが発生しました。', ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(reply);
      } else {
        await interaction.reply(reply);
      }
    }
  } else if (interaction.isButton()) {
    require('./events/buttonHandler')(interaction, client);
  } else if (interaction.isModalSubmit()) {
    require('./events/modalHandler')(interaction, client);
  }
});

client.on('messageCreate', async message => {
  if (message.author.bot) return;

  const config = await GuildConfig.findOne({ guildId: message.guild?.id });
  if (!config) return;

  if (config.aiChatChannelId === message.channel.id) {
    const aiChat = require('./utils/aiChat');
    if (aiChat && aiChat.handleMessage) {
      await aiChat.handleMessage(message, client);
    }
  }

  if (config.antiSpamEnabled) {
    const antiSpam = require('./utils/antiSpam');
    if (antiSpam && antiSpam.checkSpam) {
      await antiSpam.checkSpam(message, client, config);
    }
  }

  if (config.maliciousLinkCheckEnabled) {
    const linkChecker = require('./utils/linkChecker');
    if (linkChecker && linkChecker.checkLinks) {
      await linkChecker.checkLinks(message, client);
    }
  }
});

client.on('messageDelete', async message => {
  if (!message.guild || message.author?.bot) return;

  const config = await GuildConfig.findOne({ guildId: message.guild.id });
  if (!config || !config.logChannelId) return;

  const logger = require('./utils/logger');
  if (logger && logger.logMessageDelete) {
    await logger.logMessageDelete(message, client, config);
  }
});

client.on('messageUpdate', async (oldMessage, newMessage) => {
  if (!newMessage.guild || newMessage.author?.bot) return;

  const config = await GuildConfig.findOne({ guildId: newMessage.guild.id });
  if (!config || !config.logChannelId) return;

  const logger = require('./utils/logger');
  if (logger && logger.logMessageUpdate) {
    await logger.logMessageUpdate(oldMessage, newMessage, client, config);
  }
});

client.on('guildMemberAdd', async member => {
  const config = await GuildConfig.findOne({ guildId: member.guild.id });
  if (!config || !config.logChannelId) return;

  const logger = require('./utils/logger');
  if (logger && logger.logMemberJoin) {
    await logger.logMemberJoin(member, client, config);
  }

  if (config.antiRaidEnabled) {
    const antiRaid = require('./utils/antiRaid');
    if (antiRaid && antiRaid.checkRaid) {
      await antiRaid.checkRaid(member, client, config);
    }
  }
});

client.on('guildMemberRemove', async member => {
  const config = await GuildConfig.findOne({ guildId: member.guild.id });
  if (!config || !config.logChannelId) return;

  const logger = require('./utils/logger');
  if (logger && logger.logMemberLeave) {
    await logger.logMemberLeave(member, client, config);
  }
});

client.on('voiceStateUpdate', async (oldState, newState) => {
  const vcManager = require('./utils/vcManager');
  if (vcManager && vcManager.handleVoiceStateUpdate) {
    await vcManager.handleVoiceStateUpdate(oldState, newState, client);
  }
});

client.on('messageReactionAdd', async (reaction, user) => {
  if (user.bot) return;

  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch (error) {
      console.error('リアクション取得エラー:', error);
      return;
    }
  }

  const config = await GuildConfig.findOne({ guildId: reaction.message.guild?.id });
  if (!config) return;

  const reactionRole = config.reactionRoles.find(
    rr => rr.messageId === reaction.message.id && rr.emoji === reaction.emoji.name
  );

  if (reactionRole) {
    const member = await reaction.message.guild.members.fetch(user.id);
    const role = await reaction.message.guild.roles.fetch(reactionRole.roleId);
    if (role) {
      await member.roles.add(role);
    }
  }

  const flagEmojis = {
    '🇯🇵': 'ja', '🇺🇸': 'en', '🇬🇧': 'en', '🇨🇳': 'zh-CN',
    '🇰🇷': 'ko', '🇫🇷': 'fr', '🇩🇪': 'de', '🇪🇸': 'es'
  };

  if (flagEmojis[reaction.emoji.name]) {
    const translator = require('./utils/translator');
    if (translator && translator.translateMessage) {
      await translator.translateMessage(reaction, user, flagEmojis[reaction.emoji.name], client);
    }
  }
});

client.on('messageReactionRemove', async (reaction, user) => {
  if (user.bot) return;

  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch (error) {
      return;
    }
  }

  const config = await GuildConfig.findOne({ guildId: reaction.message.guild?.id });
  if (!config) return;

  const reactionRole = config.reactionRoles.find(
    rr => rr.messageId === reaction.message.id && rr.emoji === reaction.emoji.name
  );

  if (reactionRole) {
    const member = await reaction.message.guild.members.fetch(user.id);
    const role = await reaction.message.guild.roles.fetch(reactionRole.roleId);
    if (role) {
      await member.roles.remove(role);
    }
  }
});

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB接続成功');
  } catch (error) {
    console.error('❌ MongoDB接続エラー:', error);
    process.exit(1);
  }
}

async function startBot() {
  await connectDB();
  await client.login(process.env.DISCORD_TOKEN);
}

module.exports = { client, startBot };

if (require.main === module) {
  startBot();
}
