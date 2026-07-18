/**
 * Centralized Logging and Diagnostics Engine
 * Provides structured diagnostic outputs optimized for AI debugging agents and human operators.
 */
export class AppError extends Error {
  /**
   * @param {string} file - The source file name where the error occurred.
   * @param {string} functionName - The function or method context.
   * @param {string} reason - Detailed root cause explanation.
   * @param {string} possibleFix - Actionable step to fix the error.
   */
  constructor(file, functionName, reason, possibleFix) {
    super(`[${file} -> ${functionName}] ${reason}`);
    this.name = 'AppError';
    this.file = file;
    this.functionName = functionName;
    this.reason = reason;
    this.possibleFix = possibleFix;
  }

  /**
   * Formats the error into a clean, scannable layout.
   * @returns {string} Formatted error message block.
   */
  getFormattedMessage() {
    return `
=== ERROR DIAGNOSTICS ===
File: ${this.file}
Function: ${this.functionName}
Reason: ${this.reason}
Possible Fix: ${this.possibleFix}
=========================`;
  }
}

export const Logger = {
  /**
   * Logs system information processes.
   * @param {string} context - The active application module (e.g., 'Viewer', 'API').
   * @param {string} message - Informational string describing the operation.
   */
  info(context, message) {
    console.log(`%c[${context}] %c${message}`, 'color: #00ffcc; font-weight: bold;', 'color: #ffffff;');
  },

  /**
   * Logs non-fatal system warnings.
   * @param {string} context - The active application module.
   * @param {string} message - Warning context description.
   */
  warn(context, message) {
    console.warn(`%c[${context} WARNING] %c${message}`, 'color: #ffaa00; font-weight: bold;', 'color: #ffdd99;');
  },

  /**
   * Handles and records fatal or trapped exceptions.
   * @param {AppError|Error} errorInstance - The caught error object.
   */
  error(errorInstance) {
    if (errorInstance instanceof AppError) {
      console.error(errorInstance.getFormattedMessage());
    } else {
      console.error('An unhandled native system error occurred:', errorInstance);
    }
  }
};