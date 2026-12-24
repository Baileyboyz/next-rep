/* Next Rep — movement library: common CrossFit and weightlifting movements and workouts to pick from.
 * Data only. Everything here is a starting suggestion; once added, it is copied into the user's own data
 * and is fully editable. The items built into the app are listed by app.js and merged in there.
 *   also: other names for exactly the same thing (used for search and to avoid duplicates)
 * Movement names: https://www.crossfit.com/crossfit-movements
 * Workouts: https://www.crossfit.com/benchmark/<name>, for example https://www.crossfit.com/benchmark/helen
 */
(function () {
  'use strict';

  // [key, name, group, also, description, movements for the best-reps log, [[stage group, stage, criterion]], how-to]
  const SKILLS = [
    ['ringrow', 'Ring row', 'Pulling', ['Inverted row'], 'Horizontal pulling strength, adjustable to any level.', ['Ring row'],
      [['Foundation', 'Upright ring row', '10 reps, body at about 45 degrees'], ['Strength', 'Low ring row', '10 reps, body close to the floor at the bottom'], ['Strength', 'Feet-elevated ring row', '8 reps with your feet on a box'], ['Volume', '20 unbroken', '20 unbroken low ring rows']],
      `Standard: body in one straight line, arms straight at the bottom, chest to the rings at the top.
Cues:
- Pull the shoulders back first, then the elbows close to your ribs.
- Squeeze the glutes and stomach.
- Walk your feet forward to make it harder.
Common faults:
- Hips sagging or snapping up.
- Shoulders shrugging toward the ears.`],
    ['lpullup', 'L pull-up', 'Pulling', ['L-sit pull-up'], 'Strict pull-ups with the legs held out in front.', ['L pull-up', 'Tuck pull-up'],
      [['Foundation', 'Hanging tuck hold', '20 s hang with your knees at hip height'], ['Foundation', 'Tuck pull-up', '5 strict reps with your knees up'], ['L pull-up', 'First L pull-up', '1 rep, legs straight and level'], ['L pull-up', 'Sets of 5', '5 unbroken L pull-ups']],
      `Standard: legs straight and at hip height for the whole rep, arms straight at the bottom, chin over the bar at the top.
Cues:
- Raise the legs before you pull and keep them still.
- Point the toes and squeeze the thighs.
- Lower slowly so you don't swing.
Common faults:
- Heels dropping below the hips as you pull.
- Leaning back to hide a short pull.`],
    ['skincat', 'Skin the cat', 'Pulling', [], 'Controlled shoulder rotation on the rings.', ['Skin the cat'],
      [['Foundation', 'Tuck rotation, feet assisted', '3 slow reps on low rings'], ['Foundation', 'German hang', '10 s hold with your toes on the floor'], ['Full movement', 'Tucked skin the cat', '3 reps, over and back'], ['Full movement', 'Skin the cat', '3 reps with the legs nearly straight']],
      `Standard: from a hang, rotate backward between your arms until you hang behind the rings, then return the same way.
Cues:
- Keep the arms straight and move slowly.
- Tuck tightly to make it easier.
- Go only as far as your shoulders are comfortable.
Common faults:
- Dropping into the bottom position.
- Bending the arms to get back.
Safety: start with rings low enough for your feet to reach the floor. Stop if you feel a pinch in the shoulder.`],
    ['bardip', 'Bar dip', 'Pressing', ['Parallel bar dip'], 'Full-depth pressing on parallel bars.', ['Bar dip', 'Weighted bar dip'],
      [['Foundation', 'Support hold', '30 s with locked arms'], ['Foundation', 'Banded dip', '8 reps at full depth'], ['Bar dip', 'First strict dip', '1 rep, shoulders below elbows'], ['Volume', 'Sets of 10', '10 unbroken strict dips'], ['Volume', 'Weighted dip', '3 reps with added weight']],
      `Standard: start with locked arms, lower until the shoulders are below the elbows, press back to lockout.
Cues:
- Lean the chest slightly forward, elbows back.
- Push the shoulders down away from the ears at the top.
- Keep the legs still.
Common faults:
- Half depth.
- Swinging the legs to finish.
Note: stop if the front of the shoulder hurts.`],
    ['hshold', 'Handstand hold', 'Pressing', ['Wall handstand'], 'Straight, strong time upside down.', ['Handstand hold (seconds)'],
      [['Wall', 'Box pike hold', '30 s with your feet on a box'], ['Wall', 'Back-to-wall hold', '30 s with locked arms'], ['Wall', 'Belly-to-wall hold', '45 s in a straight line'], ['Freestanding', 'Freestanding — 5 s', '5 s without the wall'], ['Freestanding', 'Freestanding — 20 s', '20 s without the wall']],
      `Standard: arms locked, shoulders pushed up by the ears, body in one line.
Cues:
- Hands shoulder width, fingers spread.
- Push the floor away the whole time.
- Ribs in, glutes tight, toes pointed.
Common faults:
- Arching the lower back.
- Bent arms.
Safety: practise turning out sideways before you leave the wall, and come down before you're exhausted.`],
    ['kte', 'Knees-to-elbows', 'Core', ['K2E'], 'Hanging core strength, a step toward toes-to-bar.', ['Knees-to-elbows', 'Hanging knee raise'],
      [['Foundation', 'Hanging knee raise', '10 reps, knees above the hips'], ['Strict', 'Strict knees-to-elbows', '3 strict reps'], ['Kipping', 'Kipping knees-to-elbows', '5 linked reps'], ['Volume', 'Sets of 15', '15 unbroken reps']],
      `Standard: from a hang with straight arms, bring both knees up to touch the elbows.
Cues:
- Push down on the bar with straight arms as the knees rise.
- Curl the hips up at the top.
- Come down with control so the next rep starts still.
Common faults:
- Stopping at chest height.
- Swinging without control.`],
    ['lsit', 'L-sit', 'Core', [], 'Compression strength with straight legs.', ['L-sit hold (seconds)'],
      [['Foundation', 'Support hold', '20 s, hips off the floor'], ['Foundation', 'Tuck hold', '20 s with both knees up'], ['Progression', 'One-leg L-sit', '10 s each side'], ['L-sit', 'L-sit — 10 s', '10 s with both legs straight'], ['L-sit', 'L-sit — 30 s', '30 s with both legs straight']],
      `Standard: arms locked, hips off the floor, legs straight with the heels at hip height.
Setup: use parallettes, two boxes, dumbbells or the floor.
Cues:
- Push the shoulders down hard.
- Squeeze the thighs and point the toes.
- Keep the chest up and breathe.
Common faults:
- Bent arms or shrugged shoulders.
- Heels dropping below the hips.`],
    ['situp', 'Sit-up', 'Core', ['AbMat sit-up'], 'The standard workout sit-up.', ['Sit-up'],
      [['Foundation', '10 controlled', '10 reps without pulling on your neck'], ['Volume', '25 unbroken', '25 unbroken reps'], ['Volume', '50 unbroken', '50 unbroken reps'], ['Volume', '100 total', '100 reps in 4 minutes or less']],
      `Standard: shoulder blades touch the floor at the bottom, chest up and shoulders over the hips at the top.
Setup: soles of the feet together and knees out, with a pad under the lower back if you have one.
Cues:
- Reach overhead on the way down, forward on the way up.
- Breathe out as you sit up.
Common faults:
- Stopping before upright.
- Jerking the neck forward.`],
    ['ghdsu', 'Glute-ham developer sit-up', 'Core', ['GHD sit-up'], 'Long-range sit-up on a glute-ham developer machine.', ['Glute-ham developer sit-up'],
      [['Foundation', 'To parallel', '10 reps, body level with the floor'], ['Full range', 'Full range — 5 reps', '5 reps, hands to the floor'], ['Volume', 'Full range — 15 reps', '15 unbroken reps'], ['Volume', 'Full range — 30 reps', '30 unbroken reps']],
      `Standard: hands touch the floor behind you at the bottom and the foot pads at the top.
Setup: hips just off the pad, feet locked in.
Cues:
- Straighten the legs hard to start the way up.
- Keep the stomach tight as you lower.
Common faults:
- Going to full depth too early.
- Overarching the lower back.
Safety: build up slowly over several weeks. High volume too soon can cause severe muscle damage.`],
    ['backext', 'Back extension', 'Core', ['GHD back extension'], 'Lower-back and hip strength on the GHD.', ['Back extension', 'Hip extension'],
      [['Foundation', 'Static hold', '30 s with the body level'], ['Foundation', 'Hip extension', '10 reps with a flat back'], ['Volume', 'Back extension — 15 reps', '15 controlled reps'], ['Volume', 'Back extension — 30 reps', '30 unbroken reps']],
      `Standard: lower with control, then rise until your body is level with the floor.
Two versions:
- Hip extension: the back stays flat and only the hips bend.
- Back extension: the back rounds down and unrolls on the way up.
Cues:
- Squeeze the glutes at the top.
- Keep the neck neutral.
Common faults:
- Swinging up past level.
- Moving fast without control.`],
    ['plank', 'Plank', 'Core', ['Front plank'], 'Holding a straight, braced body.', ['Plank hold (seconds)'],
      [['Hold', '30 seconds', '30 s with a flat back'], ['Hold', '60 seconds', '60 s with a flat back'], ['Hold', '2 minutes', '2 min with a flat back'], ['Loaded', 'Weighted plank', '45 s with a plate on your back']],
      `Standard: straight line from head to heels, on the forearms or hands.
Cues:
- Squeeze the glutes and pull the ribs in.
- Push the floor away.
- Breathe slowly.
Common faults:
- Hips sagging.
- Hips too high.`],
    ['hollow', 'Hollow hold', 'Core', ['Hollow body hold', 'Hollow body'], 'The body position behind every kip and handstand.', ['Hollow hold (seconds)', 'Hollow rock'],
      [['Foundation', 'Tuck hollow', '30 s with your knees bent'], ['Foundation', 'One leg straight', '20 s each side'], ['Hollow', 'Hollow hold — 30 s', '30 s, arms and legs straight'], ['Hollow', 'Hollow rocks', '20 unbroken rocks']],
      `Standard: lower back pressed into the floor, shoulders and legs lifted, arms by the ears.
Cues:
- Press the lower back down first, then lift.
- Raise the legs if the back starts to arch.
Common faults:
- A gap under the lower back.
- Chin poking forward.`],
    ['airsquat', 'Air squat', 'Legs', ['Bodyweight squat'], 'The base for every other squat.', ['Air squat'],
      [['Foundation', 'Squat to a box', '10 reps to a low target'], ['Air squat', '20 unbroken', '20 reps at full depth'], ['Volume', '50 unbroken', '50 unbroken reps'], ['Volume', '100 unbroken', '100 unbroken reps']],
      `Standard: hip crease below the top of the knee at the bottom, hips and knees fully straight at the top.
Setup: feet about shoulder width, toes slightly out.
Cues:
- Send the hips back and down, knees in line with the toes.
- Keep the heels down and the chest up.
Common faults:
- Stopping above full depth.
- Knees caving in or heels lifting.`],
    ['lunge', 'Walking lunge', 'Legs', [], 'Single-leg strength and balance on the move.', ['Walking lunge (steps)'],
      [['Foundation', 'Reverse lunge', '10 each leg, on the spot'], ['Walking', '20 steps', '20 unbroken steps'], ['Walking', '50 steps', '50 unbroken steps'], ['Loaded', 'Loaded walking lunge', '20 steps holding dumbbells']],
      `Standard: the back knee touches the floor gently, then stand to full hip and knee extension.
Cues:
- Take a long enough step to keep the front heel down.
- Keep the chest up.
- Feet stay hip width, not on one line.
Common faults:
- Knee caving in.
- Slamming the back knee.`],
    ['stepup', 'Box step-up', 'Legs', [], 'Leg strength with low impact.', ['Box step-up'],
      [['Foundation', 'Low box', '10 each leg on a low box'], ['Step-up', 'Workout height', '20 alternating at 50 cm (20 in)'], ['Volume', '50 alternating', '50 unbroken reps'], ['Loaded', 'Weighted step-up', '20 alternating with dumbbells']],
      `Standard: whole foot on the box, stand to full hip and knee extension on top.
Cues:
- Push through the foot on the box, not the one on the floor.
- Step down with control.
Common faults:
- Jumping off the lower foot.
- Knee caving in.`],
    ['boxjump', 'Box jump', 'Jumping and conditioning', [], 'Power, landing control and rhythm.', ['Box jump', 'Box jump-over'],
      [['Foundation', 'Low box jump', '10 reps with soft landings'], ['Box jump', 'Workout height', '10 reps at 50 or 60 cm (20 or 24 in)'], ['Volume', '20 unbroken', '20 reps, stepping down'], ['Power', 'High box jump', '3 single jumps on a higher box']],
      `Standard: two-foot take-off, both feet land fully on the box, hips and knees straight on top.
Cues:
- Swing the arms and jump up, not just forward.
- Land softly in a partial squat.
- Step down to save your calves and Achilles tendons.
Common faults:
- Landing with only the toes on the box.
- Not standing up on top.
Safety: use a soft box when you try a new height.`],
    ['burpee', 'Burpee', 'Jumping and conditioning', [], 'Full-body conditioning anywhere.', ['Burpee'],
      [['Foundation', 'Step-back burpee', '10 reps, stepping instead of jumping'], ['Burpee', '10 unbroken', '10 reps, chest to the floor'], ['Volume', '25 unbroken', '25 reps at a steady pace'], ['Volume', '50 for time', '50 reps in 5 minutes or less']],
      `Standard: chest and thighs touch the floor, then stand, jump and clap overhead.
Cues:
- Pick a pace you can hold from the first rep.
- Land with the feet wide and close to your hands.
- Breathe on every rep.
Common faults:
- Starting too fast.
- Landing on the toes with the hips low.`],
    ['bbjo', 'Burpee box jump-over', 'Jumping and conditioning', ['BBJO'], 'Burpee, then up and over the box.', ['Burpee box jump-over'],
      [['Foundation', 'Burpee to step-over', '8 reps, stepping over the box'], ['Full movement', '5 reps', '5 reps with a jump onto the box'], ['Volume', '10 unbroken', '10 unbroken reps'], ['Volume', '20 unbroken', '20 unbroken reps']],
      `Standard: chest to the floor beside the box, then jump onto or over it with two feet and land on the other side.
Cues:
- Step up from the burpee to keep your heart rate down.
- Stay low as you cross the box.
- Turn as you land, ready for the next rep.
Common faults:
- Doing the burpee too close to the box.
- Catching a toe when tired. Step over instead.`],
    ['wallball', 'Wall-ball shot', 'Jumping and conditioning', ['Wall ball', 'Wall ball shot'], 'Front squat and throw to a target.', ['Wall-ball shot'],
      [['Foundation', 'Light ball — 10 reps', '10 reps at full squat depth'], ['Wall ball', '15 unbroken', '15 reps with your workout ball'], ['Volume', '30 unbroken', '30 unbroken reps'], ['Volume', '50 unbroken', '50 unbroken reps']],
      `Standard: squat with the hip crease below the knee, then stand and throw the ball to hit the target.
Setup: stand about an arm's length from the wall, ball under the chin, elbows in.
Cues:
- Let the legs throw the ball.
- Catch high and go straight into the next squat.
- Breathe out as you throw.
Common faults:
- Short squats when tired.
- Dropping the elbows and losing the chest.`],
    ['su', 'Single-unders', 'Jumping and conditioning', ['Single skips'], 'Jump rope rhythm before double-unders.', ['Single-unders'],
      [['Foundation', '20 unbroken', '20 relaxed jumps'], ['Volume', '50 unbroken', '50 relaxed jumps'], ['Volume', '100 unbroken', '100 relaxed jumps'], ['Volume', '200 unbroken', '200 relaxed jumps']],
      `Cues:
- Small jumps, just high enough to clear the rope.
- Turn the rope with the wrists, elbows by your sides.
- Stand tall and look ahead.
Common faults:
- Jumping too high.
- Hands drifting wide, which shortens the rope.
Rope length: standing on the middle, the handles reach about your armpits.`],
    ['tu', 'Triple-unders', 'Jumping and conditioning', [], 'Three rope turns per jump.', ['Triple-unders'],
      [['Foundation', 'High double-unders', '20 unbroken with a higher jump'], ['Triple-under', 'First triple-under', '1 rep'], ['Triple-under', 'Single, single, triple', '5 rounds of the pattern'], ['Volume', '5 unbroken', '5 linked reps']],
      `Standard: the rope passes under your feet three times in one jump.
Cues:
- Jump higher than for a double-under, with straight legs.
- Snap the wrists fast and early.
- Land softly and stay on the balls of your feet.
Common faults:
- Tucking the knees to buy time.
- Big arm circles.
Build it with: 50 unbroken double-unders first.`],
  ];

  // [key, name, group, also, short note, log weight per hand]
  const LIFTS = [
    ['zercher', 'Zercher squat', 'Squats', [], 'Bar held in the crook of the elbows'],
    ['boxsquat', 'Box squat', 'Squats', [], 'Back squat to a box'],
    ['goblet', 'Goblet squat', 'Squats', [], 'One dumbbell or kettlebell at the chest'],
    ['dbfsquat', 'Dumbbell front squat', 'Squats', ['DB front squat'], 'Two dumbbells on the shoulders', true],
    ['bulgarian', 'Bulgarian split squat', 'Squats', ['Rear-foot-elevated split squat'], 'Back foot on a bench, two dumbbells', true],
    ['frlunge', 'Front-rack lunge', 'Squats', ['Barbell front-rack lunge'], 'Barbell on the front of the shoulders'],
    ['dblunge', 'Dumbbell walking lunge', 'Squats', ['DB walking lunge'], 'One dumbbell in each hand', true],
    ['sumodl', 'Sumo deadlift', 'Deadlifts and hinges', [], 'Wide stance, hands inside the knees'],
    ['rdl', 'Romanian deadlift', 'Deadlifts and hinges', ['RDL'], 'Hips back, slight knee bend, from the top'],
    ['trapdl', 'Trap bar deadlift', 'Deadlifts and hinges', ['Hex bar deadlift'], 'Standing inside a hex bar'],
    ['sdhp', 'Sumo deadlift high pull', 'Deadlifts and hinges', ['SDHP'], 'Wide stance, bar pulled to the collarbone'],
    ['goodmorning', 'Good morning', 'Deadlifts and hinges', [], 'Bar on the back, hinge at the hips'],
    ['hipthrust', 'Hip thrust', 'Deadlifts and hinges', ['Barbell hip thrust'], 'Upper back on a bench, bar over the hips'],
    ['pushjerk', 'Push jerk', 'Presses', [], 'Dip, drive and catch with bent knees'],
    ['splitjerk', 'Split jerk', 'Presses', [], 'Dip, drive and catch in a split stance'],
    ['incline', 'Incline bench press', 'Presses', [], 'Barbell on an inclined bench'],
    ['cgbench', 'Close-grip bench press', 'Presses', [], 'Hands about shoulder width'],
    ['dbpushpress', 'Dumbbell push press', 'Presses', ['DB push press'], 'Leg drive, two dumbbells', true],
    ['bbrow', 'Bent-over row', 'Rows', ['Barbell row', 'Barbell bent-over row'], 'Barbell to the lower ribs'],
    ['dbrow', 'Dumbbell row', 'Rows', ['DB row', 'One-arm dumbbell row'], 'One arm at a time', true],
    ['thruster', 'Thruster', 'Olympic lifts and complexes', ['Barbell thruster'], 'Front squat straight into a press'],
    ['cluster', 'Cluster', 'Olympic lifts and complexes', ['Squat clean thruster'], 'Squat clean straight into a thruster'],
    ['hclean', 'Hang squat clean', 'Olympic lifts and complexes', ['Hang clean'], 'From above the knee to a full front squat'],
    ['hpsnatch', 'Hang power snatch', 'Olympic lifts and complexes', [], 'From the hang, caught above parallel'],
    ['hsnatch', 'Hang squat snatch', 'Olympic lifts and complexes', ['Hang snatch'], 'From the hang to a full overhead squat'],
    ['snbalance', 'Snatch balance', 'Olympic lifts and complexes', [], 'Drop under a bar from the back'],
    ['musclesn', 'Muscle snatch', 'Olympic lifts and complexes', [], 'Overhead without re-bending the knees'],
    ['dbsnatch', 'Dumbbell snatch', 'Dumbbell and kettlebell', ['DB snatch', 'Dumbbell power snatch'], 'One dumbbell, floor to overhead'],
    ['dbthruster', 'Dumbbell thruster', 'Dumbbell and kettlebell', ['DB thruster'], 'Two dumbbells, squat and press', true],
    ['dbclean', 'Dumbbell power clean', 'Dumbbell and kettlebell', ['DB power clean', 'Dumbbell clean'], 'Two dumbbells to the shoulders', true],
    ['kbswing', 'Kettlebell swing', 'Dumbbell and kettlebell', ['KB swing'], 'Hip drive, one kettlebell'],
    ['tgu', 'Turkish get-up', 'Dumbbell and kettlebell', ['TGU'], 'Floor to standing with one weight overhead'],
  ];

  // Gym machines: [key, name, group, short note]
  const MACHINES = [
    ['mlegpress', 'Leg press', 'Leg machines', 'Sled or plate-loaded leg press'],
    ['mhack', 'Hack squat machine', 'Leg machines', 'Angled sled, pads on the shoulders'],
    ['mlegext', 'Leg extension', 'Leg machines', 'Seated, straightening the knees'],
    ['mlegcurl', 'Seated leg curl', 'Leg machines', 'Seated, bending the knees'],
    ['mlyingcurl', 'Lying leg curl', 'Leg machines', 'Face down, bending the knees'],
    ['mcalf', 'Calf raise machine', 'Leg machines', 'Standing or seated'],
    ['mabduct', 'Hip abductor machine', 'Leg machines', 'Pushing the knees apart'],
    ['madduct', 'Hip adductor machine', 'Leg machines', 'Squeezing the knees together'],
    ['mkickback', 'Glute kickback machine', 'Leg machines', 'One leg at a time'],
    ['mchest', 'Chest press machine', 'Chest machines', 'Seated press'],
    ['mincline', 'Incline chest press machine', 'Chest machines', 'Seated press, angled up'],
    ['mpecdeck', 'Pec deck', 'Chest machines', 'Chest fly machine'],
    ['mcrossover', 'Cable crossover', 'Chest machines', 'Two cables; log one side'],
    ['mpulldown', 'Lat pulldown', 'Back machines', 'Cable, bar to the upper chest'],
    ['mrow', 'Seated cable row', 'Back machines', 'Cable row, feet braced'],
    ['mmachinerow', 'Chest-supported row machine', 'Back machines', 'Row with a chest pad'],
    ['mrevdeck', 'Reverse pec deck', 'Back machines', 'Rear-shoulder fly'],
    ['mbackext', 'Back extension machine', 'Back machines', 'Seated, pushing back against a pad'],
    ['mshoulder', 'Shoulder press machine', 'Shoulder machines', 'Seated overhead press'],
    ['mlateral', 'Lateral raise machine', 'Shoulder machines', 'Raising the arms to the sides'],
    ['mcurl', 'Biceps curl machine', 'Arm machines', 'Seated curl'],
    ['mpreacher', 'Preacher curl machine', 'Arm machines', 'Curl over a slanted pad'],
    ['mcablecurl', 'Cable curl', 'Arm machines', 'Standing at a low pulley'],
    ['mpushdown', 'Triceps pushdown', 'Arm machines', 'Cable, pressing down'],
    ['mabcrunch', 'Ab crunch machine', 'Core machines', 'Seated crunch'],
    ['mcablecrunch', 'Cable crunch', 'Core machines', 'Kneeling, rope on a high pulley'],
    ['msmithsq', 'Smith machine squat', 'Smith machine', 'Guided bar'],
    ['msmithbench', 'Smith machine bench press', 'Smith machine', 'Guided bar'],
  ];

  // [key, name, group, also, type, workout, [Rx loads], unit of those loads, what the load is for, reps per round]
  const WODS = [
    ['amanda', 'Amanda', 'Girls', [], 'time', '9-7-5 reps for time of:\nMuscle-ups\nSnatches', [135, 95], 'lb', 'Snatches'],
    ['angie', 'Angie', 'Girls', [], 'time', 'For time:\n100 pull-ups\n100 push-ups\n100 sit-ups\n100 air squats'],
    ['annie', 'Annie', 'Girls', [], 'time', '50-40-30-20-10 reps for time of:\nDouble-unders\nSit-ups'],
    ['barbara', 'Barbara', 'Girls', [], 'time', '5 rounds for time of:\n20 pull-ups\n30 push-ups\n40 sit-ups\n50 air squats\nRest 3 minutes between rounds.'],
    ['chelsea', 'Chelsea', 'Girls', [], 'rounds', 'Every minute on the minute for 30 minutes:\n5 pull-ups\n10 push-ups\n15 air squats\nIf you fall behind the clock, keep going for 30 minutes and count your rounds.', null, '', '', 30],
    ['diane', 'Diane', 'Girls', [], 'time', '21-15-9 reps for time of:\nDeadlifts\nHandstand push-ups', [225, 155], 'lb', 'Deadlifts'],
    ['elizabeth', 'Elizabeth', 'Girls', [], 'time', '21-15-9 reps for time of:\nCleans\nRing dips', [135, 95], 'lb', 'Cleans'],
    ['eva', 'Eva', 'Girls', [], 'time', '5 rounds for time of:\n800-meter run\n30 kettlebell swings\n30 pull-ups', [33, 25], 'kg', 'Kettlebell'],
    ['grace', 'Grace', 'Girls', [], 'time', 'For time:\n30 clean and jerks', [135, 95], 'lb', 'Clean and jerks'],
    ['helen', 'Helen', 'Girls', [], 'time', '3 rounds for time of:\n400-meter run\n21 kettlebell swings\n12 pull-ups', [53, 35], 'lb', 'Kettlebell'],
    ['isabel', 'Isabel', 'Girls', [], 'time', 'For time:\n30 snatches', [135, 95], 'lb', 'Snatches'],
    ['jackie', 'Jackie', 'Girls', [], 'time', 'For time:\n1,000-meter row\n50 thrusters\n30 pull-ups', [45, 35], 'lb', 'Thrusters'],
    ['karen', 'Karen', 'Girls', [], 'time', 'For time:\n150 wall-ball shots\nTarget: 10 ft (men) / 9 ft (women)', [20, 14], 'lb', 'Ball'],
    ['kelly', 'Kelly', 'Girls', [], 'time', '5 rounds for time of:\n400-meter run\n30 box jumps, 24 in (men) / 20 in (women)\n30 wall-ball shots', [20, 14], 'lb', 'Ball'],
    ['linda', 'Linda', 'Girls', ['Three Bars of Death'], 'time', '10-9-8-7-6-5-4-3-2-1 reps for time of:\nDeadlifts, 1.5 × bodyweight\nBench presses, bodyweight\nSquat cleans, 0.75 × bodyweight'],
    ['mary', 'Mary', 'Girls', [], 'rounds', 'As many rounds and reps as possible in 20 minutes of:\n5 handstand push-ups\n10 pistols\n15 pull-ups', null, '', '', 30],
    ['nancy', 'Nancy', 'Girls', [], 'time', '5 rounds for time of:\n400-meter run\n15 overhead squats', [95, 65], 'lb', 'Overhead squats'],
    ['nastygirls', 'Nasty Girls', 'Girls', [], 'time', '3 rounds for time of:\n50 air squats\n7 muscle-ups\n10 hang power cleans', [135, 95], 'lb', 'Hang power cleans'],
    ['badger', 'Badger', 'Heroes', [], 'time', '3 rounds for time of:\n30 squat cleans\n30 pull-ups\n800-meter run', [95, 65], 'lb', 'Squat cleans'],
    ['dt', 'DT', 'Heroes', [], 'time', '5 rounds for time of:\n12 deadlifts\n9 hang power cleans\n6 push jerks', [155, 105], 'lb', 'Barbell'],
    ['jt', 'JT', 'Heroes', [], 'time', '21-15-9 reps for time of:\nHandstand push-ups\nRing dips\nPush-ups'],
    ['michael', 'Michael', 'Heroes', [], 'time', '3 rounds for time of:\n800-meter run\n50 back extensions\n50 sit-ups'],
    ['nate', 'Nate', 'Heroes', [], 'rounds', 'As many rounds and reps as possible in 20 minutes of:\n2 muscle-ups\n4 handstand push-ups\n8 kettlebell swings', [70, 53], 'lb', 'Kettlebell', 14],
    ['randy', 'Randy', 'Heroes', [], 'time', 'For time:\n75 power snatches', [75, 55], 'lb', 'Power snatches'],
    ['cftotal', 'CrossFit Total', 'Other benchmarks', ['Total'], 'load', 'Find your 1-rep max, 3 attempts per lift, in this order:\nBack squat\nStrict overhead press\nDeadlift\nScore: the three best lifts added together.'],
    ['fgb', 'Fight Gone Bad', 'Other benchmarks', ['FGB'], 'reps', '3 rounds for total reps, 1 minute at each station:\nWall-ball shots\nSumo deadlift high pulls\nBox jumps, 20 in\nPush presses\nRow for calories\nRest 1 minute between rounds.\nBall: 9 / 6.5 kg (20 / 14 lbs).', [75, 55], 'lb', 'High pulls and presses'],
    ['filthy50', 'Filthy 50', 'Other benchmarks', ['Filthy Fifty'], 'time', 'For time, 50 reps of each:\nBox jumps, 24 in (men) / 20 in (women)\nJumping pull-ups\nKettlebell swings\nWalking-lunge steps\nKnees-to-elbows\nPush presses\nBack extensions\nWall-ball shots\nBurpees\nDouble-unders\nKettlebell: 16 / 12 kg (35 / 26 lbs). Ball: 9 / 6.5 kg (20 / 14 lbs).', [45, 35], 'lb', 'Push presses'],
    ['run400', '400 m run', 'Running and rowing', ['400m run', '400-meter run'], 'time', 'For time:\n400-meter run'],
    ['run1mi', '1-mile run', 'Running and rowing', ['Mile run', '1 mi run'], 'time', 'For time:\n1-mile run (1.6 km)'],
    ['run5k', '5K run', 'Running and rowing', ['5 km run'], 'time', 'For time:\n5-kilometer run'],
    ['row500', '500 m row', 'Running and rowing', ['500m row', '500-meter row'], 'time', 'For time:\n500-meter row'],
    ['row2k', '2K row', 'Running and rowing', ['2 km row', '2000 m row'], 'time', 'For time:\n2,000-meter row'],
  ];

  window.NEXTREP_LIBRARY = { SKILLS, LIFTS, MACHINES, WODS };
})();
