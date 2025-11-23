import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../../.env') });

/**
 * Validates required environment variables
 */
function validateEnv() {
  const required = ['WALLET_PRIVATE_KEY', 'PUSH_NODE_NETWORK'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Please copy .env.sample to .env and configure the required values.'
    );
  }
}

/**
 * Application configuration
 */
const config = {
  // Push Protocol settings
  push: {
    network: process.env.PUSH_NODE_NETWORK || 'staging',
    showApiResponse: process.env.SHOW_API_RESPONSE === 'true',
  },

  // Wallet configuration
  wallet: {
    privateKey: process.env.WALLET_PRIVATE_KEY,
  },

  // ReliefWeb API settings
  reliefweb: {
    baseUrl: 'https://api.reliefweb.int/v1',
    defaultCountry: process.env.DEFAULT_COUNTRY || 'Philippines',
  },

  // Notification settings
  notification: {
    defaultRecipient: process.env.DEFAULT_RECIPIENT_ADDRESS,
  },

  // Application settings
  app: {
    checkInterval: parseInt(process.env.CHECK_INTERVAL_MS || '3600000', 10), // Default: 1 hour
    debug: process.env.DEBUG === 'true',
  },
};

// Validate environment on import
validateEnv();

export default config;
