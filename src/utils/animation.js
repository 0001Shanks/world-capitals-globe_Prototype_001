import { Logger } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

export const CesiumAnimationEngine = {
  /**
   * Starts a subtle, continuous global rotation of the camera view context.
   * @param {Cesium.Viewer} viewer - The active viewport instance.
   */
  startRotation(viewer) {
    const ctx = CONSTANTS.MODULE_CONTEXTS?.ANIMATION || 'Animation';

    try {
      if (!viewer || !viewer.scene || !viewer.camera) {
        Logger.warn(ctx, 'Animation engine skipped: Scene canvas framework not fully active.');
        return;
      }

      Logger.info(ctx, 'Initiating cinematic structural globe rotation layer...');

      // Calculate the explicit rotation increment metric safely
      const rotationSpeedRadiansPerFrame = 0.0005; 

      // Connect straight into Cesium's native pre-render frame loop event stack
      viewer.scene.preRender.addEventListener(() => {
        try {
          // Safeguard frame calculations if viewer or camera instances shift mid-lifecycle
          if (viewer && viewer.camera) {
            viewer.camera.rotate(Cesium.Cartesian3.UNIT_Z, rotationSpeedRadiansPerFrame);
          }
        } catch (frameErr) {
          // Soft-catch frame update tracking exceptions to prevent system crashes
        }
      });

    } catch (err) {
      Logger.error(ctx, `Failed to kick off global rotation systems matrix: ${err.message}`);
    }
  }
};