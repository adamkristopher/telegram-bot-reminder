import 'dotenv/config';
import cron from 'node-cron';
import { sendMessage, getCronExpression, validateConfig } from './bot.js';

const result = validateConfig(process.env);

if (!result.valid) {
  console.error(`Error: ${result.error}`);
  console.error('Please check your .env file');
  process.exit(1);
}

const { token, chatId, message } = result.config;

console.log('Telegram Reminder Bot starting...');
console.log(`Schedule: ${getCronExpression()} (America/Chicago)`);
console.log(`Message: "${message}"`);

const job = cron.schedule(
  getCronExpression(),
  async () => {
    const now = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });
    console.log(`[${now}] Sending message...`);

    const success = await sendMessage(token, chatId, message);

    if (success) {
      console.log(`[${now}] Message sent successfully`);
    } else {
      console.error(`[${now}] Failed to send message`);
    }
  },
  {
    timezone: 'America/Chicago',
  }
);

const shutdown = () => {
  console.log('\nShutting down...');
  job.stop();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

console.log('Bot is running. Press Ctrl+C to stop.');
