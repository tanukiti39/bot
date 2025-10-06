require('dotenv').config();

const { startBot } = require('./bot/index');
const { startWebServer } = require('./web/server');

async function main() {
  console.log('🚀 アプリケーションを起動しています...\n');

  try {
    await startWebServer();
    await startBot();
    
    console.log('\n✅ すべてのサービスが起動しました');
  } catch (error) {
    console.error('❌ 起動エラー:', error);
    process.exit(1);
  }
}

main();
