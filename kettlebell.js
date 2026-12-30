/* Next Rep — kettlebell lifts, how-to notes and starting routines.
 * Data only. Sets, reps and weights are starting suggestions and can be changed.
 */
(function () {
  'use strict';
  const L = window.NEXTREP_LIBRARY; const G = window.NEXTREP_LIFTGUIDE; if (!L || !G) return;
  const GROUP = 'Dumbbell and kettlebell';
  // key: [name, note, per hand, primary, secondary, standard, setup, cues, faults]
  const MOVES = {
    kbdl: ['Kettlebell deadlift', 'The hinge every swing is built on', false, 'glutes hamstrings', 'lowerback quads forearms abs', 'from the floor to standing tall with a flat back.', 'Bell between the feet, level with the ankles.|Feet about hip to shoulder width.', 'Push the hips back.|Flat back, long arms.|Stand tall and squeeze the glutes.', 'Squatting straight down.|Rounding the back.|Leaning back at the top.'],
    kbpress: ['Kettlebell press', 'One arm at a time', false, 'shoulders triceps', 'abs traps upperback', 'from the rack to a locked elbow overhead.', 'Bell resting on the outside of the forearm.|Elbow close to the ribs, wrist straight.', 'Squeeze the glutes and brace.|Press up and slightly back.|Lower with control.', 'Bent wrist.|Leaning away from the bell.|Arching the lower back.'],
    kbrow: ['Kettlebell row', 'One arm, supported on the thigh', false, 'upperback lats', 'biceps forearms lowerback', 'bell to the lower ribs, then a full stretch.', 'Staggered stance, free hand on the front thigh.|Flat back, hinged forward.', 'Pull the elbow toward the hip.|Pause at the top.|Do both sides.', 'Twisting the body.|Shrugging.|Rounding the back.'],
    kbswing1: ['One-arm kettlebell swing', 'Harder than the two-hand swing', false, 'glutes hamstrings', 'lowerback abs obliques forearms shoulders', 'hips snap the bell to chest height with one arm.', 'Bell a short way in front of you.|Learn the two-hand swing first.', 'Snap the hips.|Keep the shoulders square.|Change hands between sets.', 'Turning toward the bell.|Lifting with the arm.|Squatting instead of hinging.'],
    kbclean: ['Kettlebell clean', 'Floor or swing into the rack', false, 'glutes hamstrings', 'forearms biceps upperback abs shoulders', 'from the swing into a quiet rack position.', 'Hinge as for a one-arm swing.|Keep the elbow close.', 'Drive with the hips.|Zip the bell up close to the body.|Slide the hand around the bell, soft landing.', 'Bell banging the forearm.|Curling it up.|Bell swinging far from the body.'],
    kbhalo: ['Kettlebell halo', 'Gentle shoulder warm-up', false, 'shoulders', 'traps upperback abs triceps', 'a full slow circle around the head each way.', 'Hold the bell by the sides of the handle.|Start light.', 'Keep the ribs down.|Move the bell, not the head.|Change direction.', 'Arching the back.|Ducking the head.|Rushing.'],
    kbdclean: ['Double kettlebell clean', 'Two matching kettlebells', true, 'glutes hamstrings', 'upperback forearms biceps abs shoulders', 'both bells land softly in the rack.', 'Feet a little wider so the bells pass between the legs.|Flat back.', 'Drive with the hips.|Keep the elbows close.|Stand tall in the rack.', 'Curling the bells.|Bells knocking the forearms.|Rounding the back.'],
    kbdpress: ['Double kettlebell press', 'Two matching kettlebells', true, 'shoulders triceps', 'abs traps upperback glutes', 'both elbows locked overhead.', 'Both bells in the rack.|Feet under the hips.', 'Squeeze the glutes.|Press both together.|Lower to the rack with control.', 'Arching the lower back.|Bent wrists.|Pressing forward instead of up.'],
    kbfsquat: ['Double kettlebell front squat', 'Two matching kettlebells in the rack', true, 'quads glutes', 'abs upperback adductors hamstrings', 'hips below the top of the knees, then stand fully.', 'Both bells in the rack, elbows close.|Feet about shoulder width.', 'Brace before you go down.|Stay tall.|Drive through the whole foot.', 'Elbows dropping onto the knees.|Heels lifting.|Rounding the upper back.'],
    kbrlunge: ['Kettlebell reverse lunge', 'Step back with the bell held at the chest', false, 'quads glutes', 'hamstrings adductors abs', 'back knee just above the floor, then stand fully.', 'Hold the bell at the chest with both hands.|Feet under the hips.', 'Step back far enough.|Drive through the front foot.|Stay tall.', 'Front heel lifting.|Back knee hitting the floor.|Leaning forward.'],
    kbsquat1: ['Single-arm front squat', 'One kettlebell in the rack', false, 'quads glutes', 'abs obliques upperback adductors', 'hips below the top of the knees, then stand fully.', 'Bell in the rack, elbow close.|Free arm out for balance.', 'Brace before you go down.|Do not lean to one side.|Change sides.', 'Twisting toward the bell.|Elbow dropping.|Heels lifting.'],
    kbpushpress: ['Kettlebell push press', 'Legs help the bell overhead', false, 'shoulders triceps', 'quads glutes abs traps', 'from a shallow dip to a locked elbow overhead.', 'Bell in the rack.|Feet under the hips.', 'Dip straight down a little.|Drive with the legs, then press.|Lower with control.', 'Dipping forward.|Pressing before the legs finish.|Arching the lower back.'],
    kbfloorpress: ['Kettlebell floor press', 'One arm, lying on your back', false, 'chest triceps', 'shoulders abs', 'from the upper arm touching the floor to a straight arm.', 'Lie back with knees bent.|Roll on to your side to pick up and put down the bell.', 'Keep the wrist straight.|Press straight up.|Let the upper arm rest softly on the floor.', 'Bent wrist.|Bouncing the elbow.|Elbow flared wide.'],
    kbhighpull: ['Kettlebell high pull', 'Wide stance, both hands', false, 'traps glutes hamstrings', 'shoulders upperback quads biceps', 'from the floor to the lower chest with elbows high.', 'Wide stance, bell between the feet.|Both hands on the handle.', 'Drive with legs and hips first.|Then pull with the elbows high.|Flat back.', 'Pulling with the arms first.|Rounding the back.|Elbows below the hands.'],
    kbgorilla: ['Gorilla row', 'Two kettlebells, one arm rows at a time', true, 'upperback lats', 'biceps forearms lowerback hamstrings', 'bell to the lower ribs while the other stays on the floor.', 'Wide stance, both bells between the feet.|Hinge with a flat back.', 'Push down into the resting bell.|Pull the elbow toward the hip.|Swap arms.', 'Twisting the body.|Shrugging.|Rounding the back.'],
    kbaround: ['Around-the-body pass', 'Gentle warm-up for grip and trunk', false, 'abs obliques', 'forearms shoulders', 'smooth circles around the hips, each way.', 'Stand tall, feet hip width.|Start light.', 'Keep the hips still.|Pass the bell hand to hand.|Change direction.', 'Swaying the hips.|Rushing.|Bending forward.'],
  };
  const lines = (s) => s.split('|').map((x) => `- ${x}`).join('\n');
  Object.entries(MOVES).forEach(([key, m]) => L.LIFTS.push([key, m[0], GROUP, [], m[1], m[2]]));
  const base = G.get;
  G.get = (key) => {
    const m = Object.prototype.hasOwnProperty.call(MOVES, key) ? MOVES[key] : null; if (!m) return base(key);
    return { primary: m[3].split(' '), secondary: m[4].split(' '), howTo: `Standard: ${m[5]}\nSetup:\n${lines(m[6])}\nCues:\n${lines(m[7])}\nCommon faults:\n${lines(m[8])}` };
  };
  // Competition colour for each weight in kg. 10 and 14 kg add a black stripe.
  const COLOURS = { 8: '#ff3fae', 10: '#ff3fae', 12: '#1e9bff', 14: '#1e9bff', 16: '#ffe100', 20: '#b04dff', 24: '#14e05a', 28: '#ff8a00', 32: '#ff2b2b', 36: '#c3ccd1', 40: '#ffffff' };
  // [lift key, sets, reps, note]
  const ROUTINES = [
    { id: 'kb-basics', title: 'Beginner basics', why: 'The four patterns to learn first. Rest about a minute between sets.', rest: 60, single: [['kbdl', 3, 8], ['goblet', 3, 8], ['kbpress', 3, 5, 'each side'], ['kbrow', 3, 8, 'each side']] },
    { id: 'kb-swings', title: 'Swing intervals', why: '10 sets of 10 swings with 30 seconds’ rest. Stop if your form slips.', rest: 30, single: [['kbswing', 10, 10]] },
    { id: 'kb-getups', title: 'Swings and Turkish get-ups', why: 'Based on the well-known Simple and Sinister pairing. Learn the get-up with no weight first.', rest: 45, single: [['kbswing', 10, 10], ['tgu', 10, 1, 'change sides each set']] },
    { id: 'kb-ladder', title: 'Clean and press ladder', why: 'Do 1, then 2, then 3 reps of each. That is one ladder; do three.', rest: 60, single: [['kbclean', 3, 6, 'each side'], ['kbpress', 3, 6, 'each side']], pair: [['kbdclean', 3, 6], ['kbdpress', 3, 6]] },
    { id: 'kb-abc', title: 'Armor Building Complex', why: 'Dan John’s complex: 2 cleans, 1 press and 3 front squats back to back make one round. Do 5 rounds.', rest: 60, pair: [['kbdclean', 5, 2], ['kbdpress', 5, 1], ['kbfsquat', 5, 3]] },
    { id: 'kb-circuit', title: 'Full-body circuit', why: 'Go from one exercise to the next, rest a minute, and repeat three times.', rest: 60, single: [['kbhalo', 3, 5, 'each way'], ['goblet', 3, 10], ['kbswing', 3, 15], ['kbrow', 3, 8, 'each side'], ['kbpress', 3, 6, 'each side']] },
    { id: 'kb-minute', title: 'Every-minute swings', why: 'Start a set of 15 swings at the top of each minute and rest for what is left. Ten minutes.', every: 60, single: [['kbswing', 10, 15]] },
    { id: 'kb-pressday', title: 'Press and row day', why: 'Upper body push and pull. Do all sets of the press, then the rows.', rest: 60, single: [['kbhalo', 2, 5, 'each way'], ['kbpress', 5, 5, 'each side'], ['kbrow', 5, 8, 'each side']] },
    { id: 'kb-legs', title: 'Leg day', why: 'Squat, hinge and swing for legs and glutes.', rest: 75, single: [['goblet', 4, 10], ['kbdl', 4, 10], ['kbswing', 4, 15]], pair: [['kbfsquat', 4, 6], ['kbdl', 4, 10], ['kbswing', 4, 15]] },
    { id: 'kb-double', title: 'Double bell strength', why: 'Clean, squat and press with two matching kettlebells. Rest well between sets.', rest: 90, pair: [['kbdclean', 5, 5], ['kbfsquat', 5, 5], ['kbdpress', 5, 5], ['kbgorilla', 4, 8, 'each side']] },
    { id: 'kb-control', title: 'Core and control', why: 'Slow get-ups and one-arm swings that make you resist twisting.', rest: 60, single: [['kbhalo', 2, 5, 'each way'], ['tgu', 6, 1, 'change sides each set'], ['kbswing1', 5, 10, 'each side']] },
  ];
  /* ---------- Sessions by level and length ---------- */
  const LEVELS = [['b', 'Beginner'], ['i', 'Intermediate'], ['a', 'Advanced']];
  const LENGTHS = [15, 30, 45, 60];
  const REST = { b: 75, i: 60, a: 45 };
  // [lift key, reps, note]. Every session uses one kettlebell and starts with halos to warm up.
  const HALO = ['kbhalo', 5, 'each way'];
  const PLANS = {
    b15: ['Hinge and squat basics', 'Three patterns to learn first, at an easy pace.', [['kbdl', 8], ['goblet', 8], ['kbrow', 8, 'each side']]],
    b30: ['First full session', 'Hinge, squat, press, row and your first swings.', [['kbdl', 8], ['goblet', 8], ['kbpress', 5, 'each side'], ['kbrow', 8, 'each side'], ['kbswing', 10]]],
    b45: ['Steady builder', 'The same patterns with more practice sets.', [['kbdl', 8], ['goblet', 8], ['kbpress', 5, 'each side'], ['kbrow', 8, 'each side'], ['kbswing', 10]]],
    b60: ['Long practice', 'Unhurried practice, with the get-up added. Learn the get-up with no weight first.', [['kbdl', 10], ['goblet', 8], ['kbpress', 5, 'each side'], ['kbrow', 8, 'each side'], ['kbswing', 10], ['tgu', 1, 'change sides each set']]],
    i15: ['Quick swing and press', 'Swings for power, then pressing and squatting.', [['kbswing', 15], ['kbpress', 6, 'each side'], ['goblet', 10]]],
    i30: ['Clean and press day', 'Cleans and presses, backed up by squats, swings and rows.', [['kbswing', 15], ['kbclean', 6, 'each side'], ['kbpress', 6, 'each side'], ['goblet', 10], ['kbrow', 8, 'each side']]],
    i45: ['Full-body strength', 'Every main pattern, including the get-up and the one-arm swing.', [['kbswing', 15], ['kbclean', 6, 'each side'], ['kbpress', 6, 'each side'], ['goblet', 10], ['kbrow', 8, 'each side'], ['kbswing1', 10, 'each side'], ['tgu', 1, 'change sides each set']]],
    i60: ['Strength and get-ups', 'A long strength session with deadlifts to finish.', [['kbswing', 15], ['kbclean', 6, 'each side'], ['kbpress', 6, 'each side'], ['goblet', 10], ['kbrow', 8, 'each side'], ['kbswing1', 10, 'each side'], ['tgu', 1, 'change sides each set'], ['kbdl', 10]]],
    a15: ['Fast one-arm work', 'One-arm swings and cleans with short rests.', [['kbswing1', 10, 'each side'], ['kbclean', 8, 'each side'], ['kbpress', 8, 'each side']]],
    a30: ['One-arm power', 'Short rests. Keep every rep sharp and stop before your form slips.', [['kbswing1', 12, 'each side'], ['kbclean', 8, 'each side'], ['kbpress', 8, 'each side'], ['goblet', 12], ['tgu', 1, 'change sides each set']]],
    a45: ['Heavy full body', 'Use your heaviest bell you can move well.', [['kbswing', 20], ['kbclean', 8, 'each side'], ['kbpress', 8, 'each side'], ['goblet', 12], ['kbrow', 10, 'each side'], ['kbswing1', 12, 'each side'], ['tgu', 2, 'change sides each set']]],
    a60: ['Long grind', 'High volume. Only for when you are fresh and your technique is solid.', [['kbswing', 20], ['kbclean', 8, 'each side'], ['kbpress', 8, 'each side'], ['goblet', 12], ['kbrow', 10, 'each side'], ['kbswing1', 12, 'each side'], ['tgu', 2, 'change sides each set'], ['kbdl', 12]]],
  };
  // Seconds of work in one set, used to fit the sets into the chosen length.
  const work = ([key, reps, note]) => reps * (key === 'tgu' ? 35 : key.startsWith('kbswing') ? 2 : 3) * (note && note.startsWith('each') ? 2 : 1);
  function fit(level, minutes, moves, warm = HALO) {
    const rest = REST[level];
    // Time kept back for getting ready and cooling down.
    const room = (minutes - Math.min(8, minutes / 5)) * 60;
    const sets = moves.map(() => 1); const cost = moves.map((m) => work(m) + rest);
    let used = 2 * (work(warm) + rest) + cost.reduce((n, c) => n + c, 0);
    // Add one set at a time, to the move with the fewest, while it still fits.
    for (;;) {
      let next = -1;
      sets.forEach((n, i) => { if (used + cost[i] <= room + rest && (next < 0 || n < sets[next])) next = i; });
      if (next < 0) break;
      sets[next] += 1; used += cost[next];
    }
    const rows = [warm, ...moves].map(([key, reps, note], i) => [key, i ? sets[i - 1] : 2, reps, note]);
    return rows;
  }
  function build(level, minutes) {
    const [title, why, moves] = PLANS[level + minutes];
    return { id: `kb-s-${level}${minutes}`, level, length: minutes, title, why, rest: REST[level], single: fit(level, minutes, moves) };
  }
  /* ---------- Surprise me: a random session that stays balanced ---------- */
  // Reps by level, taken from the sessions above.
  const REPS = { b: { kbhalo: 5, kbaround: 10, kbdl: 8, kbswing: 10, goblet: 8, kbrlunge: 6, kbpress: 5, kbfloorpress: 6, kbrow: 8, kbhighpull: 8, kbgorilla: 6, tgu: 1 }, i: { kbhalo: 5, kbaround: 10, kbdl: 10, kbswing: 15, kbswing1: 10, kbclean: 6, goblet: 10, kbrlunge: 8, kbsquat1: 6, kbpress: 6, kbpushpress: 6, kbfloorpress: 8, kbrow: 8, kbhighpull: 10, kbgorilla: 8, tgu: 1 }, a: { kbhalo: 5, kbaround: 10, kbdl: 12, kbswing: 20, kbswing1: 12, kbclean: 8, goblet: 12, kbrlunge: 10, kbsquat1: 8, kbpress: 8, kbpushpress: 8, kbfloorpress: 10, kbrow: 10, kbhighpull: 12, kbgorilla: 10, tgu: 2 } };
  const NOTES = { kbhalo: 'each way', kbaround: 'each way', kbpress: 'each side', kbrow: 'each side', kbswing1: 'each side', kbclean: 'each side', kbrlunge: 'each side', kbsquat1: 'each side', kbpushpress: 'each side', kbfloorpress: 'each side', kbgorilla: 'each side', tgu: 'change sides each set' };
  const COUNT = { 15: 4, 30: 5, 45: 6, 60: 7 };
  // The choices for each job. Moves a level has no reps for are left out.
  const SLOTS = { warm: ['kbhalo', 'kbaround'], hinge: ['kbswing', 'kbswing1', 'kbclean', 'kbdl'], press: ['kbpress', 'kbfloorpress', 'kbpushpress'], squat: ['goblet', 'kbrlunge', 'kbsquat1'], pull: ['kbrow', 'kbhighpull', 'kbgorilla'] };
  // A warm-up, then one hinge, press, squat and pull; longer sessions add more.
  // Each slot changes from last time, unless the only other choices were just logged. Gorilla rows need a pair of kettlebells.
  // `weight` makes some moves more likely than others (the longer since it was logged, the higher).
  function pick(level, minutes, before = [], hasPair = false, weight = () => 1, random = Math.random) {
    // A random order in which heavier moves tend to come first.
    const mix = (a) => a.map((k) => [k, random() ** (1 / weight(k))]).sort((x, y) => y[1] - x[1]).map(([k]) => k);
    const can = (slot) => SLOTS[slot].filter((k) => REPS[level][k] && (hasPair || k !== 'kbgorilla'));
    const one = (slot) => { const every = can(slot); const rested = every.filter((k) => weight(k) >= 1); const all = rested.length ? rested : every; const fresh = all.filter((k, i) => k !== before[Object.keys(SLOTS).indexOf(slot)]); return mix(fresh.length ? fresh : all)[0]; };
    const main = Object.keys(SLOTS).map(one);
    const others = can('hinge').filter((k) => k !== main[1]);
    const extras = mix(level === 'b' && minutes < 45 ? others : [...others, 'tgu']);
    return [...main, ...extras].slice(0, COUNT[minutes] + 1);
  }
  function surprise(level, minutes, keys) {
    const [warm, ...moves] = keys.map((k) => [k, REPS[level][k], NOTES[k]].filter(Boolean));
    return { id: `kb-r-${level}${minutes}-${keys.join('-')}`, pickId: 'kb-r', random: true, needsPair: keys.includes('kbgorilla'), level, length: minutes, title: 'Smart Workout', why: 'Picked at random, with a hinge, press, squat and pull so it stays balanced, leaning towards moves you haven’t logged lately. Tap Smart Shuffle for another.', rest: REST[level], single: fit(level, minutes, moves, warm) };
  }
  const valid = (x) => !!x && !!REPS[x.level] && !!COUNT[x.length] && Array.isArray(x.keys) && SLOTS.warm.includes(x.keys[0]) && x.keys.every((k) => REPS[x.level][k]);
  // Swapping one move in a random workout: others for the same job, then the rest. Nothing already in it.
  function choices(level, minutes, keys, slot, hasPair = false) {
    const jobs = Object.values(SLOTS);
    const can = (k) => REPS[level][k] && !keys.includes(k) && (hasPair || k !== 'kbgorilla') && !(k === 'tgu' && level === 'b' && minutes < 45);
    const same = (jobs[slot] || [...SLOTS.hinge, 'tgu']).filter(can);
    // The first move stays a warm-up.
    const rest = slot ? Object.keys(REPS[level]).filter((k) => can(k) && !same.includes(k) && !SLOTS.warm.includes(k)) : [];
    return { same, rest };
  }
  const SESSIONS = LEVELS.flatMap(([l]) => LENGTHS.map((n) => build(l, n)));
  window.NEXTREP_KETTLEBELL = { COLOURS, WEIGHTS: Object.keys(COLOURS).map(Number), ROUTINES, SESSIONS, LEVELS, LENGTHS, ALL: [...SESSIONS, ...ROUTINES], pick, surprise, valid, choices, keys: Object.keys(MOVES) };
})();
