import { Logger, AppError } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';
import { Validator } from '../utils/validator.js';

/**
 * Spatial Target Index and Search Engine
 * Resolves raw text user inputs to live 3D geometric entities on the globe.
 */
export const CesiumSearchEngine = {
  /**
   * Evaluates text queries against active entity attributes to locate matching positions.
   * @param {Cesium.Viewer} viewer - The active viewport framework manager.
   * @param {string} queryText - The search string typed by the user.
   * @returns {Cesium.Entity|null} The matching entity instance, or null if no match is found.
   * @throws {AppError} Detailed exception analysis for engine faults.
   */
  findCountryOrCapital(viewer, queryText) {
    const ctx = CONSTANTS.MODULE_CONTEXTS.SEARCH;
    const sanitized = Validator.sanitizeSearchQuery(queryText).toLowerCase();

    if (sanitized === '') {
      Logger.warn(ctx, 'Aborted empty search evaluation matrix routine.');
      return null;
    }

    Logger.info(ctx, `Searching index structures for string pattern match: "${sanitized}"`);

    try {
      if (!viewer || !viewer.entities) {
        throw new Error('Target Cesium Viewer framework layer is uninitialized or absent.');
      }

      const entitiesList = viewer.entities.values;
      
      // Iterate through the entities to find a matching country or capital name
      for (let i = 0; i < entitiesList.length; i++) {
        const entity = entitiesList[i];
        const countryMetadata = entity.properties?.getValue(new Cesium.JulianDate());

        if (!countryMetadata) continue; // Skip cosmetic network connection lines

        const countryName = String(countryMetadata.name?.common || '').toLowerCase();
        const capitalName = String(countryMetadata.capital?.[0] || '').toLowerCase();

        if (countryName.includes(sanitized) || capitalName.includes(sanitized)) {
          Logger.info(ctx, `Match successfully indexed: ${countryMetadata.name.common} (${countryMetadata.capital[0]})`);
          return entity;
        }
      }

      Logger.warn(ctx, `No country or capital matching "${queryText}" was found in the data index.`);
      return null;

    } catch (err) {
      throw new AppError(
        'search.js',
        'findCountryOrCapital',
        `Exception processing entity indexing lookup parameters: ${err.message}`,
        'Verify database map layouts or clear the active viewport context before re-indexing.'
      );
    }
  }
};