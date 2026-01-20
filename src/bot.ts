const TIMEZONE = 'America/Chicago';
const START_HOUR = 8;
const END_HOUR = 20; // 8pm - last message at 7:30pm

export async function sendMessage(
  token: string,
  chatId: string,
  message: string
): Promise<boolean> {
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: message }),
      }
    );
    return response.ok;
  } catch {
    return false;
  }
}

export function isWithinSchedule(date: Date): boolean {
  const centralTime = new Date(
    date.toLocaleString('en-US', { timeZone: TIMEZONE })
  );
  const hour = centralTime.getHours();
  const minute = centralTime.getMinutes();

  // 8:00 AM to 7:30 PM (last slot)
  if (hour < START_HOUR) return false;
  if (hour >= END_HOUR) return false;
  if (hour === END_HOUR - 1 && minute > 30) return false;

  return true;
}

export function getCronExpression(): string {
  // Every 30 minutes (0 and 30), hours 8-19, every day
  return '0,30 8-19 * * *';
}

type ConfigResult =
  | { valid: true; config: { token: string; chatId: string; message: string } }
  | { valid: false; error: string };

export function validateConfig(env: Record<string, string | undefined>): ConfigResult {
  if (!env.TELEGRAM_BOT_TOKEN) {
    return { valid: false, error: 'Missing TELEGRAM_BOT_TOKEN' };
  }
  if (!env.TELEGRAM_CHAT_ID) {
    return { valid: false, error: 'Missing TELEGRAM_CHAT_ID' };
  }

  return {
    valid: true,
    config: {
      token: env.TELEGRAM_BOT_TOKEN,
      chatId: env.TELEGRAM_CHAT_ID,
      message: env.MESSAGE || 'Post to X',
    },
  };
}
