/* Next Rep — Travel Buddy: picks a workout for wherever you are.
 * Fixed rules that run on the device; nothing is sent anywhere. Every number is a starting suggestion.
 * Basis: train the major muscle groups (https://acsm.org/resistance-training-guidelines-update-2026/);
 * pair exercises to save time, with at least a leg exercise, a push and a pull
 * (https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772/). The session lengths are a design choice.
 */
(function () {
  'use strict';
  const FOCUS = [['full', 'Full body'], ['upper', 'Upper body'], ['lower', 'Lower body'], ['glutes', 'Glutes'], ['core', 'Core'], ['arms', 'Arms']];
  const LENGTHS = [[15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 hour']];
  const STYLES = [['strength', 'Strength'], ['crossfit', 'CrossFit / Functional'], ['pilates', 'Pilates'], ['stretch', 'Stretch and mobility']];
  // Extra choices, and the styles each one applies to.
  const EXTRAS = [['cool', 'Stretch cool-down', ['strength', 'crossfit', 'pilates']], ['low', 'Low impact (no jumping)', ['strength', 'crossfit']], ['pelvic', 'Pelvic floor and core', ['strength', 'crossfit', 'pilates']], ['bone', 'Bone strength', ['strength', 'crossfit']]];
  const JUMPS = ['jumpsquat', 'jumplunge', 'tuckjump', 'broadjump', 'boxjump', 'bbjo', 'su', 'du', 'jumpingjack', 'highknees', 'burpee', 'updown', 'burpeepu', 'mountainclimber', 'pogohop'];
  const LEVELS = [[1, 'Beginner'], [2, 'Intermediate'], [3, 'Advanced']];
  const LEVEL_NOTE = { 1: 'Simpler moves, less volume and more rest.', 2: 'Standard moves and volume.', 3: 'Harder moves, more volume and less rest.' };
  const REST = { 1: 90, 2: 60, 3: 45 };
  const FORMATS = [['amrap', 'As many rounds as possible'], ['emom', 'Every minute on the minute'], ['time', 'For time']];
  // Strength style, beginner level: leave these for later.
  const NOT_YET = ['pistol', 'pikepu', 'diamondpu', 'declinepu', 'vup', 'jumplunge', 'tuckjump', 'dbsnatch', 'dbclean', 'ringdip', 't2b'];
  // Bodyweight is always available, so it isn't listed.
  const GEAR = [['Equipment', [['bar', 'Pull-up bar'], ['rings', 'Rings'], ['box', 'Bench or box'], ['db', 'Dumbbells'], ['kb', 'Kettlebell'], ['bb', 'Barbell and rack'], ['mach', 'Weight machines'], ['rope', 'Jump rope'], ['ball', 'Medicine ball'], ['climb', 'Climbing rope'], ['band', 'Resistance band']]],
    ['Cardio equipment', [['tread', 'Treadmill'], ['rower', 'Rowing machine'], ['bike', 'Stationary bike'], ['airbike', 'Air bike'], ['ski', 'Ski machine'], ['elliptical', 'Elliptical'], ['stairs', 'Stair climber']]]];
  const CARDIO = { tread: 'ctread', rower: 'crower', bike: 'cbike', airbike: 'cairbike', ski: 'cski', elliptical: 'celliptical', stairs: 'cstairs' };

  // [key, what it needs ('|' separates alternatives), starting reps (or seconds, or metres), hard?]
  const POOL = {
    glute: [['glutebridge', '', 15], ['clamshell', '', 15], ['firehydrant', '', 12], ['donkeykick', '', 12], ['splitsquat', '', 10], ['revlunge', '', 10], ['pisidekick', '', 12], ['stepup', 'box', 12], ['bdwalk', 'band', 12], ['hipthrust', 'bb box', 10], ['bulgarian', 'db box', 8], ['mkickback', 'mach', 12]],
    pelvic: [['pelvicfloor', '', 10], ['breathing', '', 8], ['pelvictilt', '', 10], ['heelslide', '', 10], ['deadbug', '', 10], ['birddog', '', 10], ['glutebridge', '', 12]],
    impact: [['pogohop', '', 10], ['jumpingjack', '', 10], ['broadjump', '', 10], ['boxjump', 'box', 10]],
    squat: [['bdsquat', 'band', 15], ['bdwalk', 'band', 12], ['airsquat', '', 15], ['lunge', '', 16], ['revlunge', '', 10], ['splitsquat', '', 10], ['cossack', '', 8], ['jumpsquat', '', 10], ['jumplunge', '', 10], ['wallsit', '', 30], ['pistol', '', 5, 1], ['stepup', 'box', 12],
      ['goblet', 'db|kb', 10], ['dbfsquat', 'db', 10], ['bulgarian', 'db box', 8], ['dblunge', 'db', 12], ['squat', 'bb', 8], ['fsquat', 'bb', 8], ['frlunge', 'bb', 10], ['mlegpress', 'mach', 10], ['mhack', 'mach', 10], ['mlegext', 'mach', 12], ['msmithsq', 'mach', 10]],
    hinge: [['bddead', 'band', 15], ['glutebridge', '', 15], ['superman', '', 30], ['kbswing', 'kb', 15], ['dbsnatch', 'db', 8], ['dbclean', 'db', 8], ['rdl', 'bb', 10], ['deadlift', 'bb', 6], ['hipthrust', 'bb box', 10], ['goodmorning', 'bb', 10], ['mlegcurl', 'mach', 12], ['mlyingcurl', 'mach', 12], ['mbackext', 'mach', 12]],
    push: [['bdpress', 'band', 12], ['bdohp', 'band', 12], ['pushup', '', 12], ['handrelease', '', 10], ['diamondpu', '', 8], ['pikepu', '', 8], ['declinepu', 'box', 10], ['boxdip', 'box', 12], ['ringpu', 'rings', 10], ['ringdip', 'rings', 5, 1],
      ['dbbench', 'db box', 10], ['dbohp', 'db', 10], ['dbpushpress', 'db', 8], ['bench', 'bb box', 8], ['incline', 'bb box', 8], ['ohp', 'bb', 8], ['pushpress', 'bb', 6], ['mchest', 'mach', 10], ['mshoulder', 'mach', 10], ['mincline', 'mach', 10], ['mpecdeck', 'mach', 12], ['msmithbench', 'mach', 10]],
    pull: [['bdrow', 'band', 12], ['bdpull', 'band', 15], ['bdface', 'band', 15], ['pullup', 'bar', 6], ['chinup', 'bar', 6], ['scappullup', 'bar', 10], ['ringrow', 'rings', 10], ['dbrow', 'db|kb', 10], ['bbrow', 'bb', 10], ['mpulldown', 'mach', 10], ['mrow', 'mach', 10], ['mmachinerow', 'mach', 10], ['mrevdeck', 'mach', 12]],
    core: [['plank', '', 30], ['sideplank', '', 30], ['hollow', '', 20], ['deadbug', '', 10], ['birddog', '', 10], ['bicycle', '', 20], ['russiantwist', '', 20], ['situp', '', 15], ['legraise', '', 10], ['vup', '', 8], ['flutter', '', 20], ['shouldertap', '', 20],
      ['kte', 'bar', 8], ['deadhang', 'bar', 20], ['t2b', 'bar', 5, 1], ['mabcrunch', 'mach', 12], ['mcablecrunch', 'mach', 12]],
    calf: [['calfraise', '', 20], ['mcalf', 'mach', 15]],
    bi: [['bdcurl', 'band', 15], ['dbcurl', 'db', 12], ['curl', 'bb', 10], ['mcurl', 'mach', 12], ['mpreacher', 'mach', 12], ['mcablecurl', 'mach', 12], ['chinup', 'bar', 6]],
    tri: [['bdtri', 'band', 12], ['diamondpu', '', 10], ['boxdip', 'box', 12], ['mpushdown', 'mach', 12], ['cgbench', 'bb box', 10]],
    cond: [['jumpingjack', '', 30], ['highknees', '', 30], ['mountainclimber', '', 20], ['burpee', '', 8], ['updown', '', 10], ['inchworm', '', 6], ['bearcrawl', '', 10], ['tuckjump', '', 8], ['broadjump', '', 6], ['boxjump', 'box', 10], ['su', 'rope', 50], ['du', 'rope', 20, 1]],
  };
  const PATTERN = {
    full: ['squat', 'push', 'hinge', 'pull', 'core', 'squat', 'push', 'pull', 'hinge', 'core'],
    upper: ['push', 'pull', 'push', 'pull', 'bi', 'tri', 'push', 'pull', 'core', 'core'],
    lower: ['squat', 'hinge', 'squat', 'hinge', 'calf', 'core', 'squat', 'hinge', 'core', 'squat'],
    core: ['core', 'core', 'core', 'core', 'core', 'core', 'core', 'core'],
    glutes: ['glute', 'hinge', 'glute', 'squat', 'glute', 'hinge', 'glute', 'squat', 'core', 'glute'],
    arms: ['bi', 'tri', 'bi', 'tri', 'push', 'pull', 'bi', 'tri'],
  };
  // Exercises, sets, warm-up minutes and finishing cardio minutes for each length.
  const PLAN = { 15: { n: 4, sets: 2, warm: 3, end: 0 }, 30: { n: 6, sets: 3, warm: 5, end: 5 }, 45: { n: 8, sets: 3, warm: 5, end: 10 }, 60: { n: 10, sets: 3, warm: 10, end: 12 } };
  const CORE_N = { 15: 4, 30: 5, 45: 6, 60: 8 };

  const usable = (need, gear) => !need || need.split('|').some((alt) => alt.split(' ').every((g) => gear.includes(g)));
  // CrossFit / Functional: [key, needs, body parts (u, l, c), reps for beginner, intermediate, advanced (0 = not at that level)].
  const CF = {
    cfm: [['su', 'rope', 'l', 40, 60, 0], ['du', 'rope', 'l', 0, 30, 50], ['burpee', '', 'ulc', 6, 10, 12], ['updown', '', 'ulc', 10, 0, 0], ['jumpingjack', '', 'ulc', 30, 0, 0], ['highknees', '', 'lc', 30, 40, 0],
      ['mountainclimber', '', 'uc', 20, 30, 40], ['burpeepu', 'bar', 'u', 0, 0, 6], ['bbjo', 'box', 'l', 0, 8, 12]],
    cfg: [['airsquat', '', 'l', 12, 20, 0], ['lunge', '', 'l', 12, 16, 20], ['jumpsquat', '', 'l', 0, 12, 15], ['pistol', '', 'l', 0, 0, 10], ['stepup', 'box', 'l', 10, 0, 0], ['boxjump', 'box', 'l', 0, 10, 15], ['broadjump', '', 'l', 6, 8, 0], ['tuckjump', '', 'l', 0, 0, 10],
      ['pushup', '', 'u', 6, 12, 18], ['handrelease', '', 'u', 0, 10, 15], ['boxdip', 'box', 'u', 8, 12, 0], ['ringrow', 'rings', 'u', 8, 12, 0], ['pullup', 'bar', 'u', 0, 8, 12], ['c2b', 'bar', 'u', 0, 0, 10], ['bmu', 'bar', 'u', 0, 0, 3], ['ringdip', 'rings', 'u', 0, 0, 8], ['rmu', 'rings', 'u', 0, 0, 3], ['pikepu', '', 'u', 0, 8, 0], ['hspu', '', 'u', 0, 0, 8], ['wallwalk', '', 'uc', 0, 3, 5], ['rope', 'climb', 'u', 0, 1, 3],
      ['situp', '', 'c', 12, 15, 20], ['hollow', '', 'c', 20, 30, 0], ['vup', '', 'c', 0, 10, 15], ['flutter', '', 'c', 20, 30, 0], ['shouldertap', '', 'uc', 12, 20, 0], ['bearcrawl', '', 'uc', 10, 0, 0], ['russiantwist', '', 'c', 16, 24, 30], ['kte', 'bar', 'c', 0, 10, 0], ['t2b', 'bar', 'c', 0, 0, 12]],
    cfw: [['bdsquat', 'band', 'l', 15, 20, 0], ['bddead', 'band', 'l', 15, 20, 0], ['bdrow', 'band', 'u', 12, 15, 0], ['bdpress', 'band', 'u', 12, 15, 0], ['goblet', 'db|kb', 'l', 10, 12, 0], ['dblunge', 'db', 'l', 10, 12, 16], ['wallball', 'ball', 'ul', 10, 15, 20], ['kbswing', 'kb', 'lc', 10, 15, 20], ['deadlift', 'bb', 'l', 8, 10, 12], ['sdhp', 'bb', 'ul', 0, 10, 12],
      ['dbpushpress', 'db', 'u', 8, 10, 12], ['dbthruster', 'db', 'ul', 8, 10, 12], ['thruster', 'bb', 'ul', 0, 9, 12], ['pushpress', 'bb', 'u', 8, 9, 0], ['dbrow', 'db|kb', 'u', 10, 0, 0], ['dbsnatch', 'db', 'ul', 0, 10, 14], ['dbclean', 'db', 'ul', 0, 10, 12], ['hpclean', 'bb', 'ul', 0, 8, 10], ['tgu', 'kb', 'uc', 0, 2, 4]],
    // Strength piece: heavier, controlled sets.
    cfs: [['airsquat', '', 'l', 12, 0, 0], ['goblet', 'db|kb', 'l', 8, 8, 0], ['dbfsquat', 'db', 'l', 8, 8, 0], ['squat', 'bb', 'l', 8, 5, 3], ['fsquat', 'bb', 'l', 0, 5, 3], ['deadlift', 'bb', 'l', 8, 5, 3], ['rdl', 'bb', 'l', 8, 8, 0],
      ['pushup', '', 'u', 8, 0, 0], ['dbohp', 'db', 'u', 8, 8, 0], ['ohp', 'bb', 'u', 8, 5, 3], ['bench', 'bb box', 'u', 8, 5, 3], ['dbrow', 'db|kb', 'u', 8, 8, 0], ['ringrow', 'rings', 'u', 8, 0, 0],
      ['hollow', '', 'c', 20, 30, 40], ['plank', '', 'c', 30, 45, 0]],
    // Skill piece: practise a movement while fresh.
    cfk: [['inchworm', '', 'uc', 5, 0, 0], ['pikepu', '', 'u', 5, 6, 0], ['scappullup', 'bar', 'u', 6, 0, 0], ['deadhang', 'bar', 'u', 20, 0, 0], ['boxdip', 'box', 'u', 8, 0, 0], ['su', 'rope', 'l', 40, 0, 0], ['deadbug', '', 'c', 10, 0, 0],
      ['du', 'rope', 'l', 0, 20, 40], ['wallwalk', '', 'uc', 0, 3, 4], ['t2b', 'bar', 'c', 0, 5, 8], ['pullup', 'bar', 'u', 0, 5, 0], ['kte', 'bar', 'c', 0, 8, 0], ['hspu', '', 'u', 0, 0, 5], ['pistol', '', 'l', 0, 5, 8], ['hswalk', '', 'uc', 0, 0, 5], ['bmu', 'bar', 'u', 0, 0, 3], ['rmu', 'rings', 'u', 0, 0, 3],
      ['hpclean', 'bb', 'ul', 0, 3, 0], ['pclean', 'bb', 'ul', 0, 3, 0], ['cj', 'bb', 'ul', 0, 0, 2], ['snatch', 'bb', 'ul', 0, 0, 2], ['clean', 'bb', 'l', 0, 0, 2]],
  };
  const cfList = (area, gear, level, low) => (CF[area] || []).filter((e) => usable(e[1], gear) && e[2 + level] && !(low && JUMPS.includes(e[0]))).map((e) => ({ key: e[0], need: e[1], parts: e[2], reps: e[2 + level], area }));

  // Everything that suits this equipment, for one area.
  // Mat work, in class order: [key, easiest level, body parts, reps for beginner, intermediate, advanced].
  const PILATES = [['pihalfroll', 1, 'c', 6, 8, 8], ['pihundred', 1, 'c', 50, 100, 100], ['pirollup', 2, 'c', 0, 6, 10], ['pilegcircle', 1, 'cl', 5, 8, 10], ['pirollball', 2, 'c', 0, 8, 10], ['pisinglestr', 1, 'cl', 8, 12, 16], ['pidoublestr', 2, 'c', 0, 8, 12], ['piscissors', 2, 'cl', 0, 12, 16], ['picriss', 2, 'c', 0, 12, 20], ['pispine', 1, 'cu', 5, 6, 8], ['pisaw', 2, 'cl', 0, 8, 10], ['piswan', 1, 'u', 6, 8, 10], ['piswim', 1, 'culg', 12, 20, 30], ['pisidekick', 1, 'lg', 8, 12, 15], ['clamshell', 1, 'lg', 10, 12, 15], ['glutebridge', 1, 'lg', 10, 12, 15], ['piteaser', 3, 'c', 0, 0, 6], ['plank', 1, 'cu', 20, 30, 45], ['sideplank', 2, 'c', 0, 20, 30], ['birddog', 1, 'cg', 8, 10, 12]];
  // Stretches: [key, body parts]. Seconds per hold.
  const STRETCH = [['stneck', 'u'], ['stcross', 'u'], ['sttricep', 'u'], ['stwrist', 'u'], ['stneedle', 'uc'], ['stchest', 'u'], ['stcatcow', 'c'], ['stcobra', 'c'], ['stlat', 'uc'], ['stworld', 'ulcg'], ['sthipflex', 'lg'], ['stquad', 'l'], ['stham', 'l'], ['stcalf', 'l'], ['stfold', 'lc'], ['stbutterfly', 'lg'], ['stpigeon', 'lg'], ['stfigure4', 'lg'], ['sttwist', 'c'], ['stchild', 'ulc']];
  const candidates = (area, gear, level = 2, low = false) => {
    if (CF[area]) return cfList(area, gear, level, low);
    if (area === 'pilates') return PILATES.filter((e) => level >= e[1]).map((e) => ({ key: e[0], need: '', parts: e[2], reps: e[2 + level], area }));
    if (area === 'stretch') return STRETCH.map(([key, parts]) => ({ key, need: '', parts, reps: 30, area }));
    return (POOL[area] || []).filter(([key, need]) => usable(need, gear) && !(level === 1 && NOT_YET.includes(key)) && !(low && JUMPS.includes(key))).map(([key, need, reps, hard]) => ({ key, need, reps, hard: !!hard, area }));
  };

  // known(key): 2 = a favourite, 1 = already logged, 0 = neither.
  function suggest(focus, length, gear, known, level = 2, low = false, random = Math.random) {
    const base = PLAN[length] || PLAN[30]; const p = { ...base, sets: Math.max(2, base.sets + level - 2) }; const used = new Set(); const notes = [];
    const best = (area) => candidates(area, gear, level, low).filter((c) => !used.has(c.key))
      .map((c) => ({ ...c, score: random() * 3 + (c.need ? 2 : 0) + known(c.key) - (c.hard && !known(c.key) && level < 3 ? 20 : 0) }))
      .filter((c) => c.score > -10).sort((a, b) => b.score - a.score)[0];
    const take = (area, block, sets, reps) => { const c = best(area); if (!c) return null; used.add(c.key); return { key: c.key, area, block, sets, reps: reps || c.reps }; };
    const machines = Object.keys(CARDIO).filter((g) => gear.includes(g)).sort(() => random() - 0.5);
    const cardio = (i, block, minutes) => { const key = CARDIO[machines[i % machines.length]]; used.add(key); return { key, area: 'cardio', block, sets: 1, reps: minutes }; };
    const items = [];
    if (machines.length) items.push(cardio(0, 'warm', p.warm));
    else (low ? ['inchworm'] : ['jumpingjack', 'inchworm']).slice(0, length >= 30 ? 2 : 1).forEach((key) => { const c = candidates('cond', gear).find((x) => x.key === key); used.add(key); items.push({ key, area: 'cond', block: 'warm', sets: length >= 45 ? 2 : 1, reps: c.reps }); });
    const n = focus === 'core' ? CORE_N[length] : Math.min(p.n, PATTERN[focus].length);
    const missing = new Set();
    PATTERN[focus].slice(0, n).forEach((area) => {
      let it = take(area, 'main', p.sets);
      // Nothing with this equipment (or all used): fill the place with something close.
      if (!it) { if (!candidates(area, gear, level).length) missing.add(area); const spare = { glute: ['hinge', 'squat'], pull: ['core'], bi: ['tri', 'push'], tri: ['push'], calf: ['squat'], hinge: ['core'], squat: ['hinge'], push: ['core'], core: ['cond'] }[area] || []; for (let i = 0; i < spare.length && !it; i += 1) it = take(spare[i], 'main', p.sets); }
      if (it) items.push(it);
    });
    if (missing.has('pull') && focus !== 'arms') notes.push('There’s no good pulling exercise without a bar, rings, weights or machines, so this one is short on back work.');
    if (missing.has('bi')) notes.push('There’s nothing for the biceps without weights, machines or a pull-up bar.');
    if (p.end) {
      if (machines.length) items.push(cardio(1, 'end', p.end));
      else [0, 1].forEach(() => { const it = take('cond', 'end', 3); if (it) items.push(it); });
    }
    return { style: 'strength', level, focus, length, items, notes };
  }

  /* ---------- CrossFit / Functional: warm-up, a strength or skill piece, then a timed workout ---------- */
  const CF_PLAN = { 15: { warm: 3, s: 0, k: 0, min: 10, n: 3 }, 30: { warm: 5, s: 1, k: 0, min: 12, n: 3 }, 45: { warm: 8, s: 1, k: 0, min: 15, n: 4 }, 60: { warm: 10, s: 1, k: 1, min: 20, n: 4 } };
  const PARTS = { full: '', upper: 'u', lower: 'l', glutes: 'l', core: 'c', arms: 'u' };

  // Fit sets and reps to the format. Returns the minutes actually used.
  function shape(wod, items, level) {
    const list = items.filter((it) => it.block === 'wod'); const n = Math.max(1, list.length);
    if (wod.format === 'emom') wod.minutes = Math.max(n, Math.floor(wod.minutes / n) * n);
    list.forEach((it) => {
      const reps = it.base || it.reps;
      it.sets = wod.format === 'time' ? wod.rounds : wod.format === 'emom' ? Math.floor(wod.minutes / n) : 1;
      it.reps = it.area === 'cardio' || wod.format !== 'emom' ? reps : Math.max(1, Math.round(reps * 0.8));
    });
    return wod;
  }

  function crossfit(focus, length, gear, known, level = 2, low = false, random = Math.random) {
    const p = CF_PLAN[length] || CF_PLAN[30]; const want = PARTS[focus]; const used = new Set(); const notes = []; const items = [];
    const machines = Object.keys(CARDIO).filter((g) => gear.includes(g)).sort(() => random() - 0.5).map((g) => CARDIO[g]);
    const pick = (area, hit = new Set()) => {
      const all = cfList(area, gear, level, low).filter((c) => !used.has(c.key));
      const fit = all.filter((c) => !want || c.parts.includes(want));
      // Conditioning can be general when nothing matches the focus.
      return (fit.length || area !== 'cfm' ? fit : all)
        .map((c) => ({ ...c, score: random() * 4 + (c.need ? 1.5 : 0) + known(c.key) + [...c.parts].filter((x) => !hit.has(x)).length }))
        .sort((a, b) => b.score - a.score)[0];
    };
    const add = (c, block, sets, reps) => { used.add(c.key); const it = { key: c.key, area: c.area, block, sets, reps: reps || c.reps }; items.push(it); return it; };
    // Warm-up.
    if (machines.length) add({ key: machines[0], area: 'cardio' }, 'warm', 1, p.warm);
    else (low ? [['inchworm', 6], ['airsquat', 10]] : [['jumpingjack', 30], ['inchworm', 6], ['airsquat', 10]]).slice(0, length >= 30 ? 3 : 2).forEach(([key, reps]) => add({ key, area: 'cond' }, 'warm', length >= 45 ? 2 : 1, reps));
    // Strength and skill pieces. They may reuse nothing from the warm-up except general moves.
    used.clear(); machines.slice(0, 1).forEach((k) => used.add(k));
    if (p.s) { const c = pick('cfs'); if (c) add(c, 'skill', { 1: 3, 2: 4, 3: 5 }[level]); }
    if (p.k || (p.s && !items.some((it) => it.block === 'skill'))) { const c = pick('cfk'); if (c) add(c, 'skill', { 1: 3, 2: 4, 3: 5 }[level]); }
    // The workout: mix conditioning, weights and bodyweight.
    const hit = new Set(); const size = level === 1 && p.n > 3 ? p.n - 1 : p.n;
    for (let i = 0; i < size; i += 1) {
      const order = [['cfm', 'cfw', 'cfg'], ['cfw', 'cfg', 'cfm'], ['cfg', 'cfw', 'cfm'], ['cfg', 'cfw', 'cfm']][i];
      // A cardio machine can be the conditioning part, when it isn't only needed for the warm-up.
      if (i === 0 && machines.length && (machines.length > 1 || random() < 0.6)) { const it = add({ key: machines[1] || machines[0], area: 'cardio' }, 'wod', 1, 1); it.base = 1; continue; }
      let c = null; for (let j = 0; j < order.length && !c; j += 1) c = pick(order[j], hit);
      if (c) { const it = add(c, 'wod', 1); it.base = c.reps; [...c.parts].forEach((x) => hit.add(x)); }
    }
    const minutes = level === 1 ? p.min - 2 : p.min;
    const formats = level === 1 ? ['amrap', 'emom'] : ['amrap', 'emom', 'time'];
    const wod = { format: formats[Math.floor(random() * formats.length)], minutes, rounds: Math.max(3, Math.round(minutes / 4) + level - 2) };
    shape(wod, items, level);
    if (!cfList('cfg', gear, level).concat(cfList('cfw', gear, level)).some((c) => ['bdrow', 'ringrow', 'pullup', 'c2b', 'bmu', 'rmu', 'rope', 'dbrow', 'dbsnatch', 'dbclean', 'hpclean', 'sdhp'].includes(c.key)) && (focus === 'full' || focus === 'upper')) notes.push('There’s no good pulling exercise without a bar, rings or weights, so this one is short on back work.');
    if (level === 1) notes.push('Keep the weights light and stop a set if your form breaks.');
    return { style: 'crossfit', level, focus, length, items, notes, wod };
  }

  /* ---------- Pilates, stretching and the extra choices ---------- */
  const shuffle = (list, random) => list.map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const inOrder = (table, list) => list.sort((a, b) => table.findIndex((e) => e[0] === a.key) - table.findIndex((e) => e[0] === b.key));
  function stretches(focus, n, random) {
    const want = PARTS[focus] === undefined ? '' : focus === 'glutes' ? 'g' : PARTS[focus];
    const all = shuffle(candidates('stretch', []), random);
    let list;
    if (want) list = all.filter((c) => c.parts.includes(want));
    else { // Full body: take turns between upper body, legs and hips, and back.
      const by = ['u', 'l', 'c'].map((p) => all.filter((c) => c.parts[0] === p || (p === 'l' && c.parts[0] === 'u' && c.parts.includes('g'))));
      list = []; for (let i = 0; i < all.length; i += 1) by.forEach((g) => { if (g[i] && !list.includes(g[i])) list.push(g[i]); });
    }
    return inOrder(STRETCH, list.slice(0, n));
  }
  const item = (c, block, sets) => ({ key: c.key, area: c.area, block, sets, reps: c.reps });
  function pilates(focus, length, level, random) {
    const n = { 15: 7, 30: 10, 45: 13, 60: 15 }[length] || 10; const sets = { 15: 1, 30: 2, 45: 2, 60: 3 }[length] || 2;
    const want = focus === 'glutes' ? 'g' : focus === 'arms' ? 'u' : PARTS[focus];
    const list = candidates('pilates', [], level).map((c) => ({ ...c, score: random() * 2 + (want && c.parts.includes(want) ? 3 : 0) + (c.key.startsWith('pi') ? 1 : 0) })).sort((a, b) => b.score - a.score).slice(0, n);
    const warm = candidates('pelvic', []).filter((c) => c.key === 'breathing' || c.key === 'pelvictilt').map((c) => item(c, 'warm', 1));
    return { style: 'pilates', level, focus, length, items: warm.concat(inOrder(PILATES, list).map((c) => item(c, 'flow', sets))), notes: ['Move slowly and with control. Stop a set when you lose the shape.'] };
  }
  function stretchFlow(focus, length, level, random) {
    const n = { 15: 9, 30: 14, 45: 17, 60: 20 }[length] || 14; const sets = { 15: 1, 30: 2, 45: 2, 60: 3 }[length] || 2;
    const list = stretches(focus, n, random);
    return { style: 'stretch', level, focus, length, items: list.map((c) => item(c, 'flow', sets)), notes: ['Warm up with a few minutes of easy movement. Do one-sided stretches on both sides, breathe slowly and don’t bounce.'].concat(list.length < n ? ['There are fewer stretches for this area, so it may finish early.'] : []) };
  }
  // The one way in: build a workout from the saved choices.
  function build(t, known, random = Math.random) {
    const ex = t.extras || {}; const applies = (k) => !!ex[k] && EXTRAS.find((e) => e[0] === k)[2].includes(t.style);
    const low = applies('low');
    if (t.style === 'stretch') return stretchFlow(t.focus, t.length, t.level, random);
    const d = t.style === 'pilates' ? pilates(t.focus, t.length, t.level, random) : (t.style === 'crossfit' ? crossfit : suggest)(t.focus, t.length, t.gear, known, t.level, low, random);
    d.extras = { low };
    if (low && t.style !== 'pilates') d.notes.push('Low impact: no jumping moves.');
    if (applies('bone')) {
      if (low) d.notes.push('Low impact is on, so the jumps for bone strength are left out. The strength work still counts.');
      else { d.items.push({ key: 'pogohop', area: 'impact', block: 'bone', sets: 5, reps: 10 }); }
      d.notes.push('Bone strength: if you have low bone density, a past fracture or leaking, check with a health professional before jumping or deep bending and twisting.');
    }
    if (applies('pelvic')) {
      const used = new Set(d.items.map((x) => x.key));
      const all = candidates('pelvic', []).filter((c) => !used.has(c.key));
      const first = all.filter((c) => c.key === 'pelvicfloor'); const rest = shuffle(all.filter((c) => c.key !== 'pelvicfloor'), random).slice(0, 2);
      d.items.push(...first.concat(rest).map((c) => item(c, 'pelvic', 2)));
    }
    if (applies('cool')) {
      d.items.push(...stretches(t.focus, { 15: 3, 30: 4, 45: 5, 60: 6 }[t.length] || 4, random).map((c) => item(c, 'cool', 1)));
      d.notes.push('The stretch cool-down adds a few minutes. Hold each for about 30 seconds on each side.');
    }
    return d;
  }

  window.NEXTREP_TRAVEL = { build, EXTRAS, FOCUS, LENGTHS, STYLES, LEVELS, LEVEL_NOTE, REST, FORMATS, GEAR, CARDIO, POOL, CF, candidates, suggest, crossfit, shape };
})();
