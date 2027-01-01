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
    ['boxjump', 'Box jump', 'Jumping and conditioning', [], 'Power, landing control and rhythm.', ['Box jump'],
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
    ['boxjumpover', 'Box jump-over', 'Jumping and conditioning', ['BJO', 'Box step-over', 'Lateral box jump-over'], 'Up onto the box, step down the other side, then go back the other way. Starts with step-overs.', ['Box jump-over', 'Box step-over', 'Lateral box jump-over'],
      [['Step-over', 'Low box step-over', '10 reps, stepping up and stepping down'], ['Step-over', 'Box step-over', '20 reps at 50 cm (20 in)'], ['Jump-over', 'Low box jump-over', '6 reps, jumping up and stepping down'], ['Jump-over', 'Box jump-over', '10 reps at 50 or 60 cm (20 or 24 in)'], ['Volume', '20 unbroken', '20 reps without a pause'], ['Volume', '50 for time', '50 reps at a steady pace']],
      `Standard: start with both feet on the floor on one side. Jump up so both feet touch the top, then step down on the other side. One rep counts when both feet are on the floor. You can face the box or stand sideways to it, and you don't need to stand tall on top.
Cues:
- Jump off two feet and land softly with both feet fully on the box.
- Stay low on top and turn as you step down, ready for the next rep.
- Change the foot that steps down first, so both legs share the work.
Common faults:
- Jumping down when tired. Step down to save your calves and Achilles tendons.
- Landing with only the toes on the box.
Step-over: the same movement, but step up instead of jumping. Put your whole foot on the box and change the leading leg.
Make it easier: use a lower box or go back to step-overs.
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
    ['xdu', 'Crossover double-unders', 'Jumping and conditioning', ['Double-under crossovers', 'Crossovers'], 'Double-unders with the arms crossed in front of the body.', ['Crossover double-unders', 'Crossover single-unders'],
      [['Foundation', 'Crossover single-unders', '10 unbroken'], ['Foundation', 'Alternating crossover singles', '20 unbroken, one crossed then one open'], ['Crossover', 'First crossover double-under', '1 rep'], ['Volume', '10 unbroken', '10 linked crossover double-unders']],
      `Standard: the rope passes under your feet twice in one jump, with your arms crossed.\nSetup:\n- Be comfortable with unbroken double-unders first.\nCues:\n- Cross low, at the hips, with the elbows close to the body.\n- Reach each hand well past the opposite side so the loop stays wide.\n- Keep turning from the wrists and jump tall.\nCommon faults:\n- Crossing too high, which shortens the rope.\n- Hands stopping short, so the loop is too narrow to jump through.\n- Kicking the feet forward.`],
    ['pegboard', 'Pegboard climb', 'Pulling', ['Pegboard ascent'], 'Climbing a board with two pegs, using the arms only.', ['Pegboard climb', 'Pegboard holds'],
      [['Foundation', 'Strict pull-ups', '10 unbroken strict reps'], ['Foundation', 'Peg lock-off hold', '10 s on each arm, feet close to the floor'], ['Climbing', 'Three moves up and down', '3 peg moves each way, under control'], ['Climbing', 'First full ascent', '1 climb to the top and back down']],
      `Standard: start from the floor, move the pegs up the holes to the top of the board, then come down under control.\nCues:\n- Hold one arm bent and close to the body while the other moves the peg.\n- Make short moves at first.\n- Set each peg fully in the hole before putting weight on it.\nCommon faults:\n- Hanging on a straight arm while reaching.\n- Using all your strength going up and having none left for the way down.\nSafety: put a mat underneath, keep your early climbs low and save some strength to climb down.`],
    ['deficithspu', 'Deficit handstand push-up', 'Pressing', ['Deficit HSPU'], 'Handstand push-ups with the hands raised, for extra depth.', ['Deficit handstand push-up', 'Handstand push-up'],
      [['Foundation', 'Strict handstand push-ups', '5 unbroken strict reps'], ['Deficit', 'Small deficit', '3 reps with the hands about 5 cm (2 in) up'], ['Deficit', 'Medium deficit', '3 reps with the hands about 10 cm (4 in) up'], ['Volume', 'Sets of 5', '5 unbroken deficit reps']],
      `Standard: hands on two stable stacks of plates or parallettes, head lowered below hand level, then press to locked arms.\nCues:\n- Keep hands about shoulder width and elbows angled back.\n- Lower under control to a padded target.\n- Squeeze the stomach and glutes and press straight up.\nCommon faults:\n- Arching the lower back.\n- Elbows flaring out.\n- Dropping onto the head.\nSafety: check the stacks cannot slide, and add height a little at a time.`],
    ['pirouette', 'Handstand pirouette', 'Pressing', ['Pirouette', 'Handstand turn'], 'Turning around while walking on your hands.', ['Handstand pirouette', 'Handstand walk (steps)'],
      [['Foundation', 'Walk 5 m', '5 m (about 16 ft) unbroken'], ['Foundation', 'Wall-facing weight shifts', '10 shifts from hand to hand'], ['Turning', 'Quarter turn', '90 degrees without coming down'], ['Turning', 'Half turn', '180 degrees without coming down'], ['Turning', 'Full pirouette', '360 degrees without coming down']],
      `Standard: stay in the handstand and turn by taking small steps with your hands.\nCues:\n- Shift your weight fully onto one hand before moving the other.\n- Take small steps and keep the arms locked.\n- Keep the legs together and the body tight.\n- Look at the floor between your hands.\nCommon faults:\n- Big steps that pull you off balance.\n- Twisting at the hips ahead of the hands.\nSafety: practise in a clear space and learn to bail by stepping down to the side.`],

    /* ---- Common bodyweight exercises (Step 3a) ---- */
    // Pulling
    ['chinup', 'Chin-up', 'Pulling', ['Underhand pull-up'], 'Pull-up with the palms facing you, with more help from the biceps.', ['Chin-up', 'Weighted chin-up'],
      [['Foundation', 'Slow lowering', '3 reps, 5 s down from the top'], ['Chin-up', 'First strict chin-up', '1 rep from straight arms'], ['Chin-up', 'Sets of 5', '5 unbroken strict reps'], ['Volume', 'Sets of 10', '10 unbroken strict reps']],
      `Standard: palms facing you, arms straight at the bottom, chin over the bar at the top.\nCues:\n- Hands about shoulder width.\n- Pull the shoulders down first, then drive the elbows to your ribs.\n- Lower all the way with control.\nCommon faults:\n- Stopping short of straight arms.\n- Craning the neck to reach the bar.`],
    ['deadhang', 'Dead hang', 'Pulling', ['Bar hang'], 'Grip strength and time under the bar.', ['Dead hang (seconds)'],
      [['Hold', '20 seconds', '20 s without letting go'], ['Hold', '45 seconds', '45 s without letting go'], ['Hold', '60 seconds', '60 s without letting go'], ['Hold', '90 seconds', '90 s without letting go']],
      `Standard: hang from the bar with straight arms and your feet off the floor.\nCues:\n- Wrap the thumbs around the bar.\n- Keep the ribs down and legs still.\n- Breathe steadily.\nCommon faults:\n- Gripping only with the fingertips.\n- Swinging.\nMake it easier: keep your toes lightly on a box.`],
    ['scappullup', 'Scapular pull-up', 'Pulling', ['Scap pull-up'], 'Small shoulder-blade movement that starts every pull-up.', ['Scapular pull-up'],
      [['Foundation', '5 controlled', '5 reps with straight arms'], ['Foundation', '10 controlled', '10 reps with straight arms'], ['Strength', 'With a pause', '8 reps, 3 s hold at the top']],
      `Standard: from a hang, pull the shoulder blades down so the body rises a little. The arms stay straight.\nCues:\n- Think about pushing the bar down.\n- Pause, then relax slowly back into the hang.\nCommon faults:\n- Bending the elbows.\n- Swinging to get higher.`],
    // Pressing
    ['handrelease', 'Hand-release push-up', 'Pressing', [], 'Push-up with the hands lifted at the bottom, so every rep is full depth.', ['Hand-release push-up'],
      [['Foundation', 'First 5', '5 reps with a straight body'], ['Strength', 'Sets of 10', '10 unbroken reps'], ['Volume', 'Sets of 20', '20 unbroken reps'], ['Volume', '50 total', '50 reps in as few sets as you can']],
      `Standard: chest on the floor, both hands lift briefly, then press to locked arms with a straight body.\nCues:\n- Tighten the stomach and glutes before you press.\n- Put the hands back beside the chest, not out by the ears.\nCommon faults:\n- The hips coming up after the chest.\n- Dropping to the floor.`],
    ['diamondpu', 'Diamond push-up', 'Pressing', ['Close-grip push-up', 'Triangle push-up'], 'Narrow push-up that works the triceps harder.', ['Diamond push-up'],
      [['Foundation', 'From the knees', '10 reps from the knees'], ['Strength', 'First 5', '5 full reps'], ['Strength', 'Sets of 10', '10 unbroken reps'], ['Volume', 'Sets of 20', '20 unbroken reps']],
      `Standard: hands close together under the chest, chest to the hands, press to locked arms.\nCues:\n- Keep the elbows close to your ribs.\n- Hold one straight line from head to heels.\nCommon faults:\n- Elbows flaring wide.\n- Sagging hips.\nNote: if your wrists hurt, move the hands a little farther apart.`],
    ['declinepu', 'Decline push-up', 'Pressing', ['Feet-elevated push-up'], 'Push-up with the feet on a box or bench, for more shoulder and upper chest.', ['Decline push-up'],
      [['Foundation', 'Low step', '8 reps with your feet on a low step'], ['Strength', 'Knee-height box', '8 reps with your feet at knee height'], ['Volume', 'Sets of 15', '15 unbroken reps at knee height']],
      `Standard: feet raised, body straight, chest close to the floor, press to locked arms.\nCues:\n- Squeeze the glutes so the back doesn't sag.\n- Look slightly ahead of your hands.\nCommon faults:\n- Bending at the hips.\n- Touching the head down before the chest.`],
    ['pikepu', 'Pike push-up', 'Pressing', [], 'Shoulder press from an upside-down V, a step toward handstand push-ups.', ['Pike push-up', 'Box pike push-up'],
      [['Foundation', 'First 5', '5 controlled reps'], ['Strength', 'Sets of 10', '10 unbroken reps'], ['Box', 'Feet on a box', '5 reps, hips over the shoulders'], ['Box', 'Feet on a box — sets of 10', '10 unbroken reps']],
      `Standard: hips high, legs fairly straight, lower the top of the head toward the floor, press to locked arms.\nCues:\n- Lower the head slightly in front of the hands, so head and hands make a triangle.\n- Keep the elbows pointing back.\n- Push the floor away at the top.\nCommon faults:\n- Turning it into a normal push-up.\n- Elbows flaring out.`],
    ['ringpu', 'Ring push-up', 'Pressing', [], 'Push-up on low rings, for control and shoulder stability.', ['Ring push-up'],
      [['Foundation', 'Ring plank', '30 s with locked arms'], ['Strength', 'First 5', '5 full reps'], ['Strength', 'Sets of 10', '10 unbroken reps'], ['Volume', 'Sets of 20', '20 unbroken reps']],
      `Standard: body straight, lower until the hands are beside the chest, press to locked arms.\nCues:\n- Keep the rings close to the body.\n- Turn the palms slightly forward at the top.\nCommon faults:\n- Rings drifting wide.\n- Sagging hips.\nMake it easier: raise the rings.`],
    ['boxdip', 'Bench dip', 'Pressing', ['Box dip', 'Triceps dip'], 'Triceps work with the hands on a bench or box.', ['Bench dip'],
      [['Foundation', 'Knees bent', '10 reps with your feet close'], ['Strength', 'Legs straight', '10 reps on your heels'], ['Volume', 'Sets of 20', '20 unbroken reps, legs straight']],
      `Standard: hands on the edge beside your hips, bend the elbows to about 90 degrees, press to locked arms.\nCues:\n- Keep your back close to the bench.\n- Point the elbows straight back.\nCommon faults:\n- Going so deep that the shoulders roll forward.\n- Pushing with the legs.\nSafety: stop if the front of your shoulder hurts, and use a bench that can't slide.`],
    ['shouldertap', 'Plank shoulder tap', 'Pressing', ['Shoulder tap'], 'Plank with one hand at a time touching the opposite shoulder.', ['Plank shoulder tap'],
      [['Foundation', '10 slow taps', '10 taps with still hips'], ['Volume', '20 taps', '20 taps with still hips'], ['Volume', '40 taps', '40 taps with still hips']],
      `Standard: high plank, touch one hand to the opposite shoulder, put it down and switch.\nCues:\n- Set the feet a little wider than the hips.\n- Shift the weight before you lift the hand.\nCommon faults:\n- Rocking the hips from side to side.\n- Rushing.`],
    // Core
    ['sideplank', 'Side plank', 'Core', [], 'Holding a straight line on one arm for the side of the trunk.', ['Side plank (seconds)'],
      [['Foundation', 'From the knees', '30 s each side'], ['Hold', '30 seconds', '30 s each side'], ['Hold', '60 seconds', '60 s each side'], ['Progression', 'Top leg raised', '20 s each side']],
      `Standard: elbow under the shoulder, hips up, body straight from head to feet.\nCues:\n- Push the floor away.\n- Squeeze the glutes and stack the hips.\nCommon faults:\n- Hips dropping.\n- Rolling forward.`],
    ['vup', 'V-up', 'Core', [], 'Hands and feet meet over the hips.', ['V-up', 'Tuck-up'],
      [['Foundation', 'Tuck-up', '10 reps with bent knees'], ['V-up', 'First 5', '5 reps with straight legs'], ['Volume', 'Sets of 15', '15 unbroken reps'], ['Volume', 'Sets of 30', '30 unbroken reps']],
      `Standard: start flat with the arms overhead, lift arms and straight legs together, touch the feet, return with control.\nCues:\n- Press the lower back into the floor before you lift.\n- Lift the chest and legs at the same speed.\nCommon faults:\n- Bending the knees.\n- Crashing back down.`],
    ['legraise', 'Lying leg raise', 'Core', ['Leg raise'], 'Lower-stomach strength with the back flat on the floor.', ['Lying leg raise'],
      [['Foundation', 'Bent knees', '10 slow reps'], ['Strength', 'Straight legs', '10 reps with a flat back'], ['Volume', 'Sets of 20', '20 unbroken reps']],
      `Standard: on your back, raise the legs until they point up, then lower them without touching the floor.\nCues:\n- Keep the lower back pressed down.\n- Lower only as far as you can keep it there.\nCommon faults:\n- The back arching.\n- Letting the legs drop.`],
    ['flutter', 'Flutter kick', 'Core', [], 'Small, quick leg kicks with a tight trunk.', ['Flutter kick (seconds)'],
      [['Hold', '20 seconds', '20 s with a flat back'], ['Hold', '40 seconds', '40 s with a flat back'], ['Hold', '60 seconds', '60 s with a flat back']],
      `Standard: on your back, legs straight and just off the floor, kick up and down in small movements.\nCues:\n- Press the lower back into the floor.\n- Raise the legs higher if your back lifts.\nCommon faults:\n- Big kicks.\n- Holding your breath.`],
    ['bicycle', 'Bicycle crunch', 'Core', [], 'Alternating elbow to opposite knee.', ['Bicycle crunch'],
      [['Foundation', '20 slow', '20 reps, counting each side'], ['Volume', '40 unbroken', '40 reps, counting each side'], ['Volume', '60 unbroken', '60 reps, counting each side']],
      `Standard: bring one shoulder toward the opposite knee while the other leg straightens, then switch.\nCues:\n- Turn from the ribs, not only the elbows.\n- Move slowly enough to pause on each side.\nCommon faults:\n- Pulling on the neck.\n- Rushing.`],
    ['russiantwist', 'Russian twist', 'Core', [], 'Seated rotation from side to side.', ['Russian twist'],
      [['Foundation', 'Feet down', '20 touches, heels on the floor'], ['Strength', 'Feet up', '20 touches, feet off the floor'], ['Volume', '40 touches', '40 touches, feet off the floor']],
      `Standard: sit leaning back slightly with a long spine and touch the floor beside each hip.\nCues:\n- Turn the chest with the hands.\n- Keep the knees still.\nCommon faults:\n- Rounding the back.\n- Moving only the arms.`],
    ['deadbug', 'Dead bug', 'Core', [], 'Slow opposite arm and leg reach with a flat back.', ['Dead bug'],
      [['Foundation', 'Heel taps', '10 reps each side, knees bent'], ['Full movement', 'Dead bug — 8 reps', '8 slow reps each side'], ['Full movement', 'Dead bug — 15 reps', '15 slow reps each side']],
      `Standard: on your back with arms and knees up, reach one arm and the opposite leg away, return and switch.\nCues:\n- Press the lower back into the floor the whole time.\n- Breathe out as you reach.\nCommon faults:\n- The back lifting.\n- Going too fast.`],
    ['birddog', 'Bird dog', 'Core', [], 'Opposite arm and leg reach from hands and knees.', ['Bird dog'],
      [['Foundation', '8 each side', '8 reps, 2 s hold'], ['Volume', '12 each side', '12 reps, 3 s hold'], ['Progression', 'From a high plank', '6 reps each side']],
      `Standard: from hands and knees, reach one arm forward and the opposite leg back until level with your body.\nCues:\n- Keep the hips square to the floor.\n- Reach long, not high.\nCommon faults:\n- Arching the lower back.\n- Turning the hips open.`],
    ['superman', 'Superman hold', 'Core', ['Arch hold', 'Superman'], 'Back-of-the-body strength in the arch position.', ['Superman hold (seconds)'],
      [['Foundation', '10 lifts', '10 reps, 2 s pause at the top'], ['Hold', '30 seconds', '30 s with arms and legs up'], ['Hold', '60 seconds', '60 s with arms and legs up']],
      `Standard: face down, lift the arms, chest and straight legs together.\nCues:\n- Squeeze the glutes first.\n- Reach long through the fingers and toes.\n- Look at the floor.\nCommon faults:\n- Bending the knees.\n- Throwing the head back.`],
    ['mountainclimber', 'Mountain climber', 'Core', [], 'Fast running knees from a high plank.', ['Mountain climber (30 seconds)'],
      [['Foundation', '20 controlled', '20 reps, counting each leg'], ['Volume', '30 seconds', '30 s without stopping'], ['Volume', '60 seconds', '60 s without stopping']],
      `Standard: high plank, drive one knee toward the chest, then switch legs.\nCues:\n- Keep the shoulders over the hands.\n- Stay light on the toes.\nCommon faults:\n- Hips rising high.\n- Bouncing instead of driving the knees.`],
    ['hanginglsit', 'Hanging L-sit', 'Core', ['Hanging L-hold'], 'L-sit held from a pull-up bar.', ['Hanging L-sit (seconds)'],
      [['Foundation', 'Hanging tuck hold', '20 s with your knees at hip height'], ['Progression', 'One leg straight', '10 s each side'], ['Hanging L-sit', '10 seconds', '10 s with both legs straight'], ['Hanging L-sit', '30 seconds', '30 s with both legs straight']],
      `Standard: hang with straight arms and hold straight legs level with the hips.\nCues:\n- Push the bar down to stop swinging.\n- Squeeze the thighs and point the toes.\nCommon faults:\n- Heels dropping below the hips.\n- Bent arms.`],
    ['windshield', 'Windshield wiper', 'Core', [], 'Hanging rotation with the legs moving side to side.', ['Windshield wiper'],
      [['Foundation', 'On the floor, knees bent', '10 reps each side'], ['Foundation', 'On the floor, legs straight', '8 reps each side'], ['Hanging', 'Hanging, knees bent', '5 reps each side'], ['Hanging', 'Hanging, legs straight', '3 reps each side']],
      `Standard: with the feet up near the bar, sweep the legs from one side to the other with control.\nCues:\n- Push the bar down with straight arms.\n- Move the legs as one piece.\nCommon faults:\n- Dropping quickly to one side.\n- Swinging the body.\nBuild it with: strict toes-to-bar first.`],
    // Legs
    ['revlunge', 'Reverse lunge', 'Legs', [], 'Lunge stepping backward, easier on balance than walking lunges.', ['Reverse lunge'],
      [['Foundation', '10 each side', '10 controlled reps each side'], ['Volume', '20 each side', '20 reps each side'], ['Progression', 'With a knee drive', '10 reps each side']],
      `Standard: step back, touch the back knee gently to the floor, stand tall.\nCues:\n- Keep the front heel down.\n- Push through the front foot to stand.\nCommon faults:\n- The front knee falling inward.\n- Banging the back knee down.`],
    ['cossack', 'Cossack squat', 'Legs', ['Side lunge', 'Lateral lunge'], 'Deep side-to-side squat for hips and ankles.', ['Cossack squat'],
      [['Foundation', 'Side lunge', '8 reps each side, to a comfortable depth'], ['Progression', 'Holding a support', '5 deep reps each side'], ['Full movement', 'Cossack squat', '5 reps each side, no support'], ['Volume', 'Sets of 10', '10 reps each side']],
      `Standard: wide stance, sit down over one leg while the other stays straight with the toes up, then switch.\nCues:\n- Keep the heel of the bent leg down.\n- Reach the arms forward for balance.\nCommon faults:\n- The knee falling inward.\n- Rounding forward to get lower.`],
    ['splitsquat', 'Split squat', 'Legs', ['Static lunge'], 'Lunge with the feet staying in place, one leg at a time.', ['Split squat'],
      [['Foundation', '8 each side', '8 controlled reps each side'], ['Strength', '15 each side', '15 reps each side'], ['Progression', 'Back foot raised', '8 reps each side with the back foot on a step']],
      `Standard: long stance, lower straight down until the back knee nearly touches, stand up without moving the feet.\nCues:\n- Keep most of the weight on the front foot.\n- Stay tall.\nCommon faults:\n- Standing as if on a tightrope. Keep the feet hip width apart.\n- Pushing off the back foot.`],
    ['jumpsquat', 'Jump squat', 'Legs', ['Squat jump'], 'Air squat finished with a jump.', ['Jump squat'],
      [['Foundation', '5 with soft landings', '5 reps, reset each time'], ['Volume', '15 unbroken', '15 linked reps'], ['Volume', '30 unbroken', '30 linked reps']],
      `Standard: squat, jump until the legs are straight, land softly and go into the next rep.\nCues:\n- Land quietly on the whole foot.\n- Keep the knees in line with the toes.\nCommon faults:\n- Knees falling inward on landing.\n- Squats getting shallower as you tire.`],
    ['jumplunge', 'Jumping lunge', 'Legs', ['Split jump'], 'Lunge with the legs switching in the air.', ['Jumping lunge'],
      [['Foundation', '5 each side, with a reset', '5 reps each side, stopping between reps'], ['Volume', '10 each side', '10 linked reps each side'], ['Volume', '20 each side', '20 linked reps each side']],
      `Standard: from the bottom of a lunge, jump, switch legs and land in a lunge.\nCues:\n- Jump straight up.\n- Land softly with the chest up.\nCommon faults:\n- The back knee hitting the floor.\n- Feet landing in one line.\nBuild it with: steady reverse lunges first.`],
    ['glutebridge', 'Glute bridge', 'Legs', ['Hip bridge'], 'Hip extension from the floor.', ['Glute bridge', 'Single-leg glute bridge'],
      [['Foundation', '15 with a pause', '15 reps, 2 s at the top'], ['Volume', '30 unbroken', '30 reps'], ['Single leg', 'Single-leg — 8 reps', '8 reps each side'], ['Single leg', 'Single-leg — 15 reps', '15 reps each side']],
      `Standard: on your back with the knees bent, lift the hips until shoulders, hips and knees make a straight line.\nCues:\n- Push through the heels.\n- Squeeze the glutes at the top.\nCommon faults:\n- Arching the lower back to get higher.\n- Knees falling apart or together.`],
    ['wallsit', 'Wall sit', 'Legs', ['Wall squat hold'], 'Holding a seated position against a wall.', ['Wall sit (seconds)'],
      [['Hold', '30 seconds', '30 s with the thighs level'], ['Hold', '60 seconds', '60 s with the thighs level'], ['Hold', '2 minutes', '2 min with the thighs level']],
      `Standard: back flat on the wall, thighs level with the floor, knees over the ankles.\nCues:\n- Push through the whole foot.\n- Keep the hands off the legs.\nCommon faults:\n- Sliding up as you tire.\n- Knees falling inward.`],
    ['calfraise', 'Calf raise', 'Legs', ['Standing calf raise'], 'Ankle and calf strength for running and jumping.', ['Calf raise', 'Single-leg calf raise'],
      [['Foundation', '20 on both feet', '20 reps with a pause at the top'], ['Strength', 'Off a step', '15 reps through the full range'], ['Single leg', 'Single-leg — 10 reps', '10 reps each side'], ['Single leg', 'Single-leg — 20 reps', '20 reps each side']],
      `Standard: rise as high as you can on the balls of the feet, then lower with control.\nCues:\n- Pause at the top.\n- Keep the weight over the big toe.\nCommon faults:\n- Bouncing.\n- Rolling to the outside of the foot.`],
    ['nordic', 'Nordic curl', 'Legs', ['Nordic hamstring curl'], 'Very demanding hamstring lowering from the knees.', ['Nordic curl'],
      [['Foundation', 'Partial lowering', '5 reps, stopping where you lose control'], ['Lowering', 'Slow full lowering', '5 reps, 5 s down, hands to catch'], ['Lowering', 'Lowering — 8 reps', '8 slow reps'], ['Full movement', 'First full rep', '1 rep, down and back up']],
      `Setup: kneel on a pad with the ankles held down by a partner or something solid.\nStandard: lower the body forward from the knees with the hips straight, catch yourself with your hands.\nCues:\n- Squeeze the glutes.\n- Go down as slowly as you can.\nCommon faults:\n- Bending at the hips.\n- Falling quickly.\nSafety: start with very few reps. It can leave the hamstrings very sore.`],
    // Jumping and conditioning
    ['jumpingjack', 'Jumping jack', 'Jumping and conditioning', ['Star jump'], 'Simple warm-up and conditioning movement.', ['Jumping jack'],
      [['Rhythm', '30 unbroken', '30 steady reps'], ['Volume', '60 seconds', '60 s without stopping'], ['Volume', '100 unbroken', '100 reps']],
      `Standard: jump the feet apart as the hands meet overhead, then jump back together.\nCues:\n- Stay on the balls of the feet.\n- Reach fully overhead.\nCommon faults:\n- Half arm movements.\n- Heavy landings.`],
    ['highknees', 'High knees', 'Jumping and conditioning', [], 'Running on the spot with the knees to hip height.', ['High knees (30 seconds)'],
      [['Rhythm', '20 seconds', '20 s with knees to hip height'], ['Volume', '40 seconds', '40 s with knees to hip height'], ['Volume', '60 seconds', '60 s with knees to hip height']],
      `Standard: run on the spot, bringing each knee to hip height.\nCues:\n- Stay tall.\n- Land lightly and use the arms.\nCommon faults:\n- Leaning back.\n- Knees dropping as you tire.`],
    ['broadjump', 'Broad jump', 'Jumping and conditioning', ['Standing long jump'], 'Jumping forward as far as you can from standing.', ['Broad jump'],
      [['Foundation', '5 with a held landing', '5 reps, 2 s still on landing'], ['Distance', 'Your own height', 'Jump as far as you are tall'], ['Volume', '10 linked', '10 linked jumps']],
      `Standard: jump off both feet, land on both feet under control.\nCues:\n- Swing the arms back, then forward hard.\n- Push the floor behind you.\n- Land with bent knees.\nCommon faults:\n- Landing with straight legs.\n- Knees falling inward.`],
    ['tuckjump', 'Tuck jump', 'Jumping and conditioning', [], 'High jump with the knees coming up.', ['Tuck jump'],
      [['Foundation', '3 with a reset', '3 reps, reset each time'], ['Volume', '10 linked', '10 linked reps'], ['Volume', '20 linked', '20 linked reps']],
      `Standard: jump up, bring the knees toward the chest, land softly on both feet.\nCues:\n- Jump first, then lift the knees.\n- Keep the chest up.\nCommon faults:\n- Folding forward to meet the knees.\n- Hard landings.`],
    ['bearcrawl', 'Bear crawl', 'Jumping and conditioning', [], 'Crawling on hands and feet with the knees off the floor.', ['Bear crawl (metres)'],
      [['Foundation', 'Bear hold', '30 s with the knees just off the floor'], ['Distance', '10 metres', '10 m without the knees touching'], ['Distance', '25 metres', '25 m without the knees touching'], ['Distance', '50 metres', '50 m without the knees touching']],
      `Standard: move the opposite hand and foot together, knees low but off the floor.\nCues:\n- Take small steps.\n- Keep the back flat and hips level.\nCommon faults:\n- Hips high in the air.\n- Same-side hand and foot moving together.`],
    ['inchworm', 'Inchworm', 'Jumping and conditioning', ['Walkout'], 'Walking the hands out to a plank and back.', ['Inchworm'],
      [['Foundation', '5 controlled', '5 reps, knees bent if needed'], ['Volume', '10 controlled', '10 reps'], ['Progression', 'With a push-up', '8 reps with a push-up in the plank']],
      `Standard: fold forward, walk the hands to a high plank, then walk the hands or feet back in and stand.\nCues:\n- Keep the stomach tight in the plank.\n- Take small hand steps.\nCommon faults:\n- Sagging hips.\n- Rushing the plank.`],
    ['updown', 'Up-down', 'Jumping and conditioning', ['Squat thrust', 'Sprawl'], 'Burpee without the push-up, easier on the arms.', ['Up-down'],
      [['Foundation', '10 stepping', '10 reps, stepping the feet back and in'], ['Volume', '20 jumping', '20 unbroken reps'], ['Volume', '60 seconds', '60 s at a steady pace']],
      `Standard: hands down, feet back to a high plank, feet in, stand up tall.\nCues:\n- Land with the feet flat and wide, close to the hands.\n- Keep a steady pace.\nCommon faults:\n- Sagging in the plank.\n- Not standing up fully.`],
    ['burpeepu', 'Burpee pull-up', 'Jumping and conditioning', [], 'A burpee that jumps straight into a pull-up.', ['Burpee pull-up'],
      [['Foundation', '3 with a reset', '3 reps, any style of pull-up'], ['Volume', '10 steady', '10 reps without a long rest'], ['Volume', '20 for time', '20 reps, record your time in the notes']],
      `Standard: chest to the floor, jump up to the bar, chin over the bar.\nCues:\n- Do the burpee just behind the bar so you jump up and slightly forward.\n- Use the jump to start the pull.\nCommon faults:\n- Letting go high and landing hard.\n- Chin not clearing the bar.`],

    // Cardio machines: shown on Body Exercises, logged in minutes.
    ['ctread', 'Treadmill', 'Cardio machines', ['Running machine', 'Run', 'Running'], 'Walking or running indoors.', ['Treadmill (minutes)'], [['Cardio', '10 minutes', '10 minutes at a steady pace']], 'Cues:\n- Start easy for a few minutes, then settle into a pace.\n- Stand tall and look ahead, not down.\n- Try not to hold the rails.\nEffort: you should be able to say a few words, but not chat.'],
    ['crower', 'Rowing machine', 'Cardio machines', ['Rower', 'Erg'], 'Full-body cardio with little impact.', ['Rowing machine (minutes)'], [['Cardio', '10 minutes', '10 minutes at a steady pace']], 'Cues:\n- Drive with the legs first, then lean back, then pull the handle to the ribs.\n- Return in reverse order: arms, body, then knees.\n- Keep the back long and the shoulders relaxed.\nEffort: you should be able to say a few words, but not chat.'],
    ['cbike', 'Stationary bike', 'Cardio machines', ['Exercise bike', 'Spin bike'], 'Low-impact cardio for the legs.', ['Stationary bike (minutes)'], [['Cardio', '10 minutes', '10 minutes at a steady pace']], 'Cues:\n- Set the seat so the knee stays slightly bent at the bottom.\n- Keep the hips still and pedal smoothly.\nEffort: you should be able to say a few words, but not chat.'],
    ['cairbike', 'Air bike', 'Cardio machines', ['Assault bike', 'Echo bike'], 'Arms and legs together; harder the faster you go.', ['Air bike (minutes)'], [['Cardio', '10 minutes', '10 minutes at a steady pace']], 'Cues:\n- Push and pull the handles in time with the legs.\n- Start slower than feels necessary.\nEffort: you should be able to say a few words, but not chat.'],
    ['cski', 'Ski machine', 'Cardio machines', ['SkiErg', 'Ski ergometer'], 'Upper-body and trunk cardio.', ['Ski machine (minutes)'], [['Cardio', '10 minutes', '10 minutes at a steady pace']], 'Cues:\n- Start tall with the arms high.\n- Brace, hinge at the hips and pull down past the thighs.\n- Stand tall again to reset.\nEffort: you should be able to say a few words, but not chat.'],
    ['celliptical', 'Elliptical', 'Cardio machines', ['Cross-trainer'], 'Gentle full-body cardio with no impact.', ['Elliptical (minutes)'], [['Cardio', '10 minutes', '10 minutes at a steady pace']], 'Cues:\n- Keep the whole foot on the pedal.\n- Push and pull the handles and stand tall.\nEffort: you should be able to say a few words, but not chat.'],
    ['cstairs', 'Stair climber', 'Cardio machines', ['StairMaster', 'Step mill'], 'Climbing on moving steps.', ['Stair climber (minutes)'], [['Cardio', '10 minutes', '10 minutes at a steady pace']], 'Cues:\n- Put the whole foot on each step.\n- Stand upright and rest the hands lightly on the rails.\nEffort: you should be able to say a few words, but not chat.'],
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
    ['mmachinerow', 'Chest row machine', 'Back machines', 'Row with a chest pad'],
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

  // Skills that need a bar, rings, box, rope or other equipment. Everything else needs only the floor or a wall.
  const EQUIPMENT = ['bmu', 'pullup', 'c2b', 'rmu', 'rope', 'ringdip', 't2b', 'du', 'xdu', 'pegboard', 'deficithspu', 'ringrow', 'lpullup', 'skincat', 'bardip', 'kte', 'ghdsu', 'backext', 'stepup', 'boxjump', 'boxjumpover', 'bbjo', 'wallball', 'su', 'tu',
    'chinup', 'deadhang', 'scappullup', 'declinepu', 'ringpu', 'boxdip', 'hanginglsit', 'windshield', 'nordic', 'burpeepu',
    'ctread', 'crower', 'cbike', 'cairbike', 'cski', 'celliptical', 'cstairs'];

  // Skills shown on the Body Exercises tab instead of Skills. They are stored with the skills.
  const BODYWEIGHT = ['pushup', 'ringrow', 'bardip', 'situp', 'plank', 'hollow', 'airsquat', 'lunge', 'stepup', 'boxjump', 'boxjumpover', 'burpee', 'bbjo',
    'chinup', 'deadhang', 'scappullup', 'handrelease', 'diamondpu', 'declinepu', 'pikepu', 'ringpu', 'boxdip', 'shouldertap',
    'sideplank', 'vup', 'legraise', 'flutter', 'bicycle', 'russiantwist', 'deadbug', 'birddog', 'superman', 'mountainclimber', 'hanginglsit', 'windshield',
    'revlunge', 'cossack', 'splitsquat', 'jumpsquat', 'jumplunge', 'glutebridge', 'wallsit', 'calfraise', 'nordic',
    'jumpingjack', 'highknees', 'broadjump', 'tuckjump', 'bearcrawl', 'inchworm', 'updown', 'burpeepu'];

  const CARDIO = ['ctread', 'crower', 'cbike', 'cairbike', 'cski', 'celliptical', 'cstairs'];

  window.NEXTREP_LIBRARY = { SKILLS, LIFTS, MACHINES, WODS, EQUIPMENT, BODYWEIGHT, CARDIO };
})();
