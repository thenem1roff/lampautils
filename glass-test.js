/* Compatibility loader for old installations. New URL: lampa-tv-os-glass.js */
(function () {
    'use strict';
    if (window.__LAMPAGLASS_TEST_TOPNAV__ || window.__LAMPA_TV_OS_GLASS_LEGACY_LOADER__) return;
    window.__LAMPA_TV_OS_GLASS_LEGACY_LOADER__ = true;
    var script = document.createElement('script');
    script.src = 'https://thenem1roff.github.io/lampautils/lampa-tv-os-glass.js';
    script.onerror = function () {
        window.__LAMPA_TV_OS_GLASS_LEGACY_LOADER__ = false;
        console.warn('[Lampa tv os glass] Cannot load renamed plugin');
    };
    (document.head || document.documentElement).appendChild(script);
})();
