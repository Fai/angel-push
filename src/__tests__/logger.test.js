import Logger from '../utils/logger.js';

describe('Logger', () => {
  let logger;
  let consoleSpy;

  beforeEach(() => {
    logger = new Logger('TestContext');
    consoleSpy = {
      log: jest.spyOn(console, 'log').mockImplementation(),
      error: jest.spyOn(console, 'error').mockImplementation(),
      warn: jest.spyOn(console, 'warn').mockImplementation(),
      debug: jest.spyOn(console, 'debug').mockImplementation(),
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('should create logger with context', () => {
    expect(logger.context).toBe('TestContext');
  });

  test('should log info messages', () => {
    logger.info('Test message');
    expect(consoleSpy.log).toHaveBeenCalled();
    expect(consoleSpy.log.mock.calls[0][0]).toContain('[INFO]');
    expect(consoleSpy.log.mock.calls[0][0]).toContain('[TestContext]');
    expect(consoleSpy.log.mock.calls[0][0]).toContain('Test message');
  });

  test('should log error messages', () => {
    logger.error('Error message');
    expect(consoleSpy.error).toHaveBeenCalled();
    expect(consoleSpy.error.mock.calls[0][0]).toContain('[ERROR]');
    expect(consoleSpy.error.mock.calls[0][0]).toContain('Error message');
  });

  test('should log warning messages', () => {
    logger.warn('Warning message');
    expect(consoleSpy.warn).toHaveBeenCalled();
    expect(consoleSpy.warn.mock.calls[0][0]).toContain('[WARN]');
    expect(consoleSpy.warn.mock.calls[0][0]).toContain('Warning message');
  });

  test('should only log debug when DEBUG is true', () => {
    const originalDebug = process.env.DEBUG;

    process.env.DEBUG = 'false';
    logger.debug('Debug message');
    expect(consoleSpy.debug).not.toHaveBeenCalled();

    process.env.DEBUG = 'true';
    logger.debug('Debug message');
    expect(consoleSpy.debug).toHaveBeenCalled();

    process.env.DEBUG = originalDebug;
  });

  test('should include timestamp in formatted message', () => {
    logger.info('Test');
    const loggedMessage = consoleSpy.log.mock.calls[0][0];
    expect(loggedMessage).toMatch(/\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\]/);
  });
});
