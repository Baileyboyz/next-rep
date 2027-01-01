/* Next Rep service worker — caches the app shell so it works offline. */
const CACHE = 'nextrep-shell-v226';
// Moving pictures live in their own store that survives updates; only new or changed ones are downloaded.
const FIGS = 'nextrep-figs';
const MOVES = {"piblbridge":"947c50e1","piblchest":"59aa4392","piblcurl":"136e0d0c","piblhundred":"8cb83a28","piblsidelift":"a8a4ecd1","piblswan":"6d2821d1","pibltoetap":"eb44148e","pibnchest":"74de47a5","pibncircle":"c675286f","pibnhundred":"df9f715c","pibnrollback":"346cd27a","pibnsidekick":"6af887a8","pibnswan":"9e247969","piboomerang":"4d9aa63c","picorkscrew":"ba9317f4","picriss":"8dfadf2f","pidoublekick":"0bc611f8","pidoublestr":"5d290205","pihalfroll":"43473f84","pihighscissors":"98def660","pihiptwist":"e2208fcb","pihundred":"0056c81d","pijackknife":"ae3dd059","pikneelkick":"134559ea","pilegcircle":"7a1946ea","pilegpullback":"717a6a48","pilegpullfront":"ad25d67a","piopenrocker":"2fc3fb5a","pipushup":"a527ec4c","pirgbridge":"3af54a08","pirghundred":"b2df7989","pirgoverhead":"d9ce7447","pirgpress":"432cd65e","pirgrollup":"05f17192","pirgsidepress":"0bd5951f","pirgteaser":"d01195ff","pirocking":"81c95192","pirollball":"34f507e4","pirollover":"5fa62a35","pirollup":"eb0cf2c9","piscissors":"239346fc","pishoulderbridge":"5ca9bc03","pisidebend":"c1d74be1","pisidekick":"1cffd18d","pisinglekick":"93c8e7ab","pisinglestr":"1b1c09d5","pispine":"6bbe760b","piswan":"9f8b22b9","piswim":"5b84229e","piteaser":"c4dd7019"};
const moveUrl = (n) => new URL(`./figs/${n}_move.webp?v=${MOVES[n]}`, self.location).href;
const SHELL = ['./fonts/name-stencil.woff2', './fonts/name-tall.woff2', './fonts/name-block.woff2', './fonts/name-script.woff2', './fonts/name-elegant.woff2', './fonts/name-hand.woff2', './figs/kbrlunge.webp', './figs/kbsquat1.webp', './figs/kbpushpress.webp', './figs/kbfloorpress.webp', './figs/kbhighpull.webp', './figs/kbgorilla.webp', './figs/kbaround.webp', './figs/legswingf.webp', './figs/legswings.webp', './figs/hipcircle.webp', './figs/anklecircle.webp', './figs/buttkicks.webp', './figs/kbclean.webp', './figs/kbdclean.webp', './figs/kbdl.webp', './figs/kbdpress.webp', './figs/kbfsquat.webp', './figs/kbhalo.webp', './figs/kbpress.webp', './figs/kbrow.webp', './figs/kbswing1.webp', './', './index.html', './styles.css', './banners.css', './howto.js', './library.js', './moves.js', './coachlib.js', './travelbuddy.js', './liftguide.js', './kettlebell.js', './anatomy.js', './app.js', './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/icon-maskable-512.png', './icons/wordmark.svg',
  './videos/strict_pullup.mp4', './videos/strict_pullup.jpg', './videos/weighted_pullup.mp4', './videos/weighted_pullup.jpg', './videos/low_bar.mp4', './videos/low_bar.jpg', './videos/kipping_pullup.mp4', './videos/kipping_pullup.jpg', './videos/kipping_swing.mp4', './videos/kipping_swing.jpg',
  './figs/pirgbridge.webp', './figs/pirghundred.webp', './figs/pirgrollup.webp', './figs/pirgpress.webp', './figs/pirgoverhead.webp', './figs/pirgsidepress.webp', './figs/pirgstretch.webp', './figs/pirgteaser.webp', './figs/piblcurl.webp', './figs/piblbridge.webp', './figs/piblchest.webp', './figs/pibltoetap.webp', './figs/pibltwist.webp', './figs/piblswan.webp', './figs/piblsidelift.webp', './figs/piblhundred.webp', './figs/pibnfootwork.webp', './figs/pibncircle.webp', './figs/pibnrollback.webp', './figs/pibnhundred.webp', './figs/pibnrow.webp', './figs/pibnchest.webp', './figs/pibnsidekick.webp', './figs/pibnswan.webp', './figs/pirollover.webp', './figs/piopenrocker.webp', './figs/picorkscrew.webp', './figs/pisinglekick.webp', './figs/pidoublekick.webp', './figs/pineckpull.webp', './figs/pihighscissors.webp', './figs/pibicycle.webp', './figs/pishoulderbridge.webp', './figs/pispinetwist.webp', './figs/pijackknife.webp', './figs/pihiptwist.webp', './figs/pilegpullfront.webp', './figs/pilegpullback.webp', './figs/pikneelkick.webp', './figs/pisidebend.webp', './figs/piboomerang.webp', './figs/piseal.webp', './figs/picrab.webp', './figs/pirocking.webp', './figs/pibalance.webp', './figs/pipushup.webp', './figs/stneck.webp', './figs/stcross.webp', './figs/sttricep.webp', './figs/stwrist.webp', './figs/stneedle.webp', './figs/stchest.webp', './figs/stchild.webp', './figs/stcatcow.webp', './figs/stcobra.webp', './figs/sttwist.webp', './figs/stlat.webp', './figs/sthipflex.webp', './figs/stpigeon.webp', './figs/stfigure4.webp', './figs/stbutterfly.webp', './figs/stworld.webp', './figs/stquad.webp', './figs/stham.webp', './figs/stfold.webp', './figs/stcalf.webp', './figs/pihalfroll.webp', './figs/pihundred.webp', './figs/pirollup.webp', './figs/pilegcircle.webp', './figs/pirollball.webp', './figs/pisinglestr.webp', './figs/pidoublestr.webp', './figs/piscissors.webp', './figs/picriss.webp', './figs/pispine.webp', './figs/pisaw.webp', './figs/piswan.webp', './figs/piswim.webp', './figs/pisidekick.webp', './figs/piteaser.webp', './figs/clamshell.webp', './figs/firehydrant.webp', './figs/donkeykick.webp', './figs/pelvicfloor.webp', './figs/pelvictilt.webp', './figs/breathing.webp', './figs/heelslide.webp', './figs/pogohop.webp', './figs/bdpull.webp', './figs/bdrow.webp', './figs/bdface.webp', './figs/bdpress.webp', './figs/bdohp.webp', './figs/bdsquat.webp', './figs/bddead.webp', './figs/bdwalk.webp', './figs/bdcurl.webp', './figs/bdtri.webp',
  './figs/ctread.webp', './figs/crower.webp', './figs/cbike.webp', './figs/cairbike.webp', './figs/cski.webp', './figs/celliptical.webp', './figs/cstairs.webp', './figs/mhack.webp', './figs/mlegcurl.webp', './figs/mlyingcurl.webp', './figs/mcalf.webp', './figs/mabduct.webp', './figs/madduct.webp', './figs/mkickback.webp', './figs/mincline.webp', './figs/mpecdeck.webp', './figs/mcrossover.webp', './figs/mrow.webp', './figs/mmachinerow.webp', './figs/mrevdeck.webp', './figs/mbackext.webp', './figs/mshoulder.webp', './figs/mlateral.webp', './figs/mcurl.webp', './figs/mpreacher.webp', './figs/mcablecurl.webp', './figs/mpushdown.webp', './figs/mabcrunch.webp', './figs/mcablecrunch.webp', './figs/msmithsq.webp', './figs/msmithbench.webp', './figs/mlegpress.webp', './figs/mpulldown.webp', './figs/mchest.webp', './figs/mlegext.webp', './figs/squat.webp', './figs/deadlift.webp', './figs/bench.webp', './figs/ohp.webp', './figs/clean.webp', './figs/snatch.webp', './figs/pullup.webp', './figs/c2b.webp', './figs/bmu.webp', './figs/t2b.webp', './figs/hspu.webp', './figs/du.webp', './figs/generic.webp', './figs/fran.webp', './figs/cindy.webp', './figs/murph.webp',
  './figs/pushpress.webp', './figs/curl.webp', './figs/cj.webp', './figs/dbcurl.webp', './figs/dbbench.webp', './figs/dbohp.webp', './figs/fsquat.webp', './figs/hpclean.webp', './figs/ohsquat.webp', './figs/pclean.webp', './figs/psnatch.webp', './figs/daniel.webp',
  './figs/rmu.webp', './figs/ringdip.webp', './figs/hswalk.webp', './figs/pistol.webp', './figs/rope.webp', './figs/pushup.webp', './figs/wallwalk.webp',
  './figs/bearcrawl.webp', './figs/birddog.webp', './figs/calfraise.webp', './figs/glutebridge.webp', './figs/highknees.webp', './figs/inchworm.webp', './figs/jumpingjack.webp', './figs/nordic.webp', './figs/sideplank.webp', './figs/superman.webp', './figs/deadhang.webp', './figs/scappullup.webp', './figs/pikepu.webp', './figs/boxdip.webp', './figs/ringpu.webp', './figs/declinepu.webp', './figs/shouldertap.webp', './figs/mountainclimber.webp', './figs/bicycle.webp', './figs/russiantwist.webp', './figs/vup.webp', './figs/deadbug.webp', './figs/legraise.webp', './figs/cossack.webp', './figs/wallsit.webp', './figs/broadjump.webp', './figs/tuckjump.webp', './figs/ringrow.webp', './figs/lpullup.webp', './figs/skincat.webp', './figs/bardip.webp', './figs/hshold.webp', './figs/kte.webp', './figs/lsit.webp', './figs/situp.webp', './figs/ghdsu.webp', './figs/backext.webp', './figs/plank.webp', './figs/hollow.webp', './figs/airsquat.webp', './figs/lunge.webp', './figs/stepup.webp', './figs/boxjump.webp', './figs/burpee.webp', './figs/bbjo.webp', './figs/wallball.webp', './figs/su.webp', './figs/tu.webp', './figs/zercher.webp', './figs/boxsquat.webp', './figs/goblet.webp', './figs/dbfsquat.webp', './figs/bulgarian.webp', './figs/frlunge.webp', './figs/dblunge.webp', './figs/sumodl.webp', './figs/rdl.webp', './figs/trapdl.webp', './figs/sdhp.webp', './figs/goodmorning.webp', './figs/hipthrust.webp', './figs/pushjerk.webp', './figs/splitjerk.webp', './figs/incline.webp', './figs/cgbench.webp', './figs/dbpushpress.webp', './figs/bbrow.webp', './figs/dbrow.webp', './figs/thruster.webp', './figs/cluster.webp', './figs/hclean.webp', './figs/hpsnatch.webp', './figs/hsnatch.webp', './figs/snbalance.webp', './figs/musclesn.webp', './figs/dbsnatch.webp', './figs/dbthruster.webp', './figs/dbclean.webp', './figs/kbswing.webp', './figs/tgu.webp', './figs/amanda.webp', './figs/angie.webp', './figs/annie.webp', './figs/barbara.webp', './figs/chelsea.webp', './figs/diane.webp', './figs/elizabeth.webp', './figs/eva.webp', './figs/grace.webp', './figs/helen.webp', './figs/isabel.webp', './figs/jackie.webp', './figs/karen.webp', './figs/kelly.webp', './figs/linda.webp', './figs/mary.webp', './figs/nancy.webp', './figs/nastygirls.webp', './figs/badger.webp', './figs/dt.webp', './figs/jt.webp', './figs/michael.webp', './figs/nate.webp', './figs/randy.webp', './figs/cftotal.webp', './figs/fgb.webp', './figs/filthy50.webp', './figs/run400.webp', './figs/run1mi.webp', './figs/run5k.webp', './figs/row500.webp', './figs/row2k.webp'];

