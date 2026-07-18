import { Logger } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

/**
 * Global Boot Loading Screen Overlay Manager
 * Updates processing checkpoints and handles system disclosure animations.
 */
export const LoadingUI = {
  overlay: null,
  statusText: null,
  uiContainer: null,

  /**
   * Binds component anchors for screen control layouts.
   */
  initialize() {
    const ctx = CONSTANTS.MODULE_CONTEXTS.UI;
    Logger.info(ctx, 'Caching core loading backdrop components...');

    this.overlay = document.getElementById(CONSTANTS.DOM_IDS.LOADING_OVERLAY);
    this.statusText = document.getElementById(CONSTANTS.DOM_IDS.LOADING_STATUS);
    this.uiContainer = document.getElementById(CONSTANTS.DOM_IDS.UI_OVERLAY);
  },

  /**
   * Appends specific subsystem textual updates to the active loader tracking message.
   * @param {string} statusMessage - Descriptive task string (e.g. 'Syncing API Nodes').
   */
  updateStatus(statusMessage) {
    if (this.statusText) {
      this.statusText.textContent = statusMessage;
      Logger.info(CONSTANTS.MODULE_CONTEXTS.UI, `Status Update: ${statusMessage}`);
    }
  },

  /**
   * Fades out tracking frames and reveals the primary interaction cockpit workspace layer.
   */
  dismiss() {
    const ctx = CONSTANTS.MODULE_CONTEXTS.UI;
    Logger.info(ctx, 'Decompressing core runtime. Dismissing splash screen panels...');

    if (this.overlay) {
      this.overlay.classList.add('fade-out');
      
      // Delay complete structural removal from layout stream to protect fading transitions
      setTimeout(() => {
        this.overlay.classList.add('hidden');
        if (this.uiContainer) {
          this.uiContainer.classList.remove('hidden');
        }
        Logger.info(ctx, 'Main interaction HUD layers are now live.');
      }, 800);
    }
  }
};