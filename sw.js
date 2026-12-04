const PREFIX = 'rad-life-release:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v5.1.0';
const FILES = ['./shift-dialogue.css','./shift-dialogue.js','./shift-rhythm.js','./quest-track.css','./quest-track.js','./specialty-hold.js','./cutaways.css','./cutaways.js','./cutaway-hooks.js','./story-audio.js','./audio/rad-pa-blue-ct.mp3','./audio/rad-pa-stroke-er.mp3','./audio/rad-pa-blue-icu.mp3','./audio/rad-pa-stroke-ct.mp3','./save-manager.js','./student-catalog.js','./student-trainer.css','./student-trainer.js','./audio/kenney-click.mp3','./audio/kenney-pass.mp3','./audio/kenney-fail.mp3','./audio/kenney-door.mp3','./specialty.html','./specialty.css','./specialty.js','./specialty-cases.js','./phaser-world.js','./vendor/phaser/phaser.min.js','./three-room.mjs','./vendor/three/three.module.js','./vendor/three/three.core.js','./radiograph-engine.js','./title-theme.mp3','./menu-music.js','./lab3d.html','./lab3d.js','./','./index.html','./gameplay.js','./gameplay.css','./story.js','./story.css','./story-classroom.svg','./classic.html','./expansion.js','./training.js','./beyond.js','./morning.js','./core.js','./scenes.js','./scene-inpatient.webp','./scene-station.webp','./scene-coffee.webp','./scene-bedroom.webp','./scene-home.webp','./scene-er.webp','./exam-room.webp','./map-cabinet.webp','./map-cart.webp','./map-lead.webp','./map-monitor.webp','./map-floor.png','./sfx-tube.wav','./title.png','./sfx-cafe.mp3','./sfx-elevator.mp3','./sfx-engine.mp3','./sfx-exposure.mp3','./sfx-home.mp3','./sfx-hospital.mp3','./sfx-icu.mp3','./sfx-pa1.mp3','./sfx-pa2.mp3','./sfx-pa3.mp3','./sfx-scanner.mp3','./sfx-step.mp3','./sfx-traffic.mp3','./sfx-wheels.mp3','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install', event => {
  // Keep the last working release active until every core file is available.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(new URL(path, self.registration.scope), {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function rangeResponse(full, range) {
  const bytes = await full.arrayBuffer();
  const size = bytes.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  const fail = () => new Response(null, {status:416, headers:{'Content-Range':`bytes */${size}`}});
  if (!match || (!match[1] && !match[2]) || !size) return fail();
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start >= size || end < start) return fail();
  const headers = new Headers({
    'Accept-Ranges':'bytes',
    'Content-Type':full.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range':`bytes ${start}-${end}/${size}`,
    'Content-Length':String(end - start + 1)
  });
  return new Response(bytes.slice(start, end + 1), {status:206, headers});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const range = request.headers.get('Range');
  event.respondWith((async () => {
    try {
      return await fetch(request);
    } catch {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request, {ignoreSearch:true});
      if (cached) return range ? rangeResponse(cached, range) : cached;
      // Never serve the title screen in place of a missing exam page.
      if (request.mode === 'navigate') return new Response(
        '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>RAD LIFE is offline</title><h1>This page is not available offline yet.</h1><p>Reconnect and open RAD LIFE once to prepare offline play.</p>',
        {status:503, headers:{'Content-Type':'text/html;charset=utf-8'}}
      );
      return Response.error();
    }
  })());
});
