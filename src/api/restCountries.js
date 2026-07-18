import { Logger, AppError } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

/**
 * Geopolitics REST API Client Transport Layer
 * Handles remote transactions with automated fallback to local public data maps upon CORS or network failures.
 */
export const RestCountriesAPI = {
  /**
   * Fetches complete geographic data matrices.
   * Dynamically falls back to local capitals.json database if remote servers block the request.
   * @returns {Promise<Array<Object>>} Filtered and verified country details array.
   */
  async fetchAllCapitals() {
    const ctx = CONSTANTS.MODULE_CONTEXTS.API;
    
    // First target: The live REST Countries server endpoint
    const primaryUrl = CONSTANTS.API?.BASE_URL || 'https://restcountries.com/v3.1/all?fields=name,capital,latlng,population,region,flags';
    // Second target fallback: Your local public directory data layer asset
    const fallbackUrl = '/data/capitals.json';

    Logger.info(ctx, `Attempting download tracking matrix from: ${primaryUrl}`);

    try {
      const response = await fetch(primaryUrl, { method: 'GET' });

      if (!response.ok) {
        throw new Error(`Remote stream down. Status boundary metrics code: ${response.status}`);
      }

      const rawPayload = await response.json();
      return this.sanitizePayload(rawPayload);

    } catch (primaryErr) {
      // 🛡️ CORS / Network Failure Triggered: Divert traffic immediately to local data engine!
      Logger.warn(ctx, `Primary endpoint blocked or unreachable (${primaryErr.message}). Engaging backup database layer...`);
      
      try {
        const localResponse = await fetch(fallbackUrl);
        if (!localResponse.ok) {
          throw new Error(`Local file system missing database index mapping at ${fallbackUrl}`);
        }
        
        const localPayload = await localResponse.json();
        Logger.info(ctx, `Local database synchronization complete. Restored tracking entries from backup matrix.`);
        return this.sanitizePayload(localPayload);

      } catch (fallbackErr) {
        throw new AppError(
          'restCountries.js',
          'fetchAllCapitals',
          `All redundant database matrices exhausted. Core network breakdown: ${fallbackErr.message}`,
          'Check local public/data directory layouts or verify structural health of capitals.json formatting rules.'
        );
      }
    }
  },

  /**
   * Cleans up input structural fields to protect the downstream rendering loop.
   */
  sanitizePayload(data) {
    if (!Array.isArray(data)) return [];
    return data.filter(country => 
      country.capital && 
      country.capital.length > 0 && 
      country.latlng && 
      country.latlng.length === 2
    );
  }
};