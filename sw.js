
const PREFIX = "lyric-companion:" +
  self.registration.scope + ":";

const CACHE = PREFIX + "v1";

const FILES = [
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith(PREFIX) &&
            key !== CACHE
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (!url.href.startsWith(
    self.registration.scope
  )) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match(
          new URL(
            "./index.html",
            self.registration.scope
          ).href
        )
      )
    );
    return;
  }

  const assets = FILES.map(file =>
    new URL(
      file, self.registration.scope
    ).href
  );

  if (!assets.includes(url.href)) return;

  event.respondWith(
    fetch(request).catch(() =>
      caches.match(request)
    )
  );
});
