import { Logger } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

/**
 * HUD Toast Notification Manager
 * Renders temporary feedback items for search failures, warnings, and network status updates.
 */
export const NotificationsUI = {
  container: null,
  displayDurationMs: 4000,

  /**
   * Binds component anchors for notification tracking layers.
   */
  initialize() {
    const ctx = CONSTANTS.MODULE_CONTEXTS.UI;
    Logger.info(ctx, 'Mounting notification hub layer context...');
    this.container = document.getElementById(CONSTANTS.DOM_IDS.NOTIFICATION_CONTAINER);
  },

  /**
   * Enqueues a notification message into the user's viewport layout view.
   * @param {string} message - Descriptive notification body string text.
   * @param {'info'|'warn'|'error'} [type='info'] - Severity variant classification layout type.
   */
  show(message, type = 'info') {
    if (!this.container) {
      Logger.warn(CONSTANTS.MODULE_CONTEXTS.UI, `Suppressed notification display due to missing container element: [${type}] ${message}`);
      return;
    }

    // Build the atomic toast wrapper element structural token
    const toast = document.createElement('div');
    toast.className = `notification-toast toast-${type}`;
    
    // Icon mapping dictionary
    const icons = { info: 'ℹ', warn: '⚠', error: '✕' };
    const icon = icons[type] || '▪';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-text">${message}</span>
    `;

    // Append to live layout tree stack frames
    this.container.appendChild(toast);

    // Trigger visual entering transition frame animations
    requestAnimationFrame(() => {
      toast.classList.add('active');
    });

    // Schedule automated extraction destruction frames smoothly
    setTimeout(() => {
      toast.classList.remove('active');
      toast.classList.add('exit');
      
      // Remove structural node completely from the live layout flow after slide transition finishes
      setTimeout(() => {
        if (toast.parentNode === this.container) {
          this.container.removeChild(toast);
        }
      }, 400);
    }, this.displayDurationMs);
  }
};