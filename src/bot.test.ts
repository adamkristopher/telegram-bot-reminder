import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { sendMessage, isWithinSchedule, getCronExpression, validateConfig } from './bot.js';

describe('sendMessage', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should call Telegram API with correct URL and body', async () => {
    // Arrange
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true }),
    });
    vi.stubGlobal('fetch', mockFetch);
    const token = 'test-token';
    const chatId = '12345';
    const message = 'Test message';

    // Act
    await sendMessage(token, chatId, message);

    // Assert
    expect(mockFetch).toHaveBeenCalledWith(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: message }),
      }
    );
  });

  it('should return true on successful send', async () => {
    // Arrange
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ ok: true }),
    }));

    // Act
    const result = await sendMessage('token', 'chat', 'msg');

    // Assert
    expect(result).toBe(true);
  });

  it('should return false on API error', async () => {
    // Arrange
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ ok: false, description: 'Error' }),
    }));

    // Act
    const result = await sendMessage('token', 'chat', 'msg');

    // Assert
    expect(result).toBe(false);
  });

  it('should return false on network error', async () => {
    // Arrange
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    // Act
    const result = await sendMessage('token', 'chat', 'msg');

    // Assert
    expect(result).toBe(false);
  });
});

describe('isWithinSchedule', () => {
  it('should return true at 8:00 AM Central', () => {
    // Arrange
    const date = new Date('2024-01-15T14:00:00Z'); // 8:00 AM Central (UTC-6)

    // Act
    const result = isWithinSchedule(date);

    // Assert
    expect(result).toBe(true);
  });

  it('should return true at 7:30 PM Central', () => {
    // Arrange
    const date = new Date('2024-01-15T01:30:00Z'); // 7:30 PM Central previous day UTC

    // Act
    const result = isWithinSchedule(date);

    // Assert
    expect(result).toBe(true);
  });

  it('should return false at 7:59 AM Central', () => {
    // Arrange
    const date = new Date('2024-01-15T13:59:00Z'); // 7:59 AM Central

    // Act
    const result = isWithinSchedule(date);

    // Assert
    expect(result).toBe(false);
  });

  it('should return false at 8:00 PM Central', () => {
    // Arrange
    const date = new Date('2024-01-16T02:00:00Z'); // 8:00 PM Central

    // Act
    const result = isWithinSchedule(date);

    // Assert
    expect(result).toBe(false);
  });

  it('should return true at 12:00 PM Central (noon)', () => {
    // Arrange
    const date = new Date('2024-01-15T18:00:00Z'); // 12:00 PM Central

    // Act
    const result = isWithinSchedule(date);

    // Assert
    expect(result).toBe(true);
  });
});

describe('getCronExpression', () => {
  it('should return cron expression for every 30 mins from 8am-7:30pm', () => {
    // Arrange & Act
    const cron = getCronExpression();

    // Assert - every 30 mins (0 and 30), hours 8-19, every day
    expect(cron).toBe('0,30 8-19 * * *');
  });
});

describe('validateConfig', () => {
  it('should return valid config when all env vars present', () => {
    // Arrange
    const env = {
      TELEGRAM_BOT_TOKEN: 'token123',
      TELEGRAM_CHAT_ID: 'chat456',
      MESSAGE: 'Hello',
    };

    // Act
    const result = validateConfig(env);

    // Assert
    expect(result).toEqual({
      valid: true,
      config: {
        token: 'token123',
        chatId: 'chat456',
        message: 'Hello',
      },
    });
  });

  it('should return invalid when token missing', () => {
    // Arrange
    const env = {
      TELEGRAM_CHAT_ID: 'chat456',
      MESSAGE: 'Hello',
    };

    // Act
    const result = validateConfig(env);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('TELEGRAM_BOT_TOKEN');
  });

  it('should return invalid when chat ID missing', () => {
    // Arrange
    const env = {
      TELEGRAM_BOT_TOKEN: 'token123',
      MESSAGE: 'Hello',
    };

    // Act
    const result = validateConfig(env);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('TELEGRAM_CHAT_ID');
  });

  it('should use default message when MESSAGE not provided', () => {
    // Arrange
    const env = {
      TELEGRAM_BOT_TOKEN: 'token123',
      TELEGRAM_CHAT_ID: 'chat456',
    };

    // Act
    const result = validateConfig(env);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.config?.message).toBe('Post to X');
  });
});
