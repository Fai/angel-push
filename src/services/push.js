import { PushAPI, CONSTANTS } from '@pushprotocol/restapi';
import { ethers } from 'ethers';
import Logger from '../utils/logger.js';
import config from '../config/index.js';

const logger = new Logger('PushService');

/**
 * Service for interacting with Push Protocol
 */
class PushService {
  constructor() {
    this.user = null;
    this.initialized = false;
  }

  /**
   * Initialize Push Protocol connection with wallet
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) {
      logger.warn('Push service already initialized');
      return;
    }

    try {
      logger.info('Initializing Push Protocol...');

      // Create wallet from private key
      const wallet = new ethers.Wallet(config.wallet.privateKey);
      logger.info(`Wallet address: ${wallet.address}`);

      // Map environment to Push Protocol constants
      const envMap = {
        prod: CONSTANTS.ENV.PROD,
        staging: CONSTANTS.ENV.STAGING,
        dev: CONSTANTS.ENV.DEV,
      };

      const pushEnv = envMap[config.push.network] || CONSTANTS.ENV.STAGING;
      logger.info(`Using Push Protocol environment: ${config.push.network}`);

      // Initialize Push API
      this.user = await PushAPI.initialize(wallet, {
        env: pushEnv,
      });

      this.initialized = true;
      logger.info('Push Protocol initialized successfully');
    } catch (error) {
      logger.error(`Failed to initialize Push Protocol: ${error.message}`);
      throw new Error(`Push Protocol initialization failed: ${error.message}`);
    }
  }

  /**
   * Send a notification to a recipient
   * @param {Object} notificationData - Notification data
   * @param {string} notificationData.title - Notification title
   * @param {string} notificationData.body - Notification body
   * @param {string} notificationData.recipient - Recipient wallet address
   * @returns {Promise<boolean>} Success status
   */
  async sendNotification({ title, body, recipient }) {
    if (!this.initialized) {
      throw new Error('Push service not initialized. Call initialize() first.');
    }

    try {
      logger.info(`Sending notification to: ${recipient}`);

      const notification = {
        title,
        body,
        recipient,
      };

      if (config.push.showApiResponse) {
        logger.debug('Notification payload:', JSON.stringify(notification, null, 2));
      }

      await this.user.notification.send(notification);
      logger.info('Notification sent successfully');

      return true;
    } catch (error) {
      logger.error(`Error sending notification: ${error.message}`);
      if (error.stack) {
        logger.debug(error.stack);
      }
      return false;
    }
  }

  /**
   * Send a disaster alert notification
   * @param {Object} disasterInfo - Formatted disaster information
   * @param {string} recipient - Recipient wallet address
   * @returns {Promise<boolean>} Success status
   */
  async sendDisasterAlert(disasterInfo, recipient) {
    if (!recipient) {
      logger.error('No recipient address provided for disaster alert');
      return false;
    }

    const title = '🚨 Disaster Alert';
    const body =
      `${disasterInfo.name}\n\n` +
      `Type: ${disasterInfo.type}\n` +
      `Location: ${disasterInfo.countries}\n` +
      `Status: ${disasterInfo.status}\n` +
      `Date: ${disasterInfo.date}\n\n` +
      `More info: ${disasterInfo.url}`;

    return this.sendNotification({ title, body, recipient });
  }

  /**
   * Cleanup resources
   */
  async cleanup() {
    if (this.user) {
      logger.info('Cleaning up Push Protocol resources');
      this.user = null;
      this.initialized = false;
    }
  }
}

export default PushService;
