// Boodoo Component Registry — modular entrypoint
import { initSharedUI } from './js/dom.js';
import { initAuthUI } from './js/auth.js';
import { initCatalogPage } from './js/catalog.js';
import { initDetailPage } from './js/detail.js';
import { initHomeCarousels } from './js/carousels.js';

initSharedUI();
initAuthUI();
initCatalogPage();
initDetailPage();
initHomeCarousels();
