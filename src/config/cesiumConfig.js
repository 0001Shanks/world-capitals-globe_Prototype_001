import { CONSTANTS } from '../utils/constants.js';

/**
 * CesiumJS Runtime Configuration
 * Exposes core construction parameters and visual initialization states.
 */
export const CesiumConfig = {
  /**
   * Generates production-ready initialization settings for the Cesium Viewer.
   * Disables unnecessary stock widgets to match a custom dark UI theme.
   * @returns {Object} Configuration object matching Cesium.Viewer options schema.
   */
  getViewerOptions() {
    // 🔑 PASTE YOUR CESIUM ION ACCESS TOKEN RIGHT HERE
    if (window.Cesium) {
      window.Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJkNjZjMmE1ZC0yOGJiLTRjOGItYjQ0Ni01ZmVjOGM3M2E1ZjciLCJpZCI6NDU2MTkwLCJzdWIiOiJzc3MxMTJzcyIsImlzcyI6Imh0dHBzOi8vYXBpLmNlc2l1bS5jb20iLCJhdWQiOiJXb3JsZCBDYXBpdGFscyBHbG9iZSIsImlhdCI6MTc4NDAwODc5MX0.gQwXjXwr2eca3WLKsbwmrwMRAc82JZ6mD_Ak2wjCI5Q';
    }

    return {
      animation: false,               // Disables bottom-left clock controller widget
      timeline: false,                // Disables bottom timeline scrub controller
      baseLayerPicker: false,         // Disables default base layer selector widget
      fullscreenButton: false,        // Disables stock bottom-right full-screen trigger
      geocoder: false,                // Disables default absolute address geocoder engine
      homeButton: false,              // Disables default initial home camera reset button
      infoBox: false,                 // Disables default stock HTML info overlay window
      sceneModePicker: false,         // Disables 2D/3D toggle tool widget
      selectionIndicator: false,      // Disables stock green bracket focus ring selection layer
      navigationHelpButton: false,    // Disables help questions instructions marker
      navigationInstructionsInitiallyVisible: false,
      scene3DOnly: true,              // Optimizes GPU memory by avoiding 2D map textures allocation
      requestRenderMode: false        // Set to false to support frame-by-frame planetary continuous rotation
    };
  }
};