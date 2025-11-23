import axios from 'axios';
import Logger from '../utils/logger.js';
import config from '../config/index.js';

const logger = new Logger('ReliefWebService');

/**
 * Service for interacting with the ReliefWeb API
 */
class ReliefWebService {
  constructor() {
    this.baseUrl = config.reliefweb.baseUrl;
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Fetch disaster data for a specific country
   * @param {string} country - Country name to filter disasters
   * @param {Object} options - Additional query options
   * @returns {Promise<Object>} Disaster data from ReliefWeb API
   */
  async fetchDisasterData(country, options = {}) {
    const params = {
      'filter[field]': 'country',
      'filter[value]': country,
      limit: options.limit || 10,
      sort: options.sort || 'date:desc',
      ...options,
    };

    try {
      logger.info(`Fetching disaster data for country: ${country}`);
      const response = await this.client.get('/disasters', { params });

      if (config.push.showApiResponse) {
        logger.debug('ReliefWeb API Response:', JSON.stringify(response.data, null, 2));
      }

      logger.info(`Found ${response.data.data?.length || 0} disasters`);
      return response.data;
    } catch (error) {
      logger.error(`Error fetching data from ReliefWeb API: ${error.message}`);

      if (error.response) {
        logger.error(`Response status: ${error.response.status}`);
        logger.error(`Response data: ${JSON.stringify(error.response.data)}`);
      }

      throw new Error(`Failed to fetch disaster data: ${error.message}`);
    }
  }

  /**
   * Get the most recent disaster for a country
   * @param {string} country - Country name
   * @returns {Promise<Object|null>} Most recent disaster or null
   */
  async getLatestDisaster(country) {
    try {
      const data = await this.fetchDisasterData(country, { limit: 1 });
      return data.data && data.data.length > 0 ? data.data[0] : null;
    } catch (error) {
      logger.error(`Error getting latest disaster: ${error.message}`);
      return null;
    }
  }

  /**
   * Format disaster information for notification
   * @param {Object} disaster - Disaster object from API
   * @returns {Object} Formatted disaster information
   */
  formatDisasterInfo(disaster) {
    if (!disaster || !disaster.fields) {
      return null;
    }

    const { fields } = disaster;
    return {
      name: fields.name || 'Unknown disaster',
      date: fields.date?.created || 'Unknown date',
      type: fields.type?.[0]?.name || 'Unknown type',
      status: fields.status || 'Unknown status',
      url: disaster.href || '#',
      countries: fields.country?.map((c) => c.name).join(', ') || 'Unknown location',
    };
  }
}

export default ReliefWebService;
