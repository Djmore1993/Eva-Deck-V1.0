const CACHE_NAME = "eva-deck-v0-6-0";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./cards.js",
    "./manifest.json",

    "./cards/doen_sub.js",
    "./cards/doen_femdom.js",
    "./cards/algemeen.js",
    "./cards/extreem.js",

    "./images/achterkant.png",
    "./images/icon-192.png",
    "./images/icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});