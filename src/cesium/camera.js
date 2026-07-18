import * as Cesium from 'cesium';
import { Logger, AppError } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

/**
 * Camera Flight Navigation System
 * Manages high-performance 3D flight trajectories and spatial viewpoint adjustments.
 */
export const CesiumCameraManager = {
  /**
   * Flies the camera smoothly to a targeted 3D vector location.
   * @param {Cesium.Viewer} viewer - The active viewport framework manager.
   * @param {Cesium.Cartesian3} destinationCartesian - The target spatial coordinate node.
   * @param {function} [onCompleteCallback] - Optional logic to trigger upon flight termination.
   * @throws {AppError} Diagnostics wrapper tracking flight telemetry exceptions.
   */
  flyToTarget(viewer, destinationCartesian, onCompleteCallback) {
    const ctx = CONSTANTS.MODULE_CONTEXTS.CAMERA;
    Logger.info(ctx, 'Calculating optimal 3D flight path trajectory...');

    try {
      if (!viewer || !viewer.camera) {
        throw new Error('Target viewer navigation layer is uninitialized or absent.');
      }

      if (!destinationCartesian) {
        throw new Error('Destination positioning vector evaluates to null or undefined.');
      }

      // Convert spatial position to cartographic tracking data to adjust camera altitude safely
      const cartographicPos = Cesium.Cartographic.fromCartesian(destinationCartesian);
      const targetDestination = Cesium.Cartesian3.fromRadians(
        cartographicPos.longitude,
        cartographicPos.latitude,
        CONSTANTS.VISUALS.HIGHLIGHT_CAMERA_ALTITUDE_METERS
      );

      // Trigger the 3D viewport cinematic interpolation
      viewer.camera.flyTo({
        destination: targetDestination,
        orientation: {
          heading: Cesium.Math.toRadians(0.0), // Point north
          pitch: Cesium.Math.toRadians(-75.0), // Look down at a dramatic sharp angle
          roll: 0.0
        },
        duration: CONSTANTS.ANIMATION.FLIGHT_DURATION_SEC,
        easingFunction: Cesium.EasingFunction.QUADRATIC_IN_OUT,
        complete: () => {
          Logger.info(ctx, 'Flight trajectory completed successfully.');
          if (typeof onCompleteCallback === 'function') {
            onCompleteCallback();
          }
        }
      });
    } catch (err) {
      throw new AppError(
        'camera.js',
        'flyToTarget',
        `Flight control system failed to execute trajectory calculation: ${err.message}`,
        'Check coordinate precision parameters, or verify engine canvas focus status.'
      );
    }
  }
};