import { Validator } from './validator.js';

/**
 * Global Shared Helper Utilities
 * Pure functions processing visual formatting, numbers, and data transformations.
 */
export const Helpers = {
  /**
   * Formats a raw number into a readable, localized population string.
   * @param {number|string} count - Raw quantity count value.
   * @returns {string} Comma-separated or localized population string.
   */
  formatPopulation(count) {
    if (!Validator.isDefined(count) || isNaN(Number(count))) {
      return 'Unknown';
    }
    return new Intl.NumberFormat().format(Number(count));
  },

  /**
   * Safely formats and limits coordinate decimals for precision display.
   * @param {number} coordinate - Latitude or Longitude raw value.
   * @returns {string} Formatted coordinate string fixed to 4 decimal places.
   */
  formatCoordinate(coordinate) {
    if (!Validator.isDefined(coordinate) || isNaN(Number(coordinate))) {
      return '0.0000';
    }
    return Number(coordinate).toFixed(4);
  },

  /**
   * Safely returns a fallback string if the target property is missing.
   * @param {string} value - Direct structural string attribute.
   * @param {string} [fallback='Not Available'] - Desired visual replacement.
   * @returns {string} Sanitized text presentation string.
   */
  getSafeString(value, fallback = 'Not Available') {
    return Validator.isDefined(value) && String(value).trim() !== '' ? String(value) : fallback;
  }
};