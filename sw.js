/* Next Rep service worker — caches the app shell so it works offline. */
const CACHE = 'nextrep-shell-v119';
const SHELL = ['./figs/kbclean.webp', './figs/kbdclean.webp', './figs/kbdl.webp', './figs/kbdpress.webp', './figs/kbfsquat.webp', './figs/kbhalo.webp', './figs/kbpress.webp', './figs/kbrow.webp', './figs/kbswing1.webp', './', './index.html', './styles.css', './howto.js', './library.js', './moves.js', './travelbuddy.js', './liftguide.js', './kettlebell.js', './anatomy.js', './app.js', './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/icon-maskable-512.png', './icons/wordmark.svg',
  './videos/strict_pullup.mp4', './videos/strict_pullup.jpg', './videos/weighted_pullup.mp4', './videos/weighted_pullup.jpg', './videos/low_bar.mp4', './videos/low_bar.jpg', './videos/kipping_pullup.mp4', './videos/kipping_pullup.jpg', './videos/kipping_swing.mp4', './videos/kipping_swing.jpg',
  './figs/pirgbridge.webp', './figs/pirgbridge_move.webp', './figs/pihundred_move.webp', './figs/pirghundred_move.webp', './figs/piblhundred_move.webp', './figs/pilegcircle_move.webp', './figs/pishoulderbridge_move.webp', './figs/pilegpullfront_move.webp', './figs/pilegpullback_move.webp', './figs/pikneelkick_move.webp', './figs/picorkscrew_move.webp', './figs/piblswan_move.webp', './figs/pirocking_move.webp', './figs/piblsidelift_move.webp', './figs/pisidekick_move.webp', './figs/pibnswan_move.webp', './figs/piswim_move.webp', './figs/pirollball_move.webp', './figs/piblbridge_move.webp', './figs/pirghundred.webp', './figs/pirgrollup.webp', './figs/pirgpress.webp', './figs/pirgoverhead.webp', './figs/pirgsidepress.webp', './figs/pirgstretch.webp', './figs/pirgteaser.webp', './figs/piblcurl.webp', './figs/piblbridge.webp', './figs/piblchest.webp', './figs/pibltoetap.webp', './figs/pibltwist.webp', './figs/piblswan.webp', './figs/piblsidelift.webp', './figs/piblhundred.webp', './figs/pibnfootwork.webp', './figs/pibncircle.webp', './figs/pibnrollback.webp', './figs/pibnhundred.webp', './figs/pibnrow.webp', './figs/pibnchest.webp', './figs/pibnsidekick.webp', './figs/pibnswan.webp', './figs/pirollover.webp', './figs/piopenrocker.webp', './figs/picorkscrew.webp', './figs/pisinglekick.webp', './figs/pidoublekick.webp', './figs/pineckpull.webp', './figs/pihighscissors.webp', './figs/pibicycle.webp', './figs/pishoulderbridge.webp', './figs/pispinetwist.webp', './figs/pijackknife.webp', './figs/pihiptwist.webp', './figs/pilegpullfront.webp', './figs/pilegpullback.webp', './figs/pikneelkick.webp', './figs/pisidebend.webp', './figs/piboomerang.webp', './figs/piseal.webp', './figs/picrab.webp', './figs/pirocking.webp', './figs/pibalance.webp', './figs/pipushup.webp', './figs/stneck.webp', './figs/stcross.webp', './figs/sttricep.webp', './figs/stwrist.webp', './figs/stneedle.webp', './figs/stchest.webp', './figs/stchild.webp', './figs/stcatcow.webp', './figs/stcobra.webp', './figs/sttwist.webp', './figs/stlat.webp', './figs/sthipflex.webp', './figs/stpigeon.webp', './figs/stfigure4.webp', './figs/stbutterfly.webp', './figs/stworld.webp', './figs/stquad.webp', './figs/stham.webp', './figs/stfold.webp', './figs/stcalf.webp', './figs/pihalfroll.webp', './figs/pihundred.webp', './figs/pirollup.webp', './figs/pilegcircle.webp', './figs/pirollball.webp', './figs/pisinglestr.webp', './figs/pidoublestr.webp', './figs/piscissors.webp', './figs/picriss.webp', './figs/pispine.webp', './figs/pisaw.webp', './figs/piswan.webp', './figs/piswim.webp', './figs/pisidekick.webp', './figs/piteaser.webp', './figs/clamshell.webp', './figs/firehydrant.webp', './figs/donkeykick.webp', './figs/pelvicfloor.webp', './figs/pelvictilt.webp', './figs/breathing.webp', './figs/heelslide.webp', './figs/pogohop.webp', './figs/bdpull.webp', './figs/bdrow.webp', './figs/bdface.webp', './figs/bdpress.webp', './figs/bdohp.webp', './figs/bdsquat.webp', './figs/bddead.webp', './figs/bdwalk.webp', './figs/bdcurl.webp', './figs/bdtri.webp',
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
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => /^(nextrep|skilltree)-shell-/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first (so updates arrive), falling back to cache when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (/\/videos\/[^/]+\.mp4$/.test(new URL(e.request.url).pathname)) { e.respondWith(videoResponse(e.request)); return; }
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