// Videos: serve from cache, answering Range requests (iPhone Safari asks for byte ranges).
async function videoResponse(req) {
  const cache = await caches.open(CACHE);
  let res = await cache.match(req.url, { ignoreSearch: true });
  if (!res) {
    try { const net = await fetch(req.url); if (net.ok) { await cache.put(req.url, net.clone()); res = net; } else return net; }
    catch (e) { return new Response('', { status: 504 }); }
  }
  const range = req.headers.get('range');
  if (!range) return res;
  const buf = await res.clone().arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = m[1] ? Number(m[1]) : 0;
  const end = m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': 'video/mp4', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('install', (e) => {
  const shell = caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'no-cache' }))));
  const moves = caches.open(FIGS).then((c) => Promise.all(Object.keys(MOVES).map(async (n) => {
    if (!(await c.match(moveUrl(n)))) await c.add(new Request(moveUrl(n), { cache: 'no-cache' }));
  })));
  e.waitUntil(Promise.all([shell, moves]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => /^(nextrep|skilltree)-shell-/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => caches.open(FIGS)).then(async (c) => {
      const keep = new Set(Object.keys(MOVES).map(moveUrl));
      await Promise.all((await c.keys()).filter((r) => !keep.has(r.url)).map((r) => c.delete(r)));
    }).then(() => self.clients.claim()));
});
// Network first (so updates arrive), falling back to cache when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (/\/videos\/[^/]+\.mp4$/.test(new URL(e.request.url).pathname)) { e.respondWith(videoResponse(e.request)); return; }
  const move = /\/figs\/([a-z0-9]+)_move\.webp$/.exec(new URL(e.request.url).pathname);
  if (move && MOVES[move[1]]) {
    e.respondWith(caches.open(FIGS).then(async (c) => {
      const url = moveUrl(move[1]); const hit = await c.match(url);
      if (hit) return hit;
      const res = await fetch(url, { cache: 'no-cache' }); if (res.ok) await c.put(url, res.clone()); return res;
    }));
    return;
  }
  // App files are always checked with the server, not taken from the phone's 10-minute download cache.
  const code = e.request.mode === 'navigate' || /\.(js|css|html|webmanifest)$/.test(new URL(e.request.url).pathname);
  e.respondWith(
    fetch(e.request, code ? { cache: 'no-cache' } : undefined).then((res) => {
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
