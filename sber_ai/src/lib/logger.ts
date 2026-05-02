/**
 * Simple production-ready logger for the application.
 */
type LogLevel = 'info' | 'warn' | 'error' | 'debug';

class Logger {
  private static formatMessage(level: LogLevel, message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    const context = data ? ` | Data: ${JSON.stringify(data)}` : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${context}`;
  }

  static info(message: string, data?: unknown) {
    console.info(this.formatMessage('info', message, data));
  }

  static warn(message: string, data?: unknown) {
    console.warn(this.formatMessage('warn', message, data));
  }

  static error(message: string, error?: Error | unknown) {
    const stack = error instanceof Error ? `\nStack: ${error.stack}` : '';
    console.error(this.formatMessage('error', message, error) + stack);
  }

  static debug(message: string, data?: unknown) {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(this.formatMessage('debug', message, data));
    }
  }
}

export default Logger;
