import { AppError } from './logger.js';
import { CONSTANTS } from './constants.js';

/**
 * Global Application Validation Utility
 * Guarantees schema type safety, structural checks, and null defenses.
 */
export const Validator = {
  /**
   * Safe check to verify a value is fully defined and not null.
   * @param {*} value - The target instance to check.
   * @returns {boolean} True if defined and valid.
   */
  isDefined(value) {
    return value !== undefined && value !== null;
  },

  /**
   * Validates country objects arriving from external API structures.
   * @param {Object} country - The raw country object from REST Countries API.
   * @param {string} locationContext - Descriptive identifier tracking the parent call context.
   * @returns {boolean} Returns true if object matches essential telemetry constraints.
   * @throws {AppError} Detailed validation failure metrics.
   */
  validateCountryData(country, locationContext) {
    const contextStr = CONSTANTS.MODULE_CONTEXTS.VALIDATOR || 'Validator';
    
    if (!this.isDefined(country)) {
      throw new AppError(
        'validator.js',
        `validateCountryData [Context: ${locationContext}]`,
        'Target country payload object evaluates to null or undefined.',
        'Verify upstream iterator parameters or network array maps.'
      );
    }

    // Check common nested structures from REST Countries payload
    const hasCommonName = country.name && typeof country.name.common === 'string';
    const hasCapital = Array.isArray(country.capital) && country.capital.length > 0;
    const hasLatLng = country.latlng && Array.isArray(country.latlng) && country.latlng.length >= 2;

    if (!hasCommonName || !hasCapital || !hasLatLng) {
      throw new AppError(
        'validator.js',
        `validateCountryData [Country: ${country?.name?.common || 'Unknown'}]`,
        'Missing core fields (name.common, capital array, or latlng coordinates).',
        'Check API schema filter queries or update spatial extractor rules.'
      );
    }

    return true;
  },

  /**
   * Validates and parses search input query values safely.
   * @param {string} query - The raw input string from the user.
   * @returns {string} Fully trimmed, sanitized string query.
   */
  sanitizeSearchQuery(query) {
    if (!this.isDefined(query) || typeof query !== 'string') {
      return '';
    }
    // Remove potential script injection markup or malicious tokens
    return query.replace(/[<>]/g, '').trim();
  }
};