// Boodoo Component Registry — modular entrypoint
import { initSharedUI } from './js/dom.js';
import { initCatalogPage } from './js/catalog.js';
import { initDetailPage } from './js/detail.js';
import { initHomeCarousels } from './js/carousels.js';

initSharedUI();
initCatalogPage();
initDetailPage();
initHomeCarousels();
