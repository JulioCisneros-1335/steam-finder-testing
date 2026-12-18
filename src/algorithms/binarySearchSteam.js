// src/algorithms/binarySearchSteam.js

function binarySearchSteam(catalog, targetAppId) {
  if (!Array.isArray(catalog)) {
    throw new TypeError('Contrato violado: el catálogo debe ser un arreglo de juegos.');
  }
  if (!Number.isInteger(targetAppId) || targetAppId <= 0) {
    throw new TypeError('Contrato violado: targetAppId debe ser un entero positivo.');
  }

  for (let i = 0; i < catalog.length; i++) {
    const game = catalog[i];
    if (!game || !Number.isInteger(game.appId) || game.appId <= 0) {
      throw new TypeError('Contrato violado: cada juego debe tener un appId entero positivo.');
    }
    if (i > 0 && catalog[i].appId <= catalog[i - 1].appId) {
      throw new Error('Contrato violado: el catálogo debe estar ordenado estrictamente por appId.');
    }
  }

  let low = 0;
  let high = catalog.length - 1;
  let foundIndex = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const currentId = catalog[mid].appId;

    if (currentId === targetAppId) {
      foundIndex = mid;
      break;
    } else if (currentId < targetAppId) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  const validPostcondition =
    foundIndex === -1 ||
    (foundIndex >= 0 && foundIndex < catalog.length && catalog[foundIndex].appId === targetAppId);

  if (!validPostcondition) {
    throw new Error('Postcondición violada: el índice retornado no coincide con targetAppId.');
  }

  return foundIndex;
}

module.exports = { binarySearchSteam };