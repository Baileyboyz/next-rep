/* Next Rep coaching library: wording the Coach draws on. All original short cues, grouped so it can rotate them.
   Ideas follow common North American coaching practice: mechanics, then consistency, then intensity; short external cues; small load jumps. */
window.NEXTREP_COACH = {
  // How you rated it last time. {w} is one weight step (or two after Easy on heavier lifts).
  rating: {
    heavier: {
      easy: ['Last time felt easy. Go up {w} if every rep stays clean.', 'Last time felt easy. You have more in the tank: add {w}.', 'Last time felt easy. Time to load the bar: {w} more.'],
      right: ['Two solid sessions. Nudge it up {w} and keep it just as clean.', 'You have earned a small jump: add {w}.', 'Solid again. Go a touch heavier, {w}, and own every rep.'],
      hard: ['Last time was hard. Hold or ease the weight and focus on form.', 'Last time was hard. Stay here and make each rep look the same.', 'Last time was hard. Take a little off if your positions slip.'],
    },
    // A first "About right": settle in before moving up.
    cleanLoad: {
      right: ['Last time was about right. Stay at {w} and make every rep clean.', 'Last time was about right. No rush: own {w} once more.', 'Last time was about right. Repeat {w} and sharpen your form.'],
    },
    cleanReps: {
      right: ['Last time was about right. Match it with clean reps before adding more.', 'Last time was about right. No rush: same reps, better reps.'],
    },
    cleanHold: {
      right: ['Last time was about right. Match it and hold your position well.'],
    },
    // Light weights, where one step is a big jump (more than about a tenth).
    light: {
      easy: ['Last time felt easy. Try the next weight up, {w} more.'],
      right: ['Two solid sessions. The next jump is big, so add a rep or two first.', 'Solid again. Build your reps here before moving up {w}.'],
      hard: ['Last time was hard. Stay with this weight and focus on form.'],
    },
    reps: {
      easy: ['Last time felt easy. Try two more reps.', 'Last time felt easy. Add a rep or two, or slow the lowering.', 'Last time felt easy. Push the set a little further.'],
      right: ['Two solid sessions. Add one clean rep.', 'Solid again. Get one more than before.'],
      hard: ['Last time was hard. Match it and make every rep count.', 'Last time was hard. Break it into smaller, cleaner sets.'],
    },
    hold: {
      easy: ['Last time felt easy. Hold it a little longer.', 'Last time felt easy. Add a few seconds and stay tight.'],
      right: ['Two solid sessions. Add a few seconds.', 'Solid again. One more breath before you come down.'],
      hard: ['Last time was hard. Match it and keep your position.'],
    },
    stretch: {
      easy: ['Last time felt easy. Hold a little longer or ease a bit deeper.'],
      right: ['Last time was about right. Settle in and let each breath out take you a touch further.'],
      hard: ['Last time was hard. Back off a little and never force it.'],
    },
    time: {
      easy: ['Last time felt easy. Attack it a bit faster.', 'Last time felt easy. Cut your rest short and chase a faster time.'],
      right: ['Last time was about right. Shave a few seconds off.', 'Last time was about right. Go out the same and finish stronger.'],
      hard: ['Last time was hard. Start steadier and finish strong.'],
    },
    score: {
      easy: ['Last time felt easy. Go after a better score.', 'Last time felt easy. Push the pace from the start.'],
      right: ['Last time was about right. Aim for a little more.', 'Last time was about right. One more rep than before wins the day.'],
      hard: ['Last time was hard. Pace it and aim to match it.'],
    },
  },
  // Themes found in your own notes. fix: something to work on. keep: it has been going well.
  themes: {
    'Depth': { fix: ['Go deeper: get below parallel on every rep.', 'Sit all the way down, hip crease below the knee.', 'Own the bottom: same depth on the last rep as the first.'], keep: 'keep going deep' },
    'Heels and feet': { fix: ['Keep your heels flat.', 'Grip the floor with your whole foot.', 'Drive through mid-foot and heel.'], keep: 'keep your heels flat' },
    'Jump and drive': { fix: ['Jump and drive from your hips.', 'Push the floor away, hard.', 'Snap the hips open before the arms pull.'], keep: 'keep jumping through it' },
    'Elbows': { fix: ['Get your elbows forward and up.', 'Fast elbows: punch them through.', 'Lead with your elbows out of the bottom.'], keep: 'keep those elbows up' },
    'Shoulders and mobility': { fix: ['Warm up your shoulder mobility first.', 'Set your shoulders before you move.', 'Open up your shoulders with a few easy sets first.'], keep: 'keep up the shoulder warm-up' },
    'Back position': { fix: ['Keep your back flat and chest up.', 'Proud chest, flat back.', 'Set your back before the weight leaves the floor.'], keep: 'keep that back position' },
    'Knees': { fix: ['Watch your knees: keep them in line.', 'Push your knees out over your toes.', 'Spread the floor with your feet.'], keep: 'keep your knees in line' },
    'Grip': { fix: ['Check your grip before you start.', 'Squeeze the bar hard.', 'Set your hands the same way every set.'], keep: 'stick with that grip' },
    'Breathing and bracing': { fix: ['Brace and control your breath each rep.', 'Big breath, tight belly, then move.', 'Brace like someone is about to poke your stomach.'], keep: 'keep bracing' },
    'Control and tempo': { fix: ['Slow down and stay in control.', 'Count the way down, then drive up.', 'Own the lowering; no bouncing.'], keep: 'stay controlled' },
    'Form and technique': { fix: ['Put good form ahead of extra weight.', 'Mechanics first, then consistency, then intensity.', 'Do the basics unusually well today.'], keep: 'keep that form' },
    'Lockout': { fix: ['Finish every rep: lock it out.', 'Stand all the way tall at the top.', 'Show a clear finish before the next rep.'], keep: 'keep finishing your reps' },
    'Bar path': { fix: ['Keep the bar close.', 'Move the weight in a straight line.', 'Let the bar brush past you, not swing away.'], keep: 'keep the bar close' },
    'Hips': { fix: ['Send your hips back first.', 'Hips and shoulders rise together.', 'Squeeze your glutes to finish.'], keep: 'keep using those hips' },
    'Core and midline': { fix: ['Ribs down, belly tight.', 'Lock your midline before every rep.', 'Squeeze your glutes and belly to stay solid.'], keep: 'keep that midline tight' },
    'Range of motion': { fix: ['Use the full range on every rep.', 'No half reps: start and finish all the way.'], keep: 'keep using the full range' },
    'Pacing': { fix: ['Start at a pace you can hold.', 'Break the sets early, before you have to.', 'Plan your breaks and keep them short.'], keep: 'stick with that pacing' },
    'Landing': { fix: ['Land soft and quiet, knees bent.', 'Stick each landing before the next jump.'], keep: 'keep those landings soft' },
    'Balance and sides': { fix: ['Start with your weaker side and match it with the other.', 'Even pressure left and right.'], keep: 'keep both sides even' },
    'Aches and pains': { fix: ['Warm up gently, shorten the range if needed, and stop if it hurts.', 'Go lighter around that sore spot, and get pain that lingers checked.'], keep: 'keep listening to your body' },
  },
  // One focus cue for the kind of movement, rotating each time you log it.
  focus: {
    squat: ['Big breath and brace before you go down.', 'Push your knees out over your toes.', 'Keep your weight over mid-foot.', 'Chest up out of the bottom.', 'Spread the floor as you stand.', 'Finish tall with your glutes tight.'],
    lunge: ['Front foot flat, drive through the heel.', 'Step long enough to stay balanced.', 'Torso tall, eyes forward.', 'Front knee tracks over your toes.'],
    hinge: ['Push your hips back to a wall behind you.', 'Flat back, weight close to you.', 'Get tight before you lift.', 'Push the floor away.', 'Stand tall without leaning back.'],
    olympic: ['Patient off the floor, fast at the top.', 'Keep the bar close.', 'Jump, then pull yourself under.', 'Arms stay long until your hips open.', 'Receive it solid before you stand.'],
    overhead: ['Squeeze your glutes and keep your ribs down.', 'Press straight up, then bring your head through.', 'Forearms vertical at the start.', 'Finish with the weight over mid-foot.', 'Short dip, straight down, then drive.'],
    press: ['Shoulder blades back and down.', 'Lower with control to the same spot each rep.', 'Elbows about halfway out from your sides.', 'Keep your body in one straight line.', 'Press the floor or bar away hard.'],
    pull: ['Start by drawing your shoulder blades down.', 'Drive your elbows to your ribs.', 'Full hang at the bottom, chin clearly over at the top.', 'Keep a tight hollow body.'],
    row: ['Lead with your elbows.', 'Pause and squeeze at your ribs.', 'Keep your torso still.', 'Reach all the way out, then pull.'],
    kip: ['Swing from your shoulders: tight arch, tight hollow.', 'Legs together, toes pointed.', 'Find your rhythm before adding reps.', 'Push down on the bar in the hollow.'],
    handstand: ['Push the floor away, shoulders to ears.', 'Squeeze your glutes and point your toes.', 'Hands about shoulder width, fingers spread.', 'Practise your safe way down first.'],
    core: ['Lower back gently into the floor.', 'Breathe out as you work.', 'Quality over speed.', 'Ribs down, glutes tight.'],
    jump: ['Land soft and quiet.', 'Stay tall and breathe.', 'Use your arms.', 'Small, quick bounces save energy.'],
    cardio: ['Find a pace you can hold, then build.', 'Drive with your legs.', 'Relax your grip and shoulders.', 'Breathe in a steady rhythm.'],
    carry: ['Walk tall, shoulders packed.', 'Short quick steps.', 'Brace as if someone might bump you.'],
    arms: ['Elbows stay put.', 'No swinging: lower slowly.', 'Squeeze at the top.', 'Full stretch at the bottom.'],
    machine: ['Move slowly and control the way back.', 'Squeeze at the end of each rep.', 'No swinging or jerking.', 'Use your full comfortable range.'],
    metcon: ['Have a plan for your sets before the clock starts.', 'Move well first, then move fast.', 'Smooth transitions save more time than sprinting.', 'Break early and rest briefly.', 'Keep your range of motion honest when tired.'],
    stretch: ['Breathe slowly and let your shoulders drop.', 'Ease in; a mild pull is enough.', 'No bouncing.', 'Relax your jaw and hands.'],
    pilates: ['Draw your belly in before you move.', 'Move with your breath.', 'Smooth and precise beats big.', 'Keep your neck long and relaxed.', 'Control the way back as much as the way out.'],
    general: ['Mechanics first, then consistency, then intensity.', 'Warm up with a lighter set.', 'Make the last rep look like the first.', 'Show up, do it well, write it down.'],
  },
  nothing: ['Nothing in your notes needs fixing. Keep doing what works.', 'Your notes look good. Same quality again today.'],
};
