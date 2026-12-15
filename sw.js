/* ========================================
   R6 RANDOMIZER SERVICE WORKER
======================================== */

// Import the existing operator database.
importScripts("./operators.js");

const CACHE_NAME = "r6-randomizer-v2";

// Automatically retrieve every operator portrait
// directly from the operator database.
const OPERATOR_IMAGES = Object.values(OPERATORS)
    .flat()
    .map(operator => `./${operator.image}`);

// Files required for offline operation.
const ASSETS = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./operators.js",
    "./manifest.json",

    // Background and icons
    "./images/R6BlueBackground.jpg",
    "./images/favicon.png",
    "./images/icon-192.png",
    "./images/icon-512.png",

    // Local fonts
    "./fonts/Barlow-Regular.ttf",
    "./fonts/Barlow-Medium.ttf",
    "./fonts/Barlow-SemiBold.ttf",
    "./fonts/Barlow-Bold.ttf",

    // Automatically generated operator portrait list
    ...OPERATOR_IMAGES
];


/* ========================================
   INSTALL AND CACHE ASSETS
======================================== */

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(
                ASSETS.map(url =>
                    new Request(url, {
                        cache: "reload"
                    })
                )
            ))
            .then(() => self.skipWaiting())
    );

});


/* ========================================
   REMOVE OUTDATED CACHES
======================================== */

self.addEventListener("activate", event => {

    event.waitUntil((async () => {

        // Remove previous cache versions.
        const keys = await caches.keys();

        await Promise.all(
            keys
                .filter(key =>
                    key.startsWith("r6-randomizer-v3") &&
                    key !== CACHE_NAME
                )
                .map(key => caches.delete(key))
        );

        // Remove operator portraits that are no
        // longer present in the operator database.
        const cache = await caches.open(CACHE_NAME);

        const validAssets = new Set(
            ASSETS.map(path =>
                new URL(path, self.registration.scope).href
            )
        );

        const cachedRequests = await cache.keys();

        await Promise.all(
            cachedRequests
                .filter(request =>
                    !validAssets.has(request.url)
                )
                .map(request => cache.delete(request))
        );

        await self.clients.claim();

    })());

});


/* ========================================
   NETWORK AND OFFLINE HANDLING
======================================== */

self.addEventListener("fetch", event => {

    const request = event.request;

    // Only handle local GET requests.
    if (
        request.method !== "GET" ||
        new URL(request.url).origin !== self.location.origin ||
        !request.url.startsWith(self.registration.scope)
    ) {
        return;
    }

    event.respondWith((async () => {

        const cache = await caches.open(CACHE_NAME);

        try {

            // Prefer the latest online version.
            const response = await fetch(request, {
                cache: "no-cache"
            });

            if (response.ok) {

                await cache.put(
                    request,
                    response.clone()
                ).catch(console.warn);

                return response;
            }

            return await cache.match(request) || response;

        } catch (error) {

            // Use cached files when offline.
            const cached = await cache.match(request);

            if (cached) {
                return cached;
            }

            if (request.mode === "navigate") {

                const page = await cache.match("./index.html");

                if (page) return page;
            }

            return new Response("Unavailable offline", {
                status: 503
            });

        }

    })());

});
