/* ========================================
   R6 RANDOMIZER SERVICE WORKER
======================================== */

const CACHE_NAME = "r6-randomizer-v1";

// Attacker portraits
const ATTACKERS = [
    "STRIKER", "SLEDGE", "THATCHER", "ASH",
    "THERMITE", "TWITCH", "MONTAGNE", "GLAZ",
    "FUZE", "BLITZ", "IQ", "BUCK",
    "BLACKBEARD", "CAPITAO", "HIBANA", "JACKAL",
    "YING", "ZOFIA", "DOKKAEBI", "LION",
    "FINKA", "MAVERICK", "NOMAD", "GRIDLOCK",
    "NOKK", "AMARU", "KALI", "IANA",
    "ACE", "ZERO", "FLORES", "OSA",
    "SENS", "GRIM", "BRAVA", "RAM",
    "DEIMOS", "RAUORA", "SOLID_SNAKE"
];

// Defender portraits
const DEFENDERS = [
    "SENTRY", "SMOKE", "MUTE", "CASTLE",
    "PULSE", "DOC", "ROOK", "KAPKAN",
    "TACHANKA", "JAGER", "BANDIT", "FROST",
    "VALKYRIE", "CAVEIRA", "ECHO", "MIRA",
    "LESION", "ELA", "VIGIL", "MAESTRO",
    "ALIBI", "CLASH", "KAID", "MOZZIE",
    "WARDEN", "GOYO", "WAMAI", "ORYX",
    "MELUSI", "ARUNI", "THUNDERBIRD", "THORN",
    "AZAMI", "SOLIS", "FENRIR", "TUBARAO",
    "SKOPOS", "DENARI", "NOOR"
];

// Files required for offline operation
const ASSETS = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./operators.js",
    "./manifest.json",

    // Images and icons
    "./images/R6BlueBackground.jpg",
    "./images/favicon.png",
    "./images/icon-192.png",
    "./images/icon-512.png",

    // Local fonts
    "./fonts/Barlow-Regular.ttf",
    "./fonts/Barlow-Medium.ttf",
    "./fonts/Barlow-SemiBold.ttf",
    "./fonts/Barlow-Bold.ttf",

    // All operator portraits
    ...ATTACKERS.map(
        name => `./images/attack/${name}.webp`
    ),

    ...DEFENDERS.map(
        name => `./images/defense/${name}.webp`
    )
];


/* ========================================
   INSTALL AND CACHE ASSETS
======================================== */

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
    );

});


/* ========================================
   REMOVE OUTDATED CACHES
======================================== */

self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("r6-randomizer-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );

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

    event.respondWith(

        // Prefer the latest online version.
        fetch(request)
            .then(response => {

                if (!response.ok) {
                    return caches.match(request)
                        .then(cached => cached || response);
                }

                const copy = response.clone();

                event.waitUntil(
                    caches.open(CACHE_NAME)
                        .then(cache => cache.put(request, copy))
                        .catch(console.warn)
                );

                return response;
            })

            // Fall back to cached files when offline.
            .catch(async () => {

                const cached = await caches.match(request);

                if (cached) {
                    return cached;
                }

                if (request.mode === "navigate") {
                    const page = await caches.match("./index.html");

                    if (page) return page;
                }

                return new Response("Unavailable offline", {
                    status: 503
                });

            })
    );

});
