import * as Cesium from 'cesium';
import { Logger, AppError } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

/**
 * Continuous Planetary Rotation Subsystem
 * Couples planetary spinning mechanics with viewer frame render ticks.
 */
export const CesiumAnimationEngine = {
  removeListenerHook: null,
  isRotating: false,
  lastTimestamp: 0,

  /**
   * Starts continuous planetary rotation along the Earth's Z-axis.
   * @param {Cesium.Viewer} viewer - The active viewport framework instance.
   * @throws {AppError} Configuration tracking layer exception.
   */
  startRotation(viewer) {
    const ctx = CONSTANTS.MODULE_CONTEXTS.ANIMATION;
    
    if (this.isRotating) {
      Logger.warn(ctx, 'Rotation request ignored: animation engine is already running.');
      return;
    }

    Logger.info(ctx, 'Engaging continuous planetary spin sequence...');

    try {
      if (!viewer || !viewer.clock || !viewer.scene) {
        throw new Error('Viewer clock or scene reference is uninitialized.');
      }

      this.lastTimestamp = performance.now();
      this.isRotating = true;

      // Event handler triggered before every render frame pass
      const updateRotation = () => {
        if (!this.isRotating) return;

        const now = performance.now();
        const deltaSec = (now - this.lastTimestamp) / 1000.0;
        this.lastTimestamp = now;

        // Skip frame calculations if the user is interacting with the globe directly
        const cameraController = viewer.scene.screenSpaceCameraController;
        if (cameraController.isDestroyed() || viewer.scene.camera.working) {
          return;
        }

        // Spin calculation
        const angleChange = CONSTANTS.ANIMATION.ROTATION_SPEED_RAD_PER_SEC * deltaSec;
        viewer.camera.rotate(Cesium.Cartesian3.UNIT_Z, angleChange);
      };

      // Bind callback hook directly to Cesium's post-render frame loop
      this.removeListenerHook = viewer.scene.postRender.addEventListener(updateRotation);
      Logger.info(ctx, 'Rotation update loop successfully bound.');

    } catch (err) {
      this.isRotating = false;
      throw new AppError(
        'animation.js',
        'startRotation',
        `Failed to bind post-render planetary cycle frames: ${err.message}`,
        'Verify hardware canvas frame update state metrics, or clear system listeners.'
      );
    }
  },

  /**
   * Suspends planetary spin calculations safely.
   */
  stopRotation() {
    const ctx = CONSTANTS.MODULE_CONTEXTS.ANIMATION;
    if (this.isRotating) {
      Logger.info(ctx, 'Halting planetary rotation cycle...');
      this.isRotating = false;
    }
  }
};