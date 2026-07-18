import * as Cesium from 'cesium';
import { Logger, AppError } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';
import { CesiumConfig } from '../config/cesiumConfig.js';

/**
 * Cesium 3D Viewport Core Subsystem
 * Manages construction, low-level render hooks, and canvas viewport lifetimes.
 */
export const CesiumViewerManager = {
  viewer: null,

  /**
   * Initializes the Cesium 3D container context on the DOM.
   * @param {string} containerId - The targeted DOM element id binding the element canvas.
   * @returns {Cesium.Viewer} Active instance of the initialized viewport window.
   * @throws {AppError} Detailed structural exception metrics wrapper.
   */
  initialize(containerId) {
    const ctx = CONSTANTS.MODULE_CONTEXTS.VIEWER;
    Logger.info(ctx, 'Initializing Cesium Viewer platform canvas window...');

    try {
      const containerElement = document.getElementById(containerId);
      if (!containerElement) {
        throw new Error(`Target container DOM element with ID "${containerId}" could not be located.`);
      }

      // Grabs options and sets up the Ion Access Token seamlessly
      const options = CesiumConfig.getViewerOptions();
      
      // Instantiate the WebGL 3D Globe context engine
      this.viewer = new Cesium.Viewer(containerId, options);

      // Disable default stock lighting and atmospheric shadow rendering overhead to keep a dark futuristic aesthetic
      this.viewer.scene.globe.enableLighting = false;
      this.viewer.scene.highDynamicRange = true;
      
      // Style canvas backdrop depth color layer fields
      this.viewer.scene.backgroundColor = Cesium.Color.BLACK;

      // Clean up the UI layout by safely hiding the default bottom-row branding credits text container
      if (this.viewer.cesiumWidget.creditContainer) {
        this.viewer.cesiumWidget.creditContainer.style.display = 'none';
      }

      Logger.info(ctx, 'Cesium Viewer system runtime successfully mounted.');
      return this.viewer;
    } catch (err) {
      throw new AppError(
        'viewer.js',
        'initialize',
        `Critical exception during core 3D WebGL context configuration: ${err.message}`,
        'Ensure your browser supports WebGL 2, check graphics card driver updates, or verify script dependency tags layout.'
      );
    }
  },

  /**
   * Safe access hook returning the active viewer state instance.
   * @returns {Cesium.Viewer} Active target context map.
   */
  getViewer() {
    if (!this.viewer) {
      Logger.warn(CONSTANTS.MODULE_CONTEXTS.VIEWER, 'Requested viewer instance pointer prior to system configuration runtime initialization.');
    }
    return this.viewer;
  }
};