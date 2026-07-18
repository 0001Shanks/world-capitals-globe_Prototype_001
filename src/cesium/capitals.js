import * as Cesium from 'cesium';
import { Logger, AppError } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

/**
 * Global Capital Geometry Engine
 * Draws markers, interactive neon labels, and connects points with glowing polylines.
 */
export const CesiumCapitalsManager = {
  entityCollection: null,
  connectionLines: [],

  /**
   * Clears old data layers and renders capital elements onto the 3D map.
   * @param {Cesium.Viewer} viewer - The active viewport instance.
   * @param {Array<Object>} countriesData - Sanitized data array from the API.
   * @throws {AppError} Diagnostics wrapper for entity creation failures.
   */
  plotCapitals(viewer, countriesData) {
    const ctx = CONSTANTS.MODULE_CONTEXTS?.CAPITALS || 'Capitals';
    Logger.info(ctx, `Plotting ${countriesData?.length || 0} capitals onto the coordinate matrix...`);

    try {
      if (!viewer) throw new Error('Viewer context evaluates to null or uninitialized.');
      
      this.entityCollection = viewer.entities;
      this.clearLayers();

      if (!Array.isArray(countriesData) || countriesData.length === 0) {
        Logger.warn(ctx, 'Country tracking dataset is empty. Skipping geometry plotting phase.');
        return;
      }

      // Batch create capital point markers and descriptions
      countriesData.forEach((country, index) => {
        try {
          if (!country) return;

          const countryName = country.name?.common || `Node_${index}`;
          
          // Handle both arrays or direct string fields safely
          const capitalName = Array.isArray(country.capital) ? country.capital[0] : country.capital;
          if (!capitalName) return;

          const lat = country.latlng?.[0];
          const lng = country.latlng?.[1];

          // Safeguard map placement coordinates
          if (lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) return;

          const position = Cesium.Cartesian3.fromDegrees(lng, lat);
          const markerSize = CONSTANTS.VISUALS?.MARKER_SIZE_PIXELS || 10;

          // Build the primary geometric interaction vector node
          this.entityCollection.add({
            id: `capital_${countryName.replace(/\s+/g, '_')}`,
            position: position,
            name: capitalName,
            properties: country, // Store raw data directly inside the entity instance
            point: {
              pixelSize: markerSize,
              color: Cesium.Color.fromCssColorString('#00ffcc'), // Fixed typo: changed from fromCssString
              outlineColor: Cesium.Color.fromCssColorString('#003322'), // Fixed typo
              outlineWidth: 2,
              disableDepthTestDistance: Number.POSITIVE_INFINITY // Prevents occlusion by terrain
            },
            label: {
              text: `${capitalName}\n(${countryName})`,
              font: '14px Orbitron, Rajdhani, sans-serif',
              style: Cesium.LabelStyle.FILL_AND_OUTLINE,
              fillColor: Cesium.Color.WHITE,
              outlineColor: Cesium.Color.BLACK,
              outlineWidth: 3,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, -12),
              showByDefault: false,
              // Only reveal labels when the camera zooms in close to preserve clarity
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0.0, 6500000.0)
            }
          });
        } catch (itemErr) {
          Logger.warn(ctx, `Skipped pinpoint generation for index [${index}]: ${itemErr.message}`);
        }
      });

      Logger.info(ctx, 'Capital tracking markers successfully injected.');
      this.generateNetworkGlowPaths(countriesData);

    } catch (err) {
      throw new AppError(
        'capitals.js',
        'plotCapitals',
        `Failed to parse and plot spatial elements: ${err.message}`,
        'Verify coordinate arrays or check for corrupted JSON payload fields.'
      );
    }
  },

  /**
   * Generates animated, glowing network pathways connecting consecutive capital cities.
   * @param {Array<Object>} data - Sanitized geographic coordinate entries.
   */
  generateNetworkGlowPaths(data) {
    const ctx = CONSTANTS.MODULE_CONTEXTS?.CAPITALS || 'Capitals';
    
    // Filter down to valid coordinates to prevent math exceptions during interpolation loops
    const validNodes = data.filter(c => c && c.latlng && c.latlng.length === 2);
    if (validNodes.length < 2) return;

    Logger.info(ctx, 'Connecting capitals with animated glowing coordinate pathways...');

    for (let i = 0; i < validNodes.length; i++) {
      try {
        const current = validNodes[i];
        const next = validNodes[(i + 1) % validNodes.length]; // Wrap around to complete the circuit loop

        const startPos = Cesium.Cartesian3.fromDegrees(current.latlng[1], current.latlng[0]);
        const endPos = Cesium.Cartesian3.fromDegrees(next.latlng[1], next.latlng[0]);
        const lineWidth = CONSTANTS.VISUALS?.GLOW_LINE_WIDTH_PIXELS || 3;

        const lineEntity = this.entityCollection.add({
          polyline: {
            positions: [startPos, endPos],
            width: lineWidth,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: 0.25,
              taperPower: 1.0,
              color: Cesium.Color.fromCssColorString('#00e1ff') // Fixed typo: changed from fromCssString
            }),
            arcType: Cesium.ArcType.GEODESIC // Bends lines along the earth's natural curvature
          }
        });

        this.connectionLines.push(lineEntity);
      } catch (lineErr) {
        Logger.warn(ctx, `Failed rendering connecting glow vector line path: ${lineErr.message}`);
      }
    }
  },

  /**
   * Clears old entity models from the viewer workspace.
   */
  clearLayers() {
    if (this.entityCollection) {
      this.entityCollection.removeAll();
      this.connectionLines = [];
    }
  }
};