/**
 * Global Application Constants
 * Consolidates configuration options, magic numbers, and visual telemetry rules.
 */
export const CONSTANTS = {
  MODULE_CONTEXTS: {
    MAIN: 'Main',
    APP: 'App',
    LOGGER: 'Logger',
    CONFIG: 'Config',
    VIEWER: 'Viewer',
    GLOBE: 'Globe',
    CAPITALS: 'Capitals',
    SEARCH: 'Search',
    CAMERA: 'Camera',
    ANIMATION: 'Animation',
    API: 'API',
    UI: 'UI'
  },
  
  API: {
    BASE_URL: 'https://restcountries.com/v3.1/all?fields=name,capital,latlng,population,region,flags',
    FIELDS: 'name,capital,latlng,population,region,flags',
    TIMEOUT_MS: 12000,
    RETRY_COUNT: 2
  },

  ANIMATION: {
    ROTATION_SPEED_RAD_PER_SEC: 0.003, // Controls continuous Earth spinning velocity
    FLIGHT_DURATION_SEC: 3.5
  },

  VISUALS: {
    MARKER_SIZE_PIXELS: 10,
    GLOW_LINE_WIDTH_PIXELS: 3,
    DEFAULT_CAMERA_ALTITUDE_METERS: 9000000, // Extent of fly-to framing height
    HIGHLIGHT_CAMERA_ALTITUDE_METERS: 2500000
  },

  DOM_IDS: {
    CESIUM_CONTAINER: 'cesiumContainer',
    LOADING_OVERLAY: 'loadingOverlay',
    LOADING_STATUS: 'loadingStatus',
    UI_OVERLAY: 'uiOverlay',
    SEARCH_FORM: 'searchForm',
    SEARCH_INPUT: 'searchInput',
    CLEAR_SEARCH_BTN: 'clearSearchBtn',
    INFO_CARD: 'infoCard',
    CLOSE_INFO_CARD_BTN: 'closeInfoCardBtn',
    NOTIFICATION_CONTAINER: 'notificationContainer',
    
    // Info panel structural items
    INFO_FLAG: 'infoFlag',
    INFO_COUNTRY: 'infoCountryName',
    INFO_CAPITAL: 'infoCapitalName',
    INFO_REGION: 'infoRegion',
    INFO_POPULATION: 'infoPopulation',
    INFO_LATITUDE: 'infoLatitude',
    INFO_LONGITUDE: 'infoLongitude'
  }
};