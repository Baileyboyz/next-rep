/* Next Rep — default "How to do it" technique notes for built-in stages.
 * Starting suggestions only: each stage's text is copied into the user's data
 * and can be edited or cleared in the app. Format: plain text lines;
 * "- " = bullet, "Heading:" on its own line = sub-heading, "Label: text" = labelled line.
 */
(function () {
  'use strict';

  const STRICT_PU = `Standard: start from a dead hang with arms fully straight and finish with the chin clearly over the bar. No swing or leg kick.
Setup:
- Overhand grip just outside shoulder width, thumbs wrapped.
- Legs together and slightly in front of you (light hollow), ribs down, glutes squeezed.
Cues:
- Start by pulling the shoulders down and away from the ears, then bend the elbows.
- Drive the elbows down toward your back pockets.
- Lower all the way to straight arms under control.
Common faults:
- Half reps that never reach a full hang.
- Poking the chin up to reach the bar.
- Kicking or swinging the legs.
Build it with: slow negatives (3–5 s down), banded pull-ups, ring rows.`;

  const STRICT_PU_5 = `Standard: same as a single strict rep. Every rep goes from straight arms to chin over the bar, with no kip.
How to build the set:
- Reset the shoulders at the bottom of each rep; don't bounce out of the hang.
- Breathe at the bottom and brace before each pull.
- Keep a steady tempo, about 1 s up and 2 s down.
Common faults:
- Reps getting shorter at the bottom as you tire.
- The body starting to swing. End the set rather than kipping it.
Build it with: sets of 2–3 with short rest, a 1–2 s pause at the top, weighted negatives.`;

  const STRICT_PU_10 = `Standard: same as a single strict rep. All 10 from straight arms to chin over the bar, no kip.
How to build the set:
- Keep the same tempo from rep 1 to rep 10; rushing early costs reps later.
- Reset the shoulders and breathe at the bottom of every rep.
- Stay hollow so the body doesn't start to swing.
Common faults:
- Shortening the range at the bottom on the last reps.
- Craning the neck to get the chin over.
Build it with: "grease the groove" (several easy sub-max sets through the week), ladders of 1-2-3-4-5, weighted pull-ups for 3–5 reps.`;

  const KIP_SWING = `Standard: a controlled swing between a hollow and an arch with straight arms, driven from the shoulders and hips.
Positions:
- Hollow (front): push the bar down, ribs tucked, legs together and slightly in front of the bar.
- Arch (back): head and chest through the arms, legs behind the bar, glutes squeezed.
Cues:
- Push the bar away to go into the hollow; pull the chest through to go into the arch.
- Keep the legs together and mostly straight. Don't bend the knees or kick.
- Small and tight before big. The swing should stay the same size every rep.
Common faults:
- Bent arms during the swing.
- Kicking the legs to create the swing.
- The swing getting bigger and wilder each rep.`;

  const KIP_PU = `Standard: start from straight arms and finish with the chin clearly over the bar. The swing powers the pull.
Sequence:
- From the arch, snap into the hollow and drive the hips up toward the bar.
- As the hips rise, pull the bar down to your chest.
- At the top, push away from the bar and fall back into the arch to start the next rep.
Cues:
- Hips first, then arms.
- Push away at the top. That sets up the next swing.
Common faults:
- Pulling before the hips have driven.
- Stopping in a dead hang between reps and losing the rhythm.
Build it with: kip swing plus a pull to the forehead, then singles, then sets of 3.`;

  const KIP_PU_SET = `${KIP_PU}
Linking reps:
- Keep the same swing size every rep; let the push-away start the next kip.
- Break the set before your grip fails, not after.`;

  const C2B = `Standard: start from straight arms; the chest clearly touches the bar at or below the collarbone. Strict, kipping or butterfly all count.
Cues:
- Same kip as a pull-up, but finish higher: drive the hips harder and pull the elbows back behind you.
- Lean the head back slightly and bring the chest to the bar, not the chin over it.
- Push away from the bar at the top to keep the rhythm.
Common faults:
- Touching the chin or neck instead of the chest.
- Not returning to straight arms between reps.
Build it with: kipping pull-ups pulled as high as you can, strict chest-to-bar negatives.`;

  const C2B_SET = `${C2B}
Linking reps:
- Same swing every rep. The push-away from the bar starts the next kip.
- Breathe on the way down, not at the top.
- Plan your breaks: short, early breaks beat failing mid-set.`;

  const STRICT_C2B = `Standard: start from straight arms with no kip; the chest clearly touches the bar at or below the collarbone.
Cues:
- Pull the elbows down and back behind your body.
- Lean back slightly and lift the chest to the bar.
- Lower all the way to straight arms between reps.
Common faults:
- Touching the chin or neck.
- Not reaching full extension at the bottom.
Build it with: strict pull-ups with a pause at the top, slow chest-to-bar negatives.`;

  const BUTTERFLY = (finish) => `Standard: same as the kipping version (${finish}), done in a continuous circular rhythm.
Sequence:
- At the bottom, the legs swing back as the chest moves forward under the bar.
- Snap the knees and hips up as you pull; the chest travels up and back over the bar in a circle.
- Come down and forward into the next rep without stopping.
Cues:
- Think circle, not up-and-down.
- Learn it slowly, one rep at a time, before linking reps.
Common faults:
- Learning it before you have solid strict pulling strength, which puts a lot of strain on the shoulders.
- Cutting the range (${finish.split(' and ')[0]} not fully met).`;

  const HIGH_NAVEL = `Goal: pull high enough that the bar travels down your body to the hips or navel. That's the height the bar muscle-up transition needs.
Cues:
- Use a big kip with an aggressive hip drive in the hollow; send the hips toward the bar.
- Keep the arms fairly straight early, then pull the bar down your body toward the belly button.
- Elbows stay tight to the body as you pull down and back.
- Drop down under control after the touch.
Common faults:
- Bending the arms before the hips have driven.
- Pulling only to the chest. That's a chest-to-bar, not high enough.
Build it with: hip-to-bar drills, kip swings with a strong hip pop.`;

  const FALSE_GRIP = `Goal: strengthen the grip and wrist position that shortens the lever and helps the transition.
Setup:
- Put the heel of the palm on top of the bar with the wrist bent over it, so you hang from the base of the hand rather than the fingers.
- Hang with active shoulders, pulled down away from the ears.
Cues:
- Squeeze hard and keep the wrists bent the whole time.
- Breathe and stay still. Short holds of 10–20 s add up.
Note: on a bar, many athletes use a regular grip or a partial false grip (knuckles on top) for kipping bar muscle-ups. Use this drill to build the position and wrist strength.
Common faults:
- Wrists sliding back into a normal hang.
- Passive, shrugged shoulders.`;

  const LOW_BAR = `Setup: use a bar at about chest height (or low rings), and stand under it with your feet on the floor.
Cues:
- Grip as you would for the muscle-up, then jump or pull your hips toward the bar.
- As the bar reaches your belly, roll the chest forward over it and bring both elbows up and back quickly.
- Finish in a dip and press to straight arms.
- Keep the bar close to your body the whole way.
Common faults:
- Elbows turning over slowly or one at a time.
- The body drifting away from the bar.
Why: the legs help, so you can practise many turnovers without getting tired.`;

  const BANDED = `Setup: loop a band over the bar and put your feet or knees in it. Start hanging with straight arms.
Cues:
- Small kip, then hips to the bar while you pull the bar toward your belly button.
- Snap the chest over the bar and turn both elbows over together.
- Press out to locked arms in support, shoulders down.
- Use the lightest band that still lets you finish cleanly.
Common faults:
- Letting the band pull you up instead of driving the hips.
- "Chicken wing": getting one elbow over at a time.`;

  const BMU_FIRST = `Standard: start hanging below the bar with straight arms and finish in support above the bar with both arms locked out.
Sequence:
- Kip swing: arch, then a powerful hollow with the hips driving up.
- Pull the bar toward your hips, elbows in tight.
- As the hips reach the bar, lean the chest over it and snap both elbows over together.
- Press out of the dip to straight arms.
Cues:
- Hips to the bar, then chest over it.
- Look past the bar at the finish.
Common faults:
- Pulling too early with bent arms, which kills the swing.
- Staying too vertical, so the chest can't get over the bar.
- Getting one arm over at a time ("chicken wing"). It strains the shoulder and wouldn't count in competition.`;

  const BMU_SET = (n) => `Standard: same as a single rep. Every rep finishes in support above the bar with both arms locked out.
Linking reps:
- From support, push away from the bar and fall back under control into the arch.
- Use that swing back to start the next kip; don't stop in a dead hang.
- Keep the hollow tight. A loose swing gets bigger and harder to time.
Common faults:
- Dropping straight down and losing the rhythm.
- Cutting the lockout short to save energy.
${n >= 5
    ? 'Pacing: decide before you start whether you go unbroken. Grip and lats tire first, so keep hands chalked and the swing compact. Practise tight sets of 3 before chasing 5+.'
    : 'Build it with: EMOMs of single reps, then touch-and-go doubles.'}`;

  const WEIGHTED_PU = `Standard: a strict pull-up with load, from straight arms to chin over the bar.
Setup:
- Hang the weight from a dip belt between the legs, or hold a dumbbell between the feet.
- Same strict setup: hollow body, engage the shoulders first.
Cues:
- Add weight in small jumps; keep every rep full range.
- Control the way down. The load can yank the shoulders at the bottom.
Common faults:
- Letting the weight swing.
- Partial reps.`;

  const KNEE_RAISE = `Setup: hang from the bar with straight arms and active shoulders.
Cues:
- Tilt the pelvis back and lift the knees toward the chest.
- Lean back slightly as the knees rise; aim the knees at the elbows.
- Lower with control. Don't swing between reps.
Common faults:
- Only lifting the knees to hip height.
- Swinging to cheat the reps.`;

  const STRICT_T2B = `Standard: start hanging with straight arms; both feet touch the bar between the hands at the same time. Strict means no swing.
Cues:
- Push down on the bar with straight arms (lats) so the body leans back.
- Compress hard: knees to the chest, then extend the legs to the bar.
- Lower slowly back to a still hang.
Common faults:
- Only one foot touching, or feet outside the hands.
- Bending the arms.`;

  const T2B_SWING = `${KIP_SWING}
For toes-to-bar: let the heels travel behind the bar in the arch. That's the start position of each rep.`;

  const KIP_T2B = `Standard: start each rep with the heels behind the bar; both feet touch the bar between the hands at the same time.
Sequence:
- Arch: chest through the arms, heels behind the bar.
- Push the bar down with straight arms and snap into the hollow, knees driving up.
- Kick the feet up to the bar between the hands.
- Let the legs fall back behind the bar under control and use that to start the next arch.
Cues:
- The lats push the bar down; the arms stay mostly straight.
- Lean back as the knees come up.
Common faults:
- Muscling each rep without using the swing.
- Legs crashing down and starting a big, uncontrolled swing.`;

  const T2B_SET = `${KIP_T2B}
Linking reps:
- Same rhythm every rep. Control the legs on the way down so the swing doesn't grow.
- Grip usually goes first; break the set before it fails.`;

  const PIKE = `Setup: hands on the floor at shoulder width, hips high, legs straight, so the body forms an upside-down V.
Cues:
- Lower the head forward of the hands so head and hands form a triangle (tripod).
- Elbows track back, not straight out to the sides.
- Press back to straight arms, pushing the floor away.
- Elevate the feet on a box to make it harder.
Common faults:
- Hips dropping, which turns it into a regular push-up.
- Elbows flaring wide.`;

  const WALL_WALK = `Standard: start lying face down with your feet at the wall. Walk the feet up the wall and the hands in until you are close to it, then walk back out to lying on the floor.
Cues:
- Arms locked, shoulders pushing tall, ribs down, glutes squeezed.
- Take small hand steps as you get close to the wall.
- Come down with control along the same path.
Common faults:
- Arching the lower back near the wall.
- Bending the arms.`;

  const BOX_PIKE = `Setup: knees or feet on a box, hips stacked over the shoulders, hands on the floor about shoulder width.
Cues:
- Lower the crown of the head to the floor in front of the hands (tripod).
- Keep the hips over the shoulders the whole rep.
- Press to full lockout with the head through the arms at the top.
Common faults:
- Hips drifting back.
- Landing on the forehead, which shortens the range.`;

  const WALL_PARTIAL = `Setup: kick up to a back-to-wall handstand with the hands about shoulder width and roughly a hand's length from the wall. Stack ab-mats or folded mats under the head.
Cues:
- Lower under control to touch the mat stack, then press to lockout.
- Heels stay lightly on the wall; legs together and still.
- Remove a mat when you can do 3–5 clean reps.
Common faults:
- Collapsing onto the mats.
- Elbows flaring out to the sides.`;

  const WALL_FULL = `Standard: start and finish at lockout with straight arms and heels on the wall; the head touches the floor; no kip.
Cues:
- Tripod: the head lands slightly in front of the hands.
- Lower slowly and touch the head lightly. Don't rest weight on the neck.
- Push the floor away and press back up through the arms to lockout.
- Glutes squeezed, ribs down, legs still.
Common faults:
- Bouncing off the head.
- Arching the back and kicking to finish the rep.`;

  const KIP_HSPU = `Standard: start at lockout with heels on the wall; the head touches the floor; finish at full lockout with heels back on the wall. The legs may kip.
Sequence:
- Lower the head to the floor (or a mat).
- Bring the knees down toward the chest.
- Kick the legs up the wall hard while pressing with the arms at the same time.
- Finish locked out with heels on the wall.
Cues:
- Kick and press together; keep pressing through to lockout.
Common faults:
- Kicking without pressing, so the legs go up but the arms stay bent.
- Rushing the descent and landing hard on the head.`;

  const HSPU_SET = `Standard: every rep starts and finishes at lockout with heels on the wall, and the head touches the floor.
Linking reps:
- Keep the same hand position and descent speed every rep.
- Breathe at the top, at lockout, not at the bottom.
- If you kip, keep the knees tucking to the same depth so the rhythm stays even.
Common faults:
- Hands creeping or the body drifting off the wall as you tire.
- Partial lockouts near the end of the set.`;

  const SINGLE = `Setup: to size the rope, stand on the middle with one foot; the handles should reach about armpit height (shorter as you improve).
Cues:
- Elbows close to the ribs, hands just in front of the hips.
- Turn the rope with the wrists, not big arm circles.
- Small, quick bounces on the balls of the feet, legs nearly straight.
- Stay tall with your eyes forward.
Common faults:
- "Donkey kicks" (heels flicking back).
- Arms flying out wide.`;

  const POWER = `Goal: learn the jump height and rhythm a double-under needs, before adding the rope.
Cues:
- Jump slightly higher than for singles, staying on the balls of the feet.
- Legs mostly straight, with a slight knee bend.
- Slap the thighs twice per jump to rehearse the two wrist turns.
- Then with the rope: single, single, double, or power jumps with one fast turn.
Common faults:
- Piking or tucking the knees.
- Landing flat-footed.`;

  const FIRST_DU = `Standard: the rope passes under the feet twice in one jump.
Cues:
- Do a few singles to set the rhythm, then one slightly higher jump with a fast flick of the wrists.
- The speed comes from the wrists; the jump only gets a little higher.
- Keep the hands in front of you and the elbows in.
Common faults:
- Jumping much higher instead of turning the rope faster.
- Piking or donkey-kicking to buy time.`;

  const DU_SET = `Standard: each jump the rope passes under the feet twice; count only consecutive reps without a trip.
Cues:
- The same small jump every rep. Avoid a "big jump, small jump" pattern.
- Relax the shoulders and breathe; tension makes the rope drift.
- Hands stay in front of the hips; turn from the wrists.
- When you trip, restart quickly. Practise sets near your max with short rests.
Common faults:
- Arms drifting wide as you tire.
- Tempo creeping faster until the timing breaks.`;

  const LIB = {
    bmu: {
      'strict pull-up — 1 rep': STRICT_PU,
      'strict pull-up — 5 reps': STRICT_PU_5,
      'strict pull-up — 10 reps': STRICT_PU_10,
      'kipping pull-up': KIP_PU,
      'chest-to-bar': C2B,
      'high pull-ups to the navel': HIGH_NAVEL,
      'false-grip hang': FALSE_GRIP,
      'low-bar transition': LOW_BAR,
      'banded transition': BANDED,
      'first unbroken rep': BMU_FIRST,
      'sets of 3': BMU_SET(3),
      'sets of 5+': BMU_SET(5),
    },
    pullup: {
      'strict pull-up — 1 rep': STRICT_PU,
      'strict pull-up — 5 reps': STRICT_PU_5,
      'strict pull-up — 10 reps': STRICT_PU_10,
      'kipping swing': KIP_SWING,
      'kipping pull-up — 10 reps': KIP_PU_SET,
      'kipping pull-up — 20 reps': KIP_PU_SET,
      'butterfly pull-up': BUTTERFLY('straight arms at the bottom and chin over the bar at the top'),
      'weighted strict pull-up': WEIGHTED_PU,
    },
    c2b: {
      'kipping pull-up — 10 reps': KIP_PU_SET,
      'strict chest-to-bar': STRICT_C2B,
      'first kipping chest-to-bar': C2B,
      'chest-to-bar — 5 reps': C2B_SET,
      'chest-to-bar — 10 reps': C2B_SET,
      'butterfly chest-to-bar': BUTTERFLY('straight arms at the bottom and chest touching the bar at or below the collarbone'),
      'chest-to-bar — 15+ reps': C2B_SET,
    },
    t2b: {
      'hanging knee raise': KNEE_RAISE,
      'strict toes-to-bar': STRICT_T2B,
      'kipping swing': T2B_SWING,
      'kipping toes-to-bar': KIP_T2B,
      'sets of 5': T2B_SET,
      'sets of 10+': T2B_SET,
    },
    hspu: {
      'pike push-up': PIKE,
      'wall walk': WALL_WALK,
      'box pike hspu': BOX_PIKE,
      'wall hspu — partial range': WALL_PARTIAL,
      'wall hspu — full range': WALL_FULL,
      'kipping hspu': KIP_HSPU,
      'sets of 5+': HSPU_SET,
    },
    du: {
      'single-under rhythm': SINGLE,
      'power jumps': POWER,
      'first double-under': FIRST_DU,
      '10 in a row': DU_SET,
      '25 in a row': DU_SET,
      '50 in a row': DU_SET,
      '100 unbroken': DU_SET,
    },
    rmu: {
      'false-grip ring hang': `Goal: hold the grip that lets you go from pulling to pressing without moving your hands.
Setup:
- Set the ring across the base of your palm so the wrist sits over the top of it, then close your hand.
- Hang with straight arms and shoulders pulled down away from the ears.
Cues:
- Keep the wrists bent the whole time and squeeze hard.
- Start with your feet on the floor to take some weight, then lift them.
Common faults:
- The wrist sliding back into a normal grip.
- Hanging with loose, shrugged shoulders.
Build it with: several holds of 5–10 s, then false-grip ring rows.`,
      'false-grip ring row': `Standard: body straight from head to heels, arms straight at the bottom, rings to the lower chest at the top, false grip kept throughout.
Cues:
- Pull the elbows back close to your ribs.
- Finish with the rings at the sternum (breastbone), not the neck.
- Walk your feet forward to make it harder.
Common faults:
- Losing the false grip on the way down.
- Hips sagging or snapping up to help.
Build it with: a 2 s pause at the top of each rep.`,
      'false-grip ring pull-up': `Standard: from a false-grip hang, pull with no kip until the rings reach your chest.
Cues:
- Keep the rings close together and close to your body.
- Think about pulling your chest above the rings, not just your chin.
- Lower slowly so the grip doesn't slip.
Common faults:
- Stopping at chin height. The muscle-up needs a deeper pull.
- Elbows flaring out to the sides.
Build it with: slow negatives and false-grip rows.
Note: CrossFit suggests roughly 5–10 strict ring pull-ups and 5–10 strict ring dips before your first muscle-up.`,
      'low-ring transition': `Setup: low rings at about chest height when you sit or squat under them, feet on the floor, false grip.
Sequence:
- Pull the rings to your sternum.
- Drive the chest forward over the rings while the elbows travel from in front of you to up and behind you.
- Finish in the bottom of a ring dip, then press to straight arms.
Cues:
- Keep the rings touching your body the whole way.
- Use only as much leg help as you need.
Common faults:
- Elbows pointing out to the sides.
- Pushing the rings away from the chest.
Build it with: slow reps down from the dip to the row position.`,
      'banded ring muscle-up': `Setup: low rings with a band looped between them and placed under your hips. False grip.
Cues:
- Pull deep to the sternum before you try to turn over.
- Move through the transition quickly, nose over the rings.
- Press out to straight arms and hold for a second.
- Change to a lighter band as soon as the reps look smooth.
Common faults:
- Letting the band throw you up instead of pulling.
- One elbow turning over before the other.`,
      'first ring muscle-up': `Standard: start in a hang with straight arms and finish in support above the rings with both arms locked out.
Sequence:
- False grip, body slightly hollow with the feet a little in front.
- Pull the rings to the sternum, keeping them close.
- Chest forward over the rings, elbows back.
- Press the dip to full lockout.
Cues:
- Learn it strict before adding a kip, so you stay in control above the rings.
- Pull hard and get through the turnover fast.
Common faults:
- Trying to turn over before the pull is high enough.
- Losing the false grip in the middle.
Safety: use a mat, and have a coach or spotter for early attempts.`,
      'sets of 3': `Standard: every rep goes from straight arms in the hang to locked-out support.
Linking reps:
- Lower through the dip and transition under control, rings close to the body.
- With a kip, push the rings slightly away as you come down so the next swing starts smoothly.
- Breathe at the top in the support.
Common faults:
- Dropping fast into the hang, which is hard on the shoulders.
- Skipping the lockout at the top.
Build it with: singles with short rest, then doubles.`,
    },
    ringdip: {
      'ring support hold': `Standard: held above the rings with arms fully locked and the rings still.
Cues:
- Turn the rings out slightly so the palms start to face forward.
- Push the shoulders down away from the ears.
- Keep the rings close to your hips and the straps off your arms.
Common faults:
- Bent elbows.
- Leaning the arms on the straps for help.
- Rings shaking or drifting wide.
Build it with: holds of 10 s with your toes on the floor or a band.`,
      'box or bench dip': `Setup: hands on the edge of a box or bench behind you, feet on the floor in front.
Cues:
- Keep your back close to the box.
- Elbows point straight back, not out.
- Lower until the upper arms are about parallel to the floor, then press to straight arms.
Common faults:
- Shoulders rolling forward at the bottom.
- Going deeper than your shoulders are comfortable with.
Note: stop if the front of the shoulder hurts. Push-ups are a good alternative.`,
      'bar dip': `Standard: on parallel bars, start with locked arms, lower until the shoulders are below the elbows, press back to lockout. No swing.
Cues:
- Lean the chest slightly forward.
- Elbows stay close and point back.
- Squeeze the legs together.
Common faults:
- Half depth.
- Kicking the legs to finish.
Build it with: slow negatives of 3–5 s and banded dips.`,
      'assisted ring dip': `Setup: loop a band between the rings under your knees, or lower the rings and keep your toes on the floor.
Cues:
- Start from a still support hold.
- Keep the rings close, as if putting them in your pockets.
- Lower slowly, pause, then press to lockout.
- Use less help as the reps improve.
Common faults:
- Rings flaring out on the way down.
- Bouncing out of the bottom.`,
      'first strict ring dip': `Standard: from a locked-out support, lower until the front of the shoulders is below the back of the elbows, then press to full lockout. No kip.
Cues:
- Rings tight to your body all the way.
- Chest slightly forward, elbows back.
- Finish tall with the shoulders pushed down.
Common faults:
- Rings drifting out or forward.
- Stopping short at the bottom or the top.
Build it with: support holds, slow negatives, ring push-ups.`,
      'sets of 5': `Standard: every rep from lockout to shoulders below elbows and back.
How to build the set:
- Settle the rings at the top before each rep.
- Breathe in at the top, brace, then lower.
- Same speed on every rep, about 2 s down.
Common faults:
- Depth getting shorter as you tire.
- Rings getting wider each rep.
Build it with: sets of 2–3 with short rest.`,
      'sets of 10+': `Standard: full depth and lockout on every rep.
How to build the set:
- Break early and rest briefly in training rather than grinding to failure.
- Keep the rings close when your triceps tire. That's when they drift.
Kipping: only add a kip once strict sets of 5 are solid. Drive the knees up from the bottom, then press as the hips rise.
Common faults:
- Using a kip to hide a shallow dip.
Build it with: weighted dips for 3–5 reps, and longer support holds.`,
    },
    hswalk: {
      'wall-facing handstand hold': `Setup: walk your feet up the wall until your body is close to it, belly facing the wall, hands shoulder width.
Cues:
- Push the floor away, shoulders up by the ears.
- Arms locked, ribs in, glutes squeezed, toes pointed.
- Look at the floor between your hands.
Common faults:
- Arching the lower back.
- Bent arms or sunken shoulders.
Coming down: walk the hands out and the feet down with control before you're exhausted.`,
      'handstand shoulder taps': `Setup: wall-facing handstand, or feet on a box with the hips high to make it easier.
Cues:
- Shift your weight fully onto one hand before lifting the other.
- Press down through the supporting arm. Think push, not lift.
- Tap slowly and put the hand back quietly.
Common faults:
- Hips swinging from side to side.
- Bending the supporting arm.
Build it with: handstand shrugs and side-to-side weight shifts without lifting the hand.`,
      'freestanding handstand': `Setup: practise near a wall. Kick up so your heels touch lightly, then move one foot at a time away from it.
Cues:
- Fingers spread. Press the fingertips down if you tip over, the heels of the hands if you fall back.
- Split the legs first, then bring them together over your hips.
- Body tight from hands to toes.
Common faults:
- Kicking up too hard.
- Looking too far forward and arching.
Build it with: short, frequent practice, 3–5 small sets on 3 or more days a week.
Safety: learn to turn out (a quarter turn so your feet land beside you) before moving away from the wall.`,
      'first steps': `Standard: kick up, find balance, then take four hand steps before your feet come down.
Cues:
- Lean slightly past your hands so the hips lead and the hands follow.
- Small steps, about half a hand length.
- Keep the arms locked and shoulders pushed tall.
Common faults:
- Taking big, reaching steps.
- Rushing forward because you're falling. Control the lean.
Build it with: walking your hands around a box with your feet on it, and wall walks.
Space: clear the floor in front of you and to both sides.`,
      'walk 5 m': `Standard: 5 m on your hands without a foot touching down.
Cues:
- Keep a steady rhythm of short steps.
- Legs together or slightly bent, but still. Moving legs move your balance.
- Breathe. Holding your breath makes you tire quickly.
Common faults:
- Shoulders sinking as you tire.
- Arching more and more with each step.
Build it with: sets of 2–3 m with full rest, and longer wall holds.`,
      'walk 15 m': `Standard: 15 m on your hands without a foot touching down. 50 ft is a common workout distance.
Cues:
- Start at a pace you could hold for the whole distance.
- Keep pushing tall through the shoulders.
- Pick a spot on the floor just ahead of your hands.
Common faults:
- Speeding up near the end and losing balance.
Build it with: 3–5 walks of 7–8 m with short rest, and stopping each one while it still looks good.`,
    },
    pistol: {
      'single-leg squat to a high box': `Setup: stand on one leg in front of a box, other leg straight out in front, arms forward.
Cues:
- Sit back and down slowly until you touch the box.
- Keep the whole foot flat and the knee in line with the toes.
- Stand up by pushing through the full foot.
Common faults:
- Dropping onto the box for the last part.
- The knee caving in.
Build it with: step-ups and lunges.`,
      'single-leg squat to a low box': `Standard: same as the high box, with the box at 30–40 cm (12–16 in).
Cues:
- Touch the box lightly and stay tight. Don't sit and relax.
- Reach your arms forward as you go down.
- Lower the box a little at a time.
Common faults:
- Heel lifting.
- Rocking forward to get off the box.
Build it with: ankle stretches with the knee pushed past the toes and the heel down.`,
      'counterbalance pistol': `Setup: hold a light plate or kettlebell in both hands, about 2–5 kg (5–10 lb).
Cues:
- Push the weight forward as you lower. It balances your hips going back.
- Go down with control until the hip is below the knee.
- Use a lighter weight each week.
Common faults:
- Falling into the bottom.
- Rounding a lot through the back to keep the leg up.
Tip: a small plate under the heel helps if your ankles are stiff. Remove it over time.`,
      'first pistol — each leg': `Standard: hip crease below the top of the knee, heel down, other foot off the floor the whole time. Stand to full extension before the other foot touches down.
Cues:
- Arms straight out in front.
- Let the knee travel over the toes, with the heel down.
- Squeeze the raised leg to keep it straight.
Common faults:
- Not going low enough.
- Weight moving to the toes.
- The knee caving in, or the raised foot touching the floor.
Build it with: slow lowering on one leg, then standing up on two.`,
      '10 alternating': `Standard: full depth and full standing on every rep, switching legs each time.
Cues:
- Stand tall and switch feet in the same spot.
- Find your balance before the next rep.
- Breathe in on the way down, out as you stand.
Common faults:
- Hopping or stepping between reps.
- Depth getting shorter on the weaker leg.
Build it with: one or two extra reps on the weaker side.`,
      '20 alternating': `Standard: same as the set of 10.
How to build the set:
- Keep an even rhythm, one breath per rep.
- Stay controlled at the bottom. Bouncing is hard on the knees.
Common faults:
- Rushing and losing balance.
Build it with: several sets of 10 with short rest.
Note: add reps gradually, and back off if your knees ache.`,
    },
    rope: {
      'rope pull-to-stand': `Setup: lie on your back with the rope above your chest, heels on the floor.
Cues:
- Keep the body straight like a plank and pull hand over hand to standing.
- Lower yourself back down hand under hand.
- Short pulls, elbows close.
Common faults:
- Bending at the hips.
- Letting the rope slide through your hands.
Build it with: ring rows and strict pull-ups.`,
      'foot lock hold': `Setup: practise sitting on a box first, then hanging from the rope.
Wrap (more secure): the rope goes around one leg and over the top of that foot; the other foot steps on it.
Basket, or J-hook (faster): the rope runs down the outside of one leg and under that foot; the other foot scoops it up and pins it on top.
Cues:
- Pull the rope tight so there's no slack, then pinch the feet together.
- Watch your feet until the lock is set.
- Stand on it and feel most of the weight leave your arms.
Common faults:
- Standing up before the rope is locked.
Safety: use long socks or shin sleeves to avoid rope burn.`,
      'half climb': `Sequence:
- Jump to the rope with your arms long.
- Lean back slightly and pull your knees up toward your elbows.
- Lock the feet, then stand up tall.
- Reach as high as you can and repeat.
Coming down: keep the feet on the rope and lower hand under hand.
Common faults:
- Pulling with the arms instead of standing on the lock.
- Small reaches, which mean more pulls.
Safety: put a mat under the rope and turn back while you still have grip left.`,
      'full climb': `Standard: climb to 4.5 m (15 ft), touch the target, and come down under control. 15 ft is the usual workout height.
Cues:
- High knees and a big stand on every pull. Fewer pulls save your grip.
- Keep the rope close to your body.
- Take one breath at the top before you come down.
Common faults:
- A loose foot lock that slips.
- Sliding down fast and burning your hands or legs.
Safety: never let go to jump down from high up. Save enough grip for the way down.`,
      '3 climbs': `Goal: repeat clean climbs without losing the foot lock.
Cues:
- Use the same number of pulls each time.
- Shake out your hands and breathe between climbs.
- Slow down if the lock starts to slip.
Common faults:
- Rushing the foot lock when tired.
Build it with: 1 climb every 2 minutes, then shorten the rest.`,
      'legless rope climb': `Standard: climb without the feet or legs gripping the rope. You can use your legs on the way down.
Cues:
- Short, quick pulls with the elbows close.
- Keep the knees up or the legs still.
- Bring the hand to shoulder height before reaching again.
Common faults:
- Over-reaching and hanging on a straight arm.
- Starting too fast.
Build it with: legless for the first 2 m, then use your feet. Add height over time. 5–10 strict pull-ups first is a good base.
Safety: get your feet on the rope as soon as your grip fades.`,
    },
    pushup: {
      'elevated push-up': `Setup: hands on a sturdy box or bench, just outside shoulder width, body straight.
Cues:
- Squeeze the thighs, glutes and stomach so you move as one piece.
- Lower until your chest touches the box, then press to straight arms.
- Use a lower box as you get stronger.
Common faults:
- Hips sagging or sticking up.
- Elbows flaring straight out to the sides.`,
      'first strict push-up': `Standard: straight line from head to heels, chest touches the floor, arms fully locked at the top.
Cues:
- Hands just outside the shoulders, elbows pointing back toward the hips.
- Hips and shoulders rise at the same speed.
- Keep the neck neutral, eyes slightly ahead of your hands.
Common faults:
- The "worm": chest up first, hips after.
- Leading with the chin instead of the chest.
Build it with: slow lowering for 3–5 s, and a lower box each week.`,
      'push-up — 10 reps': `Standard: chest to the floor and locked arms on all 10.
How to build the set:
- Brace before the first rep and stay tight between reps.
- Same speed on every rep.
Common faults:
- Range getting shorter near the end.
- Hips dropping as the stomach tires.
Build it with: sets of 3–5 with short rest, and plank holds.`,
      'push-up — 20+ reps': `Standard: chest to the floor and locked arms on every rep.
How to build the set:
- Breathe on every rep: in going down, out going up.
- In workouts, split into small sets early. Push-ups fade suddenly.
Common faults:
- Resting with sagging hips.
- Speeding up and losing depth.
Build it with: several sets at about half your best, through the week.`,
      'ring push-up': `Setup: rings just above the floor, hands on the rings, toes on the floor.
Cues:
- Start with locked arms and still rings.
- Lower the chest between the rings, elbows close.
- Turn the rings out slightly at the top.
- Keep your arms off the straps.
Common faults:
- Rings drifting apart.
- Hips sagging.
Why: it builds the control you need for ring dips. Raise the rings to make it easier.`,
    },
    wallwalk: {
      'inchworm': `Sequence:
- Stand, fold forward and put your hands on the floor.
- Walk the hands out to a plank and do one push-up.
- Walk the hands back to your feet and stand up.
Cues:
- Keep the legs as straight as you can.
- Take small hand steps with a tight stomach.
Common faults:
- Hips swinging from side to side.
- Lower back sagging in the plank.`,
      'plank shoulder taps': `Setup: high plank, hands under the shoulders, feet hip width.
Cues:
- Shift your weight to one arm, then tap the other shoulder.
- Keep the hips level and the supporting arm locked.
- Put your feet on a low box to make it harder.
Common faults:
- Rocking the hips.
- Rushing the taps.
Why: a wall walk is a series of weight shifts from hand to hand.`,
      'partial wall walk': `Sequence:
- Lie face down with your feet by the wall.
- Press up to a plank, then step the feet up the wall.
- Walk the hands in until your body is at about 45 degrees.
- Walk the hands back out and step down to the floor.
Cues:
- Arms locked, shoulders pushing tall.
- Move a hand, then a foot, in small steps.
Common faults:
- Lower back arching.
- Going higher than you can control on the way down.`,
      'chest-to-wall hold': `Setup: walk in until your chest is close to the wall and your hands are about 25 cm (10 in) from it.
Cues:
- Push the floor away and lock the arms.
- Ribs in, glutes tight, toes on the wall.
- Breathe slowly.
Common faults:
- Banana shape, with the belly falling toward the wall.
- Staying so long that you can't walk back out. Leave some strength for the way down.`,
      'first full wall walk': `Standard: start and finish lying down with the chest, thighs and feet on the floor. Walk in until your hands are about 25 cm (10 in) from the wall, then come back the same way.
Cues:
- Keep both hands down until both feet are on the wall.
- Small hand steps near the wall.
- Come down slowly, with the feet on the wall until your hands are back at the start.
Common faults:
- Bending the arms.
- Dropping the feet early on the way down.`,
      'competition standard — 3 reps': `Standard (CrossFit Open 2025, Rx):
- First tape line 60 in (152 cm) from the wall for men, 55 in (139 cm) for women. Second line 10 in (25 cm) from the wall.
- Start and finish lying down, with both hands touching the first line.
- Both hands stay on that line until both feet are on the wall.
- Both hands must touch the 10 in line before you come down.
- Feet stay on the wall until both hands are back on the first line.
Cues:
- Count your hand steps and use the same number each rep.
Common faults:
- Taking a hand off the line too early.
- Turning back before reaching the second line.`,
      'sets of 5': `Standard: full reps with only a short pause on the floor.
How to build the set:
- Pick a pace you could keep for all 5.
- Take one or two breaths on the floor between reps.
- Stay tight near the wall. That's where the back starts to arch.
Common faults:
- Rushing down and landing hard on the feet.
Build it with: 1 rep every 30–45 s, then shorten the rest.`,
    },
  };

  const n = (s) => String(s || '').trim().toLowerCase();
  window.NEXTREP_HOWTO = {
    lookup(skillKey, stageName) {
      const t = LIB[skillKey] && LIB[skillKey][n(stageName)];
      return typeof t === 'string' ? t : '';
    },
  };
})();
