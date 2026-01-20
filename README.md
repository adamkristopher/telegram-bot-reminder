# Telegram Reminder Bot

Minimal bot that sends Telegram messages every 30 minutes from 8am-8pm Central time.

## Setup

### 1. Create Your Bot

1. Open Telegram and search for `BotFather` (look for the blue checkmark)
2. Click on BotFather and send: `/newbot`
3. Choose a display name (e.g., "My Reminder Bot")
4. Choose a username ending in `bot` (e.g., `myreminder_bot`)
5. BotFather will reply with your **bot token** - copy it and save it somewhere

### 2. Get Your Chat ID

1. In Telegram, search for `@userinfobot`
2. Click Start or send any message
3. It will reply with your **Id** number - this is your chat ID

### 3. Configure the Bot

```bash
cp .env.example .env
```

Edit `.env` with your values:

```
TELEGRAM_BOT_TOKEN=your_token_from_botfather
TELEGRAM_CHAT_ID=your_id_from_userinfobot
MESSAGE=Post to X
```

### 4. Start the Bot

1. Open your new bot in Telegram (search for its username) and click **Start**
2. Run the bot:

```bash
npm install
npm start
```

Keep the terminal open - the bot needs to stay running to send reminders.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Run the bot |
| `npm run dev` | Run with auto-restart on code changes |
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run tests once |

## Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `TELEGRAM_BOT_TOKEN` | Yes | - | Bot token from BotFather |
| `TELEGRAM_CHAT_ID` | Yes | - | Your chat ID from @userinfobot |
| `MESSAGE` | No | "Post to X" | Message to send |

## Schedule

Messages are sent at `:00` and `:30` every hour from 8am to 7:30pm Central time.

## License

MIT
