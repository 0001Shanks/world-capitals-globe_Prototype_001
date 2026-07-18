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

const AppOrchestrator = {
  viewer: null,
  cachedCountries: [],

  async bootstrap() {
    window.CESIUM_BASE_URL = '/assets/cesium/';

    const ctx = CONSTANTS.MODULE_CONTEXTS.APPLICATION;
    Logger.info(ctx, 'Booting System Orchestration Kernel via app.js...');

    try {
      LoadingUI.initialize();
      NotificationsUI.initialize();
      SearchBarUI.initialize((query) => this.executeSpatialSearch(query));
      InfoCardUI.initialize();

      LoadingUI.updateStatus('Initializing WebGL 3D Globe Context...');
      this.viewer = CesiumViewerManager.initialize(CONSTANTS.DOM_IDS.CESIUM_CONTAINER);
      
      CesiumGlobeManager.configureAtmosphere(this.viewer);

      LoadingUI.updateStatus('Syncing Global Sovereign Nodes...');
      this.cachedCountries = await RestCountriesAPI.fetchAllCapitals();

      LoadingUI.updateStatus('Plotting Network Matrix Topologies...');
      CesiumCapitalsManager.plotCapitals(this.viewer, this.cachedCountries);

      this.registerInputPickInteractions();
      CesiumAnimationEngine.startRotation(this.viewer);

      LoadingUI.updateStatus('System Online');
      LoadingUI.dismiss();
      NotificationsUI.show('Satellite matrix network telemetry successfully synchronized.', 'info');

    } catch (criticalErr) {
      Logger.error(ctx, `Critical Core Boot Failure: ${criticalErr.message}`);
      LoadingUI.updateStatus('Boot Halted');
      
      const advice = criticalErr.remedyAdvice || 'Verify internet routing tables or check the browser console.';
      NotificationsUI.show('Fatal operational fault during initialization sequence.', 'error');
      
      const statusElement = document.getElementById(CONSTANTS.DOM_IDS.LOADING_STATUS);
      if (statusElement) {
        statusElement.innerHTML = `
          <div style="color: #ff3366; margin-top: 15px; font-size: 14px; max-width: 400px; line-height: 1.4;">
            <strong>Error:</strong> ${criticalErr.message}<br><br>
            <strong>Remedy:</strong> ${advice}
          </div>
        `;
      }
    }
  },

  registerInputPickInteractions() {
  const ctx = CONSTANTS.MODULE_CONTEXTS?.APPLICATION || 'Application';
  
  try {
    if (!this.viewer) return;

    // Initialize the standard screen space event handler
    const handler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);

    handler.setInputAction((clickEvent) => {
      try {
        // Safe check for coordinate click events
        if (!clickEvent || !clickEvent.position) return;

        const pickedObject = this.viewer.scene.pick(clickEvent.position);
        
        // Ensure the object picked is valid and has properties defined
        if (Cesium.defined(pickedObject) && pickedObject.id) {
          const entity = pickedObject.id;
          
          // Safely access properties injected from our fallback/live array
          const countryData = entity.properties?.getValue 
            ? entity.properties.getValue(Cesium.JulianDate.now()) 
            : entity.properties;

          if (countryData) {
            // Update your InfoCardUI context safe layer here
            if (typeof InfoCardUI !== 'undefined' && InfoCardUI.update) {
              InfoCardUI.update(countryData);
            }
          }
        }
      } catch (clickErr) {
        Logger.warn(ctx, `Interaction picking vector resolution trace anomaly: ${clickErr.message}`);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

  } catch (initErr) {
    Logger.error(ctx, `Failed initializing entry picking system layer: ${initErr.message}`);
    // Do not throw the error out of the method, so the boot can keep moving forward!
  }
},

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

  focusGeographicNode(entity, metadata) {
    CesiumAnimationEngine.stopRotation();
    const positionVector = entity.position.getValue(new Cesium.JulianDate());
    
    CesiumCameraManager.flyToTarget(this.viewer, positionVector, () => {
      CesiumAnimationEngine.startRotation(this.viewer);
    });

    InfoCardUI.updateAndShow(metadata);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  AppOrchestrator.bootstrap();
});