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
  function build(level, minutes) {
    const [title, why, moves] = PLANS[level + minutes]; const rest = REST[level];
    // Time kept back for getting ready and cooling down.
    const room = (minutes - Math.min(8, minutes / 5)) * 60;
    const sets = moves.map(() => 1); const cost = moves.map((m) => work(m) + rest);
    let used = 2 * (work(HALO) + rest) + cost.reduce((n, c) => n + c, 0);
    // Add one set at a time, to the move with the fewest, while it still fits.
    for (;;) {
      let next = -1;
      sets.forEach((n, i) => { if (used + cost[i] <= room + rest && (next < 0 || n < sets[next])) next = i; });
      if (next < 0) break;
      sets[next] += 1; used += cost[next];
    }
    const rows = [HALO, ...moves].map(([key, reps, note], i) => [key, i ? sets[i - 1] : 2, reps, note]);
    return { id: `kb-s-${level}${minutes}`, level, length: minutes, title, why, rest, single: rows };
  }
  const SESSIONS = LEVELS.flatMap(([l]) => LENGTHS.map((n) => build(l, n)));
  window.NEXTREP_KETTLEBELL = { COLOURS, WEIGHTS: Object.keys(COLOURS).map(Number), ROUTINES, SESSIONS, LEVELS, LENGTHS, ALL: [...SESSIONS, ...ROUTINES], keys: Object.keys(MOVES) };
})();
