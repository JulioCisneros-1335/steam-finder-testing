// src/services/SteamCatalogService.js
const { binarySearchSteam } = require('../algorithms/binarySearchSteam');

class SteamCatalogService {
  constructor(apiClient) {
    this.apiClient = apiClient;
  }

  findGameWithDiscount(targetAppId, discountPct = 0, platformFilter = null) {
    if (discountPct < 0 || discountPct > 100) {
      throw new RangeError('El porcentaje de descuento debe estar entre 0 y 100.');
    }

    const catalog = this.apiClient.fetchSortedCatalog();
    const index = binarySearchSteam(catalog, targetAppId);

    if (index === -1) {
      return { found: false, game: null };
    }

    const game = catalog[index];
    if (platformFilter && game.platform !== platformFilter) {
      return { found: false, reason: 'PLATFORM_MISMATCH', game: null };
    }

    const finalPrice = Number((game.price * (1 - discountPct / 100)).toFixed(2));
    return {
      found: true,
      index,
      game: { ...game, finalPrice, discountApplied: discountPct }
    };
  }
}

module.exports = { SteamCatalogService };