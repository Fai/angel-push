# Angel Push

> A disaster response communication tool integrating push notifications to aid during natural disasters in Southeast Asia.

Created for **Push Protocol x Invisible Garden Hackathon** - Best Disaster Response Tool Track

## Overview

Angel Push monitors real-time disaster data from [ReliefWeb API](https://apidoc.reliefweb.int/) and sends instant notifications via [Push Protocol](https://push.org/) when disasters occur in monitored regions. This helps communities stay informed and respond quickly to natural disasters like typhoons, floods, and earthquakes.

## Features

- 🌍 **Real-time Disaster Monitoring** - Continuously monitors ReliefWeb API for disaster updates
- 🔔 **Instant Push Notifications** - Sends blockchain-based notifications via Push Protocol
- ⚙️ **Configurable Monitoring** - Customize country, check intervals, and recipients
- 📊 **Structured Logging** - Built-in logger with multiple log levels
- 🏗️ **Modular Architecture** - Clean, maintainable code structure
- 🔒 **Environment-based Config** - Secure configuration via environment variables

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- A wallet with private key for Push Protocol
- Push Protocol account (staging or production)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd angel-push
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.sample .env
   ```

4. **Edit `.env` with your configuration**
   - `WALLET_PRIVATE_KEY` - Your wallet private key (required)
   - `PUSH_NODE_NETWORK` - Push environment: `staging` or `prod` (required)
   - `DEFAULT_RECIPIENT_ADDRESS` - Recipient wallet address for notifications
   - `DEFAULT_COUNTRY` - Country to monitor (default: Philippines)
   - `CHECK_INTERVAL_MS` - Check interval in milliseconds (default: 3600000 = 1 hour)

## Usage

### Start the application

```bash
npm start
```

### Development mode (with auto-reload)

```bash
npm run dev
```

### Run tests

```bash
npm test
```

### Code quality

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

## Project Structure

```
angel-push/
├── src/
│   ├── config/
│   │   └── index.js          # Configuration and environment variables
│   ├── services/
│   │   ├── reliefweb.js      # ReliefWeb API integration
│   │   └── push.js           # Push Protocol integration
│   ├── utils/
│   │   └── logger.js         # Logging utility
│   └── index.js              # Main application entry point
├── .env.sample               # Environment variables template
├── .eslintrc.json            # ESLint configuration
├── .prettierrc.json          # Prettier configuration
├── .gitignore                # Git ignore rules
├── package.json              # Project dependencies and scripts
└── README.md                 # This file
```

## Architecture

The application is built with a modular architecture:

- **Config Layer** (`src/config/`) - Manages environment variables and application configuration
- **Service Layer** (`src/services/`) - Handles external API integrations
  - `ReliefWebService` - Fetches and formats disaster data
  - `PushService` - Manages Push Protocol notifications
- **Utility Layer** (`src/utils/`) - Reusable utilities like logging
- **Application Layer** (`src/index.js`) - Main application logic and orchestration

## How It Works

1. **Initialization** - App loads configuration and initializes Push Protocol connection
2. **Monitoring** - Periodically checks ReliefWeb API for latest disasters in configured country
3. **Detection** - Compares latest disaster with previously notified disaster
4. **Notification** - Sends Push notification if new disaster is detected
5. **Logging** - All activities are logged with timestamps and context

## Configuration Options

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `WALLET_PRIVATE_KEY` | Wallet private key for Push Protocol | - | ✅ |
| `PUSH_NODE_NETWORK` | Push environment (prod/staging/dev) | staging | ✅ |
| `DEFAULT_RECIPIENT_ADDRESS` | Notification recipient wallet address | - | ⚠️ |
| `DEFAULT_COUNTRY` | Country to monitor | Philippines | ❌ |
| `CHECK_INTERVAL_MS` | Check interval in milliseconds | 3600000 | ❌ |
| `SHOW_API_RESPONSE` | Log API responses (true/false) | false | ❌ |
| `DEBUG` | Enable debug logging (true/false) | false | ❌ |

⚠️ = Required for continuous monitoring, optional for one-time check

## Security

- Never commit your `.env` file
- Keep your `WALLET_PRIVATE_KEY` secure and never share it
- Use environment variables for all sensitive data
- Review `.gitignore` to ensure secrets are excluded

## Development

### Code Style

This project uses:
- **ESLint** for code linting
- **Prettier** for code formatting
- **ES Modules** (import/export syntax)
- **Modern JavaScript** (ES2022+)

### Contributing

1. Create a feature branch
2. Make your changes
3. Run linting and tests: `npm run lint && npm test`
4. Format code: `npm run format`
5. Commit and push your changes

## Technologies

- [Push Protocol](https://push.org/) - Decentralized communication protocol
- [ReliefWeb API](https://apidoc.reliefweb.int/) - Humanitarian disaster data
- [Ethers.js](https://docs.ethers.org/) - Ethereum wallet library
- [Axios](https://axios-http.com/) - HTTP client

## License

MIT

## Acknowledgments

- Push Protocol x Invisible Garden Hackathon
- ReliefWeb for providing disaster data
- Push Protocol team for the notification infrastructure