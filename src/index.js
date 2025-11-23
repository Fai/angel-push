import Logger from './utils/logger.js';
import config from './config/index.js';
import ReliefWebService from './services/reliefweb.js';
import PushService from './services/push.js';

const logger = new Logger('Main');

/**
 * Main application class for disaster monitoring and notifications
 */
class AngelPushApp {
  constructor() {
    this.reliefWebService = new ReliefWebService();
    this.pushService = new PushService();
    this.isRunning = false;
    this.checkIntervalId = null;
    this.lastDisasterId = null;
  }

  /**
   * Initialize the application
   */
  async initialize() {
    try {
      logger.info('Starting Angel Push application...');
      logger.info(`Environment: ${config.push.network}`);
      logger.info(`Monitoring country: ${config.reliefweb.defaultCountry}`);

      await this.pushService.initialize();

      logger.info('Application initialized successfully');
    } catch (error) {
      logger.error(`Initialization failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Check for disasters and send notifications if found
   * @param {string} country - Country to check
   * @param {string} recipient - Recipient wallet address
   */
  async checkAndNotify(country, recipient) {
    try {
      logger.info(`Checking for disasters in ${country}...`);

      // Get latest disaster
      const latestDisaster = await this.reliefWebService.getLatestDisaster(country);

      if (!latestDisaster) {
        logger.info('No disasters found');
        return;
      }

      // Check if this is a new disaster (not already notified)
      const disasterId = latestDisaster.id;
      if (disasterId === this.lastDisasterId) {
        logger.info('Latest disaster already notified, skipping...');
        return;
      }

      // Format disaster information
      const disasterInfo = this.reliefWebService.formatDisasterInfo(latestDisaster);
      if (!disasterInfo) {
        logger.warn('Could not format disaster information');
        return;
      }

      logger.info(`New disaster detected: ${disasterInfo.name}`);

      // Send notification
      const success = await this.pushService.sendDisasterAlert(disasterInfo, recipient);

      if (success) {
        this.lastDisasterId = disasterId;
        logger.info('Disaster alert sent successfully');
      } else {
        logger.error('Failed to send disaster alert');
      }
    } catch (error) {
      logger.error(`Error in checkAndNotify: ${error.message}`);
    }
  }

  /**
   * Start monitoring for disasters at regular intervals
   * @param {string} country - Country to monitor
   * @param {string} recipient - Recipient wallet address
   * @param {number} intervalMs - Check interval in milliseconds
   */
  startMonitoring(country, recipient, intervalMs) {
    if (this.isRunning) {
      logger.warn('Monitoring already running');
      return;
    }

    logger.info(
      `Starting disaster monitoring (interval: ${intervalMs / 1000}s)`
    );

    // Initial check
    this.checkAndNotify(country, recipient);

    // Set up interval
    this.checkIntervalId = setInterval(() => {
      this.checkAndNotify(country, recipient);
    }, intervalMs);

    this.isRunning = true;
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.checkIntervalId) {
      clearInterval(this.checkIntervalId);
      this.checkIntervalId = null;
      this.isRunning = false;
      logger.info('Monitoring stopped');
    }
  }

  /**
   * Cleanup and shutdown
   */
  async shutdown() {
    logger.info('Shutting down application...');
    this.stopMonitoring();
    await this.pushService.cleanup();
    logger.info('Application shutdown complete');
  }
}

/**
 * Main entry point
 */
async function main() {
  const app = new AngelPushApp();

  // Handle graceful shutdown
  const shutdown = async (signal) => {
    logger.info(`\nReceived ${signal}, shutting down gracefully...`);
    await app.shutdown();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  try {
    // Initialize the application
    await app.initialize();

    // Validate recipient address
    const recipient = config.notification.defaultRecipient;
    if (!recipient) {
      logger.warn(
        'No DEFAULT_RECIPIENT_ADDRESS set in .env. Running one-time check only.'
      );

      // Run a single check
      await app.checkAndNotify(
        config.reliefweb.defaultCountry,
        '0xB88460Bb2696CAb9D66013A05dFF29a28330689D' // Fallback address
      );

      await app.shutdown();
      return;
    }

    // Start continuous monitoring
    app.startMonitoring(
      config.reliefweb.defaultCountry,
      recipient,
      config.app.checkInterval
    );

    logger.info('Angel Push is now running. Press Ctrl+C to stop.');
  } catch (error) {
    logger.error(`Application error: ${error.message}`);
    await app.shutdown();
    process.exit(1);
  }
}

// Run the application
main();
