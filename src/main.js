import { Logger } from './utils/logger.js';
import { CONSTANTS } from './utils/constants.js';
import { RestCountriesAPI } from './api/restCountries.js';
import { CesiumViewerManager } from './cesium/viewer.js';
import { CesiumGlobeManager } from './cesium/globe.js';
import { CesiumCapitalsManager } from './cesium/capitals.js';
import { CesiumSearchEngine } from './cesium/search.js';
import { CesiumCameraManager } from './cesium/camera.js';
import { CesiumAnimationEngine } from './cesium/animation.js';
import { SearchBarUI } from './ui/searchBar.js';
import { InfoCardUI } from './ui/infoCard.js';
import { LoadingUI } from './ui/loading.js';
import { NotificationsUI } from './ui/notifications.js';

/**
 * Core Application Lifecycle Manager
 * Controls startup sequencing, inter-module event pipelines, and runtime errors.
 */
const AppOrchestrator = {
  viewer: null,
  cachedCountries: [],

  /**
   * Initializes all subsystems sequentially.
   */
  async bootstrap() {
    const ctx = CONSTANTS.MODULE_CONTEXTS.APPLICATION;
    Logger.info(ctx, 'Booting System Orchestration Kernel...');

    try {
      // 1. Warm up DOM tracking overlays and splash layout frameworks
      LoadingUI.initialize();
      NotificationsUI.initialize();
      SearchBarUI.initialize((query) => this.executeSpatialSearch(query));
      InfoCardUI.initialize();

      // 2. Instantiate the core 3D WebGL viewport canvas
      LoadingUI.updateStatus('Initializing WebGL 3D Globe Context...');
      this.viewer = CesiumViewerManager.initialize(CONSTANTS.DOM_IDS.CESIUM_CONTAINER);
      
      // 3. Tailor atmosphere visual parameters
      CesiumGlobeManager.configureAtmosphere(this.viewer);

      // 4. Connect with external REST geography api endpoints
      LoadingUI.updateStatus('Syncing Global Sovereign Nodes...');
      this.cachedCountries = await RestCountriesAPI.fetchAllCapitals();

      // 5. Build point billboards and glowing network lines
      LoadingUI.updateStatus('Plotting Network Matrix Topologies...');
      CesiumCapitalsManager.plotCapitals(this.viewer, this.cachedCountries);

      // 6. Bind interactive cursor pick events for canvas clicking
      this.registerInputPickInteractions();

      // 7. Spin up automated planetary rotation updates
      CesiumAnimationEngine.startRotation(this.viewer);

      // 8. Dissolve splash panels to reveal the interaction dashboard
      LoadingUI.updateStatus('System Online');
      LoadingUI.dismiss();
      NotificationsUI.show('Satellite matrix network telemetry successfully synchronized.', 'info');

    } catch (criticalErr) {
      Logger.error(ctx, `Critical Core Boot Failure: ${criticalErr.message}`);
      LoadingUI.updateStatus('Boot Halted');
      
      const advice = criticalErr.remedyAdvice || 'Verify internet routing tables, or check browser developer console for detailed logs.';
      NotificationsUI.show('Fatal operational fault during initialization sequence.', 'error');
      
      // Render a clean fallback error block if the loading screen gets stuck
      const statusElement = document.getElementById(CONSTANTS.DOM_IDS.LOADING_STATUS);
      if (statusElement) {
        statusElement.innerHTML = `
          <div style="color: #ff3366; margin-top: 15px; font-size: 14px; text-transform: none; max-width: 400px; line-height: 1.4;">
            <strong>Error:</strong> ${criticalErr.message}<br><br>
            <strong>Remedy:</strong> ${advice}
          </div>
        `;
      }
    }
  },

  /**
   * Hooks up standard screen click pick vectors to intersect 3D billboard markers.
   */
  registerInputPickInteractions() {
    const screenSpaceEventHandler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    screenSpaceEventHandler.setInputAction((clickEvent) => {
      // Intersect object meshes passing under the cursor position screen token
      const pickedObject = this.viewer.scene.pick(clickEvent.position);
      
      if (Cesium.defined(pickedObject) && pickedObject.id instanceof Cesium.Entity) {
        const targetEntity = pickedObject.id;
        const metadata = targetEntity.properties?.getValue(new Cesium.JulianDate());

        if (metadata) {
          this.focusGeographicNode(targetEntity, metadata);
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
  },

  /**
   * Executes textual lookups and coordinates flight animations to target items.
   * @param {string} queryText - Raw input value from the search panel.
   */
  executeSpatialSearch(queryText) {
    if (!queryText || queryText.trim() === '') return;

    const matchedEntity = CesiumSearchEngine.findCountryOrCapital(this.viewer, queryText);

    if (matchedEntity) {
      const metadata = matchedEntity.properties.getValue(new Cesium.JulianDate());
      this.focusGeographicNode(matchedEntity, metadata);
    } else {
      NotificationsUI.show(`No operational matrix index found for: "${queryText}"`, 'warn');
    }
  },

  /**
   * Halts rotation, targets the camera view matrix, and updates the demographics card.
   * @param {Cesium.Entity} entity - Live target geometry node.
   * @param {Object} metadata - Core geographic attributes.
   */
  focusGeographicNode(entity, metadata) {
    // Stop continuous background rotation to give the flight controller focus
    CesiumAnimationEngine.stopRotation();

    const positionVector = entity.position.getValue(new Cesium.JulianDate());
    
    CesiumCameraManager.flyToTarget(this.viewer, positionVector, () => {
      // Re-engage continuous spin frame ticks relative to the newly updated target vector position coordinate baseline
      CesiumAnimationEngine.startRotation(this.viewer);
    });

    // Populate glassmorphism HUD panel properties
    InfoCardUI.updateAndShow(metadata);
  }
};

// Initialize app when DOM parsing completes
window.addEventListener('DOMContentLoaded', () => {
  AppOrchestrator.bootstrap();
});