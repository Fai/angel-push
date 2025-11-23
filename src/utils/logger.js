/**
 * Simple logger utility with different log levels
 */
class Logger {
  constructor(context = 'App') {
    this.context = context;
  }

  _formatMessage(level, message) {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] [${this.context}] ${message}`;
  }

  info(message, ...args) {
    console.log(this._formatMessage('INFO', message), ...args);
  }

  error(message, ...args) {
    console.error(this._formatMessage('ERROR', message), ...args);
  }

  warn(message, ...args) {
    console.warn(this._formatMessage('WARN', message), ...args);
  }

  debug(message, ...args) {
    if (process.env.DEBUG === 'true') {
      console.debug(this._formatMessage('DEBUG', message), ...args);
    }
  }
}

export default Logger;
