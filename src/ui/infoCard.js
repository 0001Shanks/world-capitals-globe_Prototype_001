import { Logger } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';
import { Helpers } from '../utils/helpers.js';

/**
 * UI Demographic Info Card Component
 * Binds geographic metadata fields to the glassmorphism display template.
 */
export const InfoCardUI = {
  cardPanel: null,
  flagImg: null,
  countryTxt: null,
  capitalTxt: null,
  regionTxt: null,
  populationTxt: null,
  latTxt: null,
  lngTxt: null,
  closeBtn: null,

  /**
   * Caches component references and hooks clean exit transitions.
   */
  initialize() {
    const ctx = CONSTANTS.MODULE_CONTEXTS.UI;
    Logger.info(ctx, 'Mounting info card display elements...');

    this.cardPanel = document.getElementById(CONSTANTS.DOM_IDS.INFO_CARD);
    this.flagImg = document.getElementById(CONSTANTS.DOM_IDS.INFO_FLAG);
    this.countryTxt = document.getElementById(CONSTANTS.DOM_IDS.INFO_COUNTRY);
    this.capitalTxt = document.getElementById(CONSTANTS.DOM_IDS.INFO_CAPITAL);
    this.regionTxt = document.getElementById(CONSTANTS.DOM_IDS.INFO_REGION);
    this.populationTxt = document.getElementById(CONSTANTS.DOM_IDS.INFO_POPULATION);
    this.latTxt = document.getElementById(CONSTANTS.DOM_IDS.INFO_LATITUDE);
    this.lngTxt = document.getElementById(CONSTANTS.DOM_IDS.INFO_LONGITUDE);
    this.closeBtn = document.getElementById(CONSTANTS.DOM_IDS.CLOSE_INFO_CARD_BTN);

    if (!this.cardPanel) {
      Logger.warn(ctx, 'InfoCard UI element binding context could not be located on the DOM.');
      return;
    }

    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.hideCard());
    }
  },

  /**
   * Injects structural payload metrics and slides the layout view panel forward.
   * @param {Object} countryData - Raw metadata payload from the active entity.
   */
  updateAndShow(countryData) {
    if (!this.cardPanel) return;

    // Map properties safely using fallbacks to protect against null strings
    const countryName = Helpers.getSafeString(countryData.name?.common, 'Unknown Nation');
    const capitalName = Helpers.getSafeString(countryData.capital?.[0], 'Unknown Capital');
    const regionName = Helpers.getSafeString(countryData.region, 'Unknown Region');
    const populationCount = Helpers.formatPopulation(countryData.population);
    
    const latVal = Helpers.formatCoordinate(countryData.latlng?.[0]);
    const lngVal = Helpers.formatCoordinate(countryData.latlng?.[1]);

    // Handle flag image mapping safely
    if (countryData.flags && (countryData.flags.png || countryData.flags.svg)) {
      this.flagImg.src = countryData.flags.svg || countryData.flags.png;
      this.flagImg.alt = `${countryName} Flag Image`;
      this.flagImg.classList.remove('hidden');
    } else {
      this.flagImg.classList.add('hidden');
    }

    // Direct text property assignment strings
    this.countryTxt.textContent = countryName;
    this.capitalTxt.textContent = capitalName;
    this.regionTxt.textContent = regionName;
    this.populationTxt.textContent = populationCount;
    this.latTxt.textContent = latVal;
    this.lngTxt.textContent = lngVal;

    // Slide out panel view visibility configuration updates
    this.cardPanel.classList.remove('hidden');
  },

  /**
   * Retracts the info panel overlay from active screen focus viewports.
   */
  hideCard() {
    if (this.cardPanel) {
      this.cardPanel.classList.add('hidden');
    }
  }
};