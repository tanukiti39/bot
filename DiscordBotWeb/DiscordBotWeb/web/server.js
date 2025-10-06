const express = require('express');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const path = require('path');
const axios = require('axios');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

if (process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET) {
  passport.use(new DiscordStrategy({
    clientID: process.env.DISCORD_CLIENT_ID,
    clientSecret: process.env.DISCORD_CLIENT_SECRET,
    callbackURL: `${process.env.WEB_URL || 'http://localhost:5000'}/auth/discord/callback`,
    scope: ['identify', 'guilds']
  }, (accessToken, refreshToken, profile, done) => {
    profile.accessToken = accessToken;
    return done(null, profile);
  }));
}

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="ja">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Discord Bot Dashboard</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: #000;
          color: #fff;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          text-align: center;
          max-width: 600px;
        }
        h1 {
          font-size: 48px;
          font-weight: 700;
          margin-bottom: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        p {
          font-size: 18px;
          color: #999;
          margin-bottom: 40px;
        }
        .btn {
          display: inline-block;
          padding: 16px 48px;
          background: rgba(255,255,255,0.1);
          color: #fff;
          text-decoration: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          border: 1px solid rgba(255,255,255,0.2);
          backdrop-filter: blur(10px);
          transition: all 0.3s ease;
        }
        .btn:hover {
          background: rgba(255,255,255,0.2);
          transform: translateY(-2px);
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Discord Bot</h1>
        <p>超多機能Discord Botのダッシュボード</p>
        <a href="/auth/discord" class="btn">Discordでログイン</a>
      </div>
    </body>
    </html>
  `);
});

app.get('/auth/discord', passport.authenticate('discord'));

app.get('/auth/discord/callback', 
  passport.authenticate('discord', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

app.get('/dashboard', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/');
  }

  res.send(`
    <!DOCTYPE html>
    <html lang="ja">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Dashboard</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: #000;
          color: #fff;
          padding: 40px 20px;
        }
        .container { max-width: 1200px; margin: 0 auto; }
        h1 { font-size: 36px; margin-bottom: 30px; }
        .welcome { color: #999; margin-bottom: 40px; }
        .guilds { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
        .guild-card {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 20px;
          transition: all 0.3s ease;
        }
        .guild-card:hover {
          background: rgba(255,255,255,0.1);
          transform: translateY(-4px);
        }
        .guild-name { font-size: 18px; font-weight: 600; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>ダッシュボード</h1>
        <p class="welcome">ようこそ、${req.user.username} さん</p>
        <div class="guilds" id="guilds"></div>
      </div>
      <script>
        fetch('/api/guilds')
          .then(res => res.json())
          .then(guilds => {
            const container = document.getElementById('guilds');
            guilds.forEach(guild => {
              const card = document.createElement('div');
              card.className = 'guild-card';
              card.innerHTML = '<div class="guild-name">' + guild.name + '</div>';
              container.appendChild(card);
            });
          });
      </script>
    </body>
    </html>
  `);
});

app.get('/api/guilds', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json(req.user.guilds || []);
});

app.get('/verify/:userId/:guildId', (req, res) => {
  const { userId, guildId } = req.params;
  res.send(`
    <!DOCTYPE html>
    <html lang="ja">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>認証</title>
      <script src="https://www.google.com/recaptcha/api.js?render=${process.env.RECAPTCHA_SITE_KEY || ''}"></script>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #000;
          color: #fff;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          text-align: center;
          max-width: 500px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px;
          padding: 60px 40px;
        }
        h1 { font-size: 32px; margin-bottom: 20px; }
        p { color: #999; margin-bottom: 40px; }
        .btn {
          padding: 16px 48px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .btn:hover { transform: translateY(-2px); box-shadow: 0 10px 40px rgba(102,126,234,0.4); }
        .status { margin-top: 30px; font-size: 14px; }
        .success { color: #2ecc71; }
        .error { color: #e74c3c; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🔐 認証</h1>
        <p>ボタンをクリックして認証を完了してください</p>
        <button class="btn" onclick="verify()">認証する</button>
        <div id="status" class="status"></div>
      </div>
      <script>
        async function verify() {
          const statusEl = document.getElementById('status');
          statusEl.textContent = '認証中...';
          
          try {
            ${process.env.RECAPTCHA_SITE_KEY ? `
            const token = await grecaptcha.execute('${process.env.RECAPTCHA_SITE_KEY}', { action: 'verify' });
            ` : 'const token = null;'}
            
            const res = await fetch('/api/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ userId: '${userId}', guildId: '${guildId}', token })
            });
            
            const data = await res.json();
            
            if (data.success) {
              statusEl.className = 'status success';
              statusEl.textContent = '✅ 認証が完了しました！';
            } else {
              statusEl.className = 'status error';
              statusEl.textContent = '❌ ' + (data.error || '認証に失敗しました');
            }
          } catch (error) {
            statusEl.className = 'status error';
            statusEl.textContent = '❌ エラーが発生しました';
          }
        }
      </script>
    </body>
    </html>
  `);
});

app.post('/api/verify', async (req, res) => {
  const { userId, guildId, token } = req.body;

  try {
    if (process.env.RECAPTCHA_SECRET_KEY && token) {
      const recaptchaRes = await axios.post(
        `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`
      );

      if (!recaptchaRes.data.success || recaptchaRes.data.score < 0.5) {
        return res.json({ success: false, error: 'reCAPTCHA検証失敗' });
      }
    }

    if (process.env.PROXYCHECK_API_KEY) {
      const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      const proxyRes = await axios.get(`https://proxycheck.io/v2/${ip}?key=${process.env.PROXYCHECK_API_KEY}&vpn=1`);
      
      if (proxyRes.data[ip]?.proxy === 'yes') {
        return res.json({ success: false, error: 'VPN/Proxy検知' });
      }
    }

    const GuildConfig = require('../models/GuildConfig');
    const config = await GuildConfig.findOne({ guildId });

    if (config && config.verificationRoleId && process.env.DISCORD_TOKEN) {
      await axios.put(
        `https://discord.com/api/v10/guilds/${guildId}/members/${userId}/roles/${config.verificationRoleId}`,
        {},
        { headers: { Authorization: `Bot ${process.env.DISCORD_TOKEN}` } }
      );
    }

    res.json({ success: true });
  } catch (error) {
    console.error('認証エラー:', error);
    res.json({ success: false, error: 'サーバーエラー' });
  }
});

const PORT = process.env.PORT || 5000;

function startWebServer() {
  return new Promise((resolve) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🌐 Webサーバーが起動しました: http://0.0.0.0:${PORT}`);
      resolve();
    });
  });
}

module.exports = { app, startWebServer };
