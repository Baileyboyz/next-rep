/* Next Rep — stretches, Pilates, glute and pelvic floor, and resistance band exercises.
 * Data only, added to the movement library. Holds and reps are starting suggestions.
 * Stretch dose: ACSM position stand, Garber et al. 2011
 * (https://journals.lww.com/acsm-msse/fulltext/2011/07000/quantity_and_quality_of_exercise_for_developing.26.aspx).
 */
(function () {
  'use strict';
  const L = window.NEXTREP_LIBRARY; if (!L) return;
  // [key, name, group, also, description, movements, [[stage group, stage, criterion]], how-to]
  const MOVES = [["stneck","Neck side stretch","Stretches: neck and shoulders",[],"Eases the side of the neck.",["Neck side stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Stand or sit tall and tilt one ear toward the shoulder.\nCues:\n- Let the other arm hang heavy.\n- Rest the hand on your head; do not pull.\nCommon faults:\n- Lifting the shoulder.\n- Rolling the head forward.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stcross","Cross-body shoulder stretch","Stretches: neck and shoulders",[],"Back of the shoulder.",["Cross-body shoulder stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: One arm straight across the chest, held by the other forearm.\nCues:\n- Keep the shoulder down.\n- Draw the arm in gently.\nCommon faults:\n- Turning the body to follow the arm.\n- Pressing on the elbow joint.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["sttricep","Overhead triceps stretch","Stretches: neck and shoulders",[],"Back of the upper arm.",["Overhead triceps stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Reach one hand down the back and guide the elbow with the other.\nCues:\n- Ribs down.\n- Head neutral.\nCommon faults:\n- Arching the lower back.\n- Pushing the head forward.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stwrist","Wrist and forearm stretch","Stretches: neck and shoulders",[],"Helpful after hanging and front-rack work.",["Wrist and forearm stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Arm straight ahead, palm up, fingers drawn down with the other hand.\nCues:\n- Keep the elbow straight.\n- Then turn the palm down and repeat the other way.\nCommon faults:\n- Yanking on the fingers.\n- Shrugging.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stneedle","Thread the needle","Stretches: neck and shoulders",[],"Rotation for the upper back and shoulders.",["Thread the needle (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: From hands and knees, slide one arm under the body until the shoulder rests down.\nCues:\n- Keep the hips over the knees.\n- Breathe into the upper back.\nCommon faults:\n- Sitting the hips back.\n- Forcing the neck.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stchest","Chest opener","Stretches: chest and back",[],"Opens the front of the chest.",["Chest opener (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Hands clasped behind your back, arms straight, chest lifted.\nCues:\n- Draw the shoulder blades together.\n- Lift the hands only as far as is comfortable.\nCommon faults:\n- Arching the lower back.\n- Poking the chin forward.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stchild","Child’s pose","Stretches: chest and back",[],"A restful stretch for the back.",["Child’s pose (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Kneel, sit back to the heels and reach the arms forward.\nCues:\n- Let the forehead rest.\n- Breathe slowly into your back.\nCommon faults:\n- Holding tension in the shoulders.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stcatcow","Cat and cow","Stretches: chest and back",[],"Moves the whole spine.",["Cat and cow (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: On hands and knees, round the back up, then let it gently arch.\nCues:\n- Move slowly with your breath.\n- Start the movement from the hips.\nCommon faults:\n- Rushing.\n- Bending the elbows.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stcobra","Cobra stretch","Stretches: chest and back",[],"Stretches the front of the body.",["Cobra stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Lying face down, press up through the hands with the hips on the floor.\nCues:\n- Shoulders away from the ears.\n- Go only as high as feels comfortable.\nCommon faults:\n- Locking the elbows and collapsing into the lower back.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["sttwist","Lying spinal twist","Stretches: chest and back",[],"Gentle rotation lying down.",["Lying spinal twist (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: On your back, arms out, knees dropped to one side.\nCues:\n- Keep both shoulders down.\n- Turn the head the other way if comfortable.\nCommon faults:\n- Forcing the knees to the floor.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stlat","Kneeling lat stretch","Stretches: chest and back",[],"Good after pull-ups.",["Kneeling lat stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Kneeling, walk the hands forward and let the chest sink, hips high.\nCues:\n- Keep the arms long.\n- Press the hands into the floor.\nCommon faults:\n- Sitting back onto the heels.\n- Overarching the lower back.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["sthipflex","Hip flexor stretch","Stretches: hips and glutes",[],"Front of the hip, tight from sitting.",["Hip flexor stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Half kneeling, tuck the pelvis and shift gently forward.\nCues:\n- Squeeze the glute of the back leg.\n- Stay upright.\nCommon faults:\n- Arching the lower back.\n- Letting the front knee cave in.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stpigeon","Pigeon stretch","Stretches: hips and glutes",[],"Deep stretch for the outer hip.",["Pigeon stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Front leg bent across, back leg long behind you.\nCues:\n- Keep the hips level.\n- Put a cushion under the hip if needed.\nCommon faults:\n- Forcing the front shin square.\n- Continuing through knee pain.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stfigure4","Figure-four stretch","Stretches: hips and glutes",[],"Easier on the knees than pigeon.",["Figure-four stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: On your back, ankle over the opposite knee, draw the thigh in.\nCues:\n- Keep head and shoulders relaxed.\n- Flex the crossed foot.\nCommon faults:\n- Lifting the hips off the floor.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stbutterfly","Butterfly stretch","Stretches: hips and glutes",[],"Inner thighs.",["Butterfly stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Seated, soles together, knees relaxed out.\nCues:\n- Sit tall.\n- Hinge forward from the hips for more.\nCommon faults:\n- Bouncing the knees.\n- Rounding hard through the back.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stworld","World’s greatest stretch","Stretches: hips and glutes",[],"Hips and upper back together.",["World’s greatest stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: From a deep lunge, one hand down and the other arm reaching to the ceiling.\nCues:\n- Keep the back leg long.\n- Turn from the upper back.\nCommon faults:\n- Front heel lifting.\n- Twisting from the lower back.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stquad","Standing quad stretch","Stretches: legs",[],"Front of the thigh.",["Standing quad stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Stand on one leg and hold the other ankle behind you.\nCues:\n- Knees together.\n- Hold a wall if you need to.\nCommon faults:\n- Arching the lower back.\n- Letting the knee drift out.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stham","Standing hamstring stretch","Stretches: legs",[],"Back of the thigh.",["Standing hamstring stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Heel forward, leg straight, hinge at the hips with a flat back.\nCues:\n- Push the hips back.\n- Keep the chest long.\nCommon faults:\n- Rounding the back to reach lower.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stfold","Seated forward fold","Stretches: legs",[],"Back of the legs and lower back.",["Seated forward fold (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Sitting with legs straight, fold forward from the hips.\nCues:\n- Soften the knees if needed.\n- Reach long, not down.\nCommon faults:\n- Bouncing.\n- Pulling hard with the arms.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["stcalf","Calf stretch","Stretches: legs",[],"Helps ankle range for squats.",["Calf stretch (seconds)"],[["Start","30 seconds","Hold 30 s on each side"]],"Standard: Hands on a wall, back leg straight with the heel down.\nCues:\n- Point the back toes forward.\n- Then bend the back knee slightly for the lower calf.\nCommon faults:\n- Back heel lifting.\n- Foot turned out.\nDose: hold 10 to 30 seconds and repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing, and stop if it hurts."],["pihalfroll","Half roll-back","Pilates",[],"Learn to curl the spine with control.",["Half roll-back"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Seated with knees bent, curl halfway back and return.\nCues:\n- Scoop the stomach in.\n- Keep the feet down.\nCommon faults:\n- Dropping back with a flat spine.\n- Shoulders hunching."],["pihundred","The hundred","Pilates",[],"The classic Pilates warm-up for the middle.",["The hundred"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Head and shoulders curled up, arms pumping in small beats by your sides.\nCues:\n- Breathe in for five beats, out for five.\n- Lower back stays heavy. Put the feet down if it lifts.\nCommon faults:\n- Straining the neck.\n- Holding your breath."],["pirollup","Roll-up","Pilates",[],"Full curl up from lying to reaching forward.",["Roll-up"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Peel up one vertebra at a time, then roll back down.\nCues:\n- Move slowly.\n- Bend the knees if you need help.\nCommon faults:\n- Jerking up with momentum.\n- Heels lifting."],["pilegcircle","Single-leg circle","Pilates",[],"Hip control with a steady middle.",["Single-leg circle"],[["Start","8 controlled reps","8 slow reps"]],"Standard: On your back, one leg to the ceiling drawing small circles.\nCues:\n- Keep the hips still.\n- Change direction halfway.\nCommon faults:\n- Hips rocking.\n- Circles too big."],["pirollball","Rolling like a ball","Pilates",[],"Balance and control.",["Rolling like a ball"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Curled tight, roll back to the shoulder blades and up again.\nCues:\n- Keep the same shape.\n- Do not roll onto the neck.\nCommon faults:\n- Kicking the legs to get up."],["pisinglestr","Single-leg stretch","Pilates",[],"Alternating legs with the upper body lifted.",["Single-leg stretch"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Draw one knee in while the other leg reaches long, then change.\nCues:\n- Elbows wide.\n- Raise the long leg higher if the back lifts.\nCommon faults:\n- Rocking side to side.\n- Pulling on the neck."],["pidoublestr","Double-leg stretch","Pilates",[],"Arms and legs reach away together.",["Double-leg stretch"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Reach long with arms and legs, then circle back in.\nCues:\n- Lower back stays down.\n- Keep the chin off the chest.\nCommon faults:\n- Dropping the legs too low."],["piscissors","Scissors","Pilates",[],"Legs switching like scissors.",["Scissors"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Hold one straight leg while the other hovers, then switch.\nCues:\n- Two small pulses, then change.\n- Keep the shoulders down.\nCommon faults:\n- Bending the knees sharply.\n- Bouncing."],["picriss","Criss-cross","Pilates",[],"Rotation for the waist.",["Criss-cross"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Turn the chest toward the opposite knee, alternating.\nCues:\n- Rotate the ribs, not just the elbow.\n- Slow is harder.\nCommon faults:\n- Pulling the head.\n- Hips rolling."],["pispine","Spine stretch forward","Pilates",[],"Lengthens the back.",["Spine stretch forward"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Sit tall, then curl forward and restack.\nCues:\n- Imagine peeling away from a wall.\n- Arms stay level.\nCommon faults:\n- Folding from the hips with a flat back."],["pisaw","Saw","Pilates",[],"Twist and reach.",["Saw"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Legs wide, turn and reach the hand past the opposite foot.\nCues:\n- Both hips stay down.\n- Breathe out as you reach.\nCommon faults:\n- Knees rolling in."],["piswan","Swan prep","Pilates",[],"Gentle back extension for posture.",["Swan prep"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Face down on your forearms, lift the chest and lower.\nCues:\n- Draw the stomach away from the floor.\n- Look slightly down and forward.\nCommon faults:\n- Throwing the head back."],["piswim","Swimming","Pilates",[],"Alternate arm and leg lifts lying face down.",["Swimming"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Raise opposite arm and leg, then switch in small beats.\nCues:\n- Reach long rather than high.\n- Keep the neck in line.\nCommon faults:\n- Holding your breath.\n- Bending the knees."],["pisidekick","Side-lying leg lift","Pilates",[],"Outer hip strength.",["Side-lying leg lift"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Lying on your side in one line, lift the top leg and lower slowly.\nCues:\n- Toes forward or slightly down.\n- Keep the waist lifted.\nCommon faults:\n- Rolling backward.\n- Swinging the leg."],["piteaser","Teaser","Pilates",[],"The advanced Pilates balance.",["Teaser"],[["Start","8 controlled reps","8 slow reps"]],"Standard: Balance on the sit bones in a V shape, then roll down with control.\nCues:\n- Bend the knees to make it easier.\n- Reach the arms level with the legs.\nCommon faults:\n- Collapsing in the lower back."],["clamshell","Clamshell","Glutes and pelvic floor",[],"Outer hip strength.",["Clamshell"],[["Start","10 controlled","10 slow reps"]],"Standard: On your side with knees bent, open the top knee with the feet together.\nCues:\n- Keep the hips stacked.\n- Pause at the top.\nCommon faults:\n- Rolling the hips back."],["firehydrant","Fire hydrant","Glutes and pelvic floor",[],"Side glute on hands and knees.",["Fire hydrant"],[["Start","10 controlled","10 slow reps"]],"Standard: Lift a bent leg out to the side and lower.\nCues:\n- Keep the back still.\n- Move slowly.\nCommon faults:\n- Leaning to the other side."],["donkeykick","Donkey kick","Glutes and pelvic floor",[],"Glutes on hands and knees.",["Donkey kick"],[["Start","10 controlled","10 slow reps"]],"Standard: Press one bent leg back and up until the thigh is level.\nCues:\n- Squeeze at the top.\n- Ribs down.\nCommon faults:\n- Arching the lower back to get higher."],["pelvicfloor","Pelvic floor squeeze","Glutes and pelvic floor",[],"Strengthens the muscles that support bladder and core.",["Pelvic floor squeeze (seconds)"],[["Start","10 controlled","Hold 5 s, 10 times"]],"Standard: Lie relaxed and gently draw the pelvic floor up and in, then let go fully.\nCues:\n- Breathe normally throughout.\n- Rest as long as you hold.\nCommon faults:\n- Holding your breath.\n- Squeezing glutes or thighs instead."],["pelvictilt","Pelvic tilt","Glutes and pelvic floor",[],"Small, gentle control for the middle.",["Pelvic tilt"],[["Start","10 controlled","10 slow reps"]],"Standard: On your back with knees bent, rock the pelvis to flatten the lower back, then release.\nCues:\n- Breathe out as you tilt.\n- Keep it small.\nCommon faults:\n- Pushing hard through the feet."],["breathing","360 breathing","Glutes and pelvic floor",[],"Calm breathing that connects the core and pelvic floor.",["360 breathing"],[["Start","10 controlled","10 slow reps"]],"Standard: One hand on the chest, one on the belly. Breathe wide into the ribs.\nCues:\n- Long, slow breaths out.\n- Shoulders stay relaxed.\nCommon faults:\n- Lifting the chest and shoulders only."],["heelslide","Heel slide","Glutes and pelvic floor",[],"Gentle core control.",["Heel slide"],[["Start","10 controlled","10 slow reps"]],"Standard: Slide one heel out and back while the middle stays still. Alternate.\nCues:\n- Breathe out as the leg moves.\n- Lower back stays steady.\nCommon faults:\n- Back arching as the leg extends."],["pogohop","Pogo hop","Glutes and pelvic floor",[],"Small hops that load the bones and ankles.",["Pogo hop"],[["Start","10 controlled","10 slow reps"]],"Standard: Bounce lightly on the balls of the feet with legs almost straight.\nCues:\n- Land quietly.\n- Stop if anything hurts or you leak.\nCommon faults:\n- Landing flat-footed.\n- Knees caving in."],["bdpull","Band pull-apart","Resistance bands",[],"Upper back and posture.",["Band pull-apart"],[["Start","12 controlled reps","12 reps"]],"Standard: Arms straight ahead, pull the band apart to the chest.\nCues:\n- Shoulders down.\n- Return slowly.\nCommon faults:\n- Bending the elbows.\n- Ribs flaring.\nBand: pick one you can control for every rep, and check it for splits first."],["bdrow","Seated band row","Resistance bands",[],"A pull you can do anywhere.",["Seated band row"],[["Start","12 controlled reps","12 reps"]],"Standard: Band around the feet, pull the hands to the ribs.\nCues:\n- Sit tall.\n- Squeeze the shoulder blades.\nCommon faults:\n- Leaning back to pull.\nBand: pick one you can control for every rep, and check it for splits first."],["bdface","Band face pull","Resistance bands",[],"Shoulder health.",["Band face pull"],[["Start","12 controlled reps","12 reps"]],"Standard: Band anchored at face height, pull toward the face with elbows high.\nCues:\n- Check the anchor before pulling.\n- Thumbs back.\nCommon faults:\n- Elbows dropping.\nBand: pick one you can control for every rep, and check it for splits first."],["bdpress","Band chest press","Resistance bands",[],"A press without weights.",["Band chest press"],[["Start","12 controlled reps","12 reps"]],"Standard: Band behind the upper back, press both hands forward.\nCues:\n- Stay braced.\n- Control the way back.\nCommon faults:\n- Shrugging.\n- Band sliding up to the neck.\nBand: pick one you can control for every rep, and check it for splits first."],["bdohp","Band overhead press","Resistance bands",[],"Shoulder strength.",["Band overhead press"],[["Start","12 controlled reps","12 reps"]],"Standard: Stand on the band and press the hands overhead.\nCues:\n- Squeeze the glutes.\n- Finish with arms by the ears.\nCommon faults:\n- Arching the lower back.\nBand: pick one you can control for every rep, and check it for splits first."],["bdsquat","Band squat","Resistance bands",[],"Squat with added tension.",["Band squat"],[["Start","12 controlled reps","12 reps"]],"Standard: Stand on the band, hold it at the shoulders and squat.\nCues:\n- Chest up.\n- Knees over toes.\nCommon faults:\n- Heels lifting.\nBand: pick one you can control for every rep, and check it for splits first."],["bddead","Band deadlift","Resistance bands",[],"The hip hinge with a band.",["Band deadlift"],[["Start","12 controlled reps","12 reps"]],"Standard: Stand on the band and stand tall from a flat-backed hinge.\nCues:\n- Hips back, then forward.\n- Arms stay straight.\nCommon faults:\n- Squatting it instead.\n- Rounding the back.\nBand: pick one you can control for every rep, and check it for splits first."],["bdwalk","Lateral band walk","Resistance bands",[],"Side glutes. Count steps each way.",["Lateral band walk"],[["Start","12 controlled reps","12 reps"]],"Standard: Band above the knees, step sideways in a half squat.\nCues:\n- Stay low.\n- Keep tension on the band.\nCommon faults:\n- Knees caving in.\n- Feet touching.\nBand: pick one you can control for every rep, and check it for splits first."],["bdcurl","Band biceps curl","Resistance bands",[],"Arm strength.",["Band biceps curl"],[["Start","12 controlled reps","12 reps"]],"Standard: Stand on the band and curl the hands to the shoulders.\nCues:\n- Elbows by your sides.\nCommon faults:\n- Swinging the body.\nBand: pick one you can control for every rep, and check it for splits first."],["bdtri","Band triceps extension","Resistance bands",[],"Back of the arms.",["Band triceps extension"],[["Start","12 controlled reps","12 reps"]],"Standard: Band under the back foot, straighten the arms overhead.\nCues:\n- Elbows point forward.\n- Ribs down.\nCommon faults:\n- Elbows flaring wide.\nBand: pick one you can control for every rep, and check it for splits first."]];
  L.MUSCLES = {"stneck":[["traps"],[]],"stcross":[["reardelts"],["upperback"]],"sttricep":[["triceps"],["lats","shoulders"]],"stwrist":[["forearms"],[]],"stneedle":[["upperback","reardelts"],["obliques"]],"stchest":[["chest"],["shoulders","biceps"]],"stchild":[["lats","lowerback"],["shoulders","glutes"]],"stcatcow":[["lowerback","upperback"],["abs"]],"stcobra":[["abs"],["chest","lowerback"]],"sttwist":[["lowerback","obliques"],["glutes","chest"]],"stlat":[["lats"],["upperback","shoulders","triceps"]],"sthipflex":[["quads"],["glutes","abs"]],"stpigeon":[["glutes"],["adductors","quads"]],"stfigure4":[["glutes"],["lowerback"]],"stbutterfly":[["adductors"],["glutes","lowerback"]],"stworld":[["quads","glutes"],["hamstrings","upperback","adductors"]],"stquad":[["quads"],["abs"]],"stham":[["hamstrings"],["calves","lowerback"]],"stfold":[["hamstrings","lowerback"],["calves"]],"stcalf":[["calves"],[]],"pihalfroll":[["abs"],["quads"]],"pihundred":[["abs"],["quads","shoulders"]],"pirollup":[["abs"],["hamstrings"]],"pilegcircle":[["abs","quads"],["adductors","glutes"]],"pirollball":[["abs"],["lowerback"]],"pisinglestr":[["abs"],["quads"]],"pidoublestr":[["abs"],["quads","shoulders"]],"piscissors":[["abs"],["hamstrings","quads"]],"picriss":[["obliques","abs"],["quads"]],"pispine":[["lowerback","upperback"],["hamstrings","abs"]],"pisaw":[["obliques","hamstrings"],["lowerback","adductors"]],"piswan":[["lowerback","upperback"],["glutes","triceps"]],"piswim":[["lowerback","glutes"],["upperback","hamstrings","shoulders"]],"pisidekick":[["glutes"],["adductors","obliques"]],"piteaser":[["abs"],["quads","lowerback"]],"clamshell":[["glutes"],["adductors"]],"firehydrant":[["glutes"],["abs"]],"donkeykick":[["glutes"],["hamstrings","lowerback"]],"pelvicfloor":[["abs"],["glutes"]],"pelvictilt":[["abs"],["lowerback","glutes"]],"breathing":[["abs"],["obliques"]],"heelslide":[["abs"],["quads"]],"pogohop":[["calves"],["quads","glutes"]],"bdpull":[["reardelts","upperback"],["traps"]],"bdrow":[["upperback","lats"],["biceps"]],"bdface":[["reardelts","upperback"],["traps"]],"bdpress":[["chest"],["triceps","shoulders"]],"bdohp":[["shoulders"],["triceps","abs"]],"bdsquat":[["quads","glutes"],["adductors","abs"]],"bddead":[["hamstrings","glutes"],["lowerback","forearms"]],"bdwalk":[["glutes"],["quads","adductors"]],"bdcurl":[["biceps"],["forearms"]],"bdtri":[["triceps"],["shoulders","abs"]]};
  Object.assign(L, {"STRETCHES":["stneck","stcross","sttricep","stwrist","stneedle","stchest","stchild","stcatcow","stcobra","sttwist","stlat","sthipflex","stpigeon","stfigure4","stbutterfly","stworld","stquad","stham","stfold","stcalf"],"PILATES":["pihalfroll","pihundred","pirollup","pilegcircle","pirollball","pisinglestr","pidoublestr","piscissors","picriss","pispine","pisaw","piswan","piswim","pisidekick","piteaser"],"BANDS":["bdpull","bdrow","bdface","bdpress","bdohp","bdsquat","bddead","bdwalk","bdcurl","bdtri"],"CORE":["clamshell","firehydrant","donkeykick","pelvicfloor","pelvictilt","breathing","heelslide","pogohop"]});
  L.SKILLS.push(...MOVES);
  // Stretches have their own tab; the rest are body exercises.
  L.BODYWEIGHT.push(...L.PILATES, ...L.CORE, ...L.BANDS);
  L.EQUIPMENT.push(...L.BANDS);
})();

/* Moving warm-up drills, mainly for running. */
(function () {
  'use strict';
  const L = window.NEXTREP_LIBRARY; if (!L) return;
  // [key, name, description, standard, cue, cue, fault, primary, secondary]
  [
    ['legswingf', 'Leg swing, front to back', 'Loosens the front and back of the hips.', 'Stand tall on one leg, holding a wall if you like, and swing the other leg forwards and back.', 'Start small and let the swing grow.', 'Keep your upper body upright.', 'Forcing the leg high or arching the back.', 'hamstrings quads', 'glutes abs'],
    ['legswings', 'Leg swing, side to side', 'Loosens the inner thighs and outer hips.', 'Face a wall or stand tall on one leg and swing the other leg out to the side and back across your body.', 'Swing from the hip.', 'Keep your hips facing forwards.', 'Twisting the body to get higher.', 'adductors glutes', 'abs'],
    ['hipcircle', 'Hip circle', 'Gentle circles to free the hips and lower back.', 'With hands on hips and feet shoulder-width apart, draw slow circles with your hips, changing direction halfway.', 'Keep the knees soft.', 'Make the circles as big as is comfortable.', 'Rushing the circles.', 'glutes lowerback', 'abs obliques'],
    ['anklecircle', 'Ankle circle', 'Readies the ankles for landing.', 'Lift one foot and roll the ankle in slow circles, changing direction halfway.', 'Move only the foot and ankle.', 'Hold a wall if you need to.', 'Swinging the whole leg.', 'calves', ''],
    ['buttkicks', 'Butt kicks', 'Running on the spot, heels to the seat.', 'Jog on the spot, bringing each heel up towards your buttocks.', 'Keep the knees pointing down.', 'Stay light on the balls of your feet.', 'Leaning forwards from the hips.', 'hamstrings', 'quads calves glutes'],
  ].forEach(([key, name, about, standard, cueA, cueB, fault, primary, secondary]) => {
    L.SKILLS.push([key, name, 'Jumping and conditioning', [], about, [name], [['Start', '30 seconds', 'Easy and controlled']], `Standard: ${standard}\nCues:\n- ${cueA}\n- ${cueB}\nCommon faults:\n- ${fault}`]);
    L.MUSCLES[key] = [primary.split(' '), secondary ? secondary.split(' ') : []];
    L.BODYWEIGHT.push(key);
  });
})();

/* Ready-made stretch routines: [key, sets, seconds, note]. Starting suggestions only. */
window.NEXTREP_STRETCH_SETS = (function () {
  const make = (id, title, why, keys) => ({ id, title, why, rows: keys.split(' ').map((k) => [k.replace('*', ''), 2, 30, k.endsWith('*') ? 'each side' : '']) });
  const CLASSICS = [
    make('st-daily', 'Daily flexibility', 'A short all-over routine to keep your range.', 'stcatcow stworld* sthipflex* stham* stchest stchild'),
    make('st-morning', 'Morning wake-up', 'Gentle movement to start the day.', 'stcatcow stneck* stcross* stchest stworld*'),
    make('st-run', 'After running', 'Calves, thighs and hips while you are still warm.', 'stcalf* stham* stquad* sthipflex* stfigure4*'),
    make('st-upper', 'After upper body', 'Chest, back, shoulders and wrists.', 'stchest stlat stcross* sttricep* stwrist*'),
    make('st-lower', 'After lower body', 'Thighs, hips and inner thighs.', 'stquad* stham* sthipflex* stpigeon* stbutterfly'),
    make('st-desk', 'Desk relief for neck and hips', 'For long spells of sitting.', 'stneck* stchest sthipflex* stfigure4* stneedle*'),
    make('st-evening', 'Evening wind-down', 'Slow, relaxed holds before bed. Breathe out long.', 'stchild sttwist* stfigure4* stfold stbutterfly'),
  ];

  /* Warm-ups: moving drills, done for time, before a run or a workout. */
  // 'key:seconds:sets', with * for each side.
  const warm = (id, title, why, list) => ({ id, title, why, warm: true, timed: true, rows: list.split(' ').map((t) => { const [k, secs, sets] = t.split(':'); return [k.replace('*', ''), Number(sets), Number(secs), k.endsWith('*') ? 'each side' : '']; }) });
  const WARMUPS = [
    warm('st-w-run', 'Before a run', 'Loosen the hips, knees and ankles, then raise your heart rate.', 'jumpingjack:40:1 hipcircle:30:1 legswingf*:30:1 legswings*:30:1 anklecircle*:20:1 calfraise:30:1 glutebridge:30:1 stworld*:30:1 lunge:40:1 highknees:30:1 buttkicks:30:1'),
    warm('st-w-any', 'Before any workout', 'A short all-over warm-up.', 'jumpingjack:40:2 stcatcow:30:1 hipcircle:30:1 legswingf*:30:1 inchworm:40:1 airsquat:30:2 stworld*:30:1 highknees:30:1'),
    warm('st-w-upper', 'Before upper body', 'Shoulders, upper back and trunk.', 'jumpingjack:40:2 stcatcow:30:1 inchworm:40:2 birddog:30:2 shouldertap:30:2'),
    warm('st-w-lower', 'Before lower body', 'Hips, knees and ankles.', 'jumpingjack:40:1 hipcircle:30:1 legswingf*:30:1 legswings*:30:1 glutebridge:30:2 airsquat:30:2 calfraise:30:1 stworld*:30:1 lunge:40:1'),
  ];

  /* Sessions by level and length: static holds, fitted to the time. */
  const LEVELS = [['b', 'Beginner'], ['i', 'Intermediate'], ['a', 'Advanced']];
  const LENGTHS = [15, 30, 45, 60];
  const HOLD = { b: 30, i: 45, a: 60 };
  const SIDED = 'stneck stcross sttricep stwrist stneedle sthipflex stpigeon stfigure4 stworld stquad stham stcalf sttwist'.split(' ');
  const SHORT = 'stcatcow stneck stchest stcross sthipflex stham stfigure4 stchild'.split(' ');
  const MEDIUM = 'stcatcow stneck stchest stcross sttricep stlat sthipflex stquad stham stcalf stfigure4 sttwist stbutterfly stchild'.split(' ');
  const FULL = 'stcatcow stworld stneck stcross sttricep stwrist stneedle stchest stlat stcobra sthipflex stquad stham stcalf stpigeon stfigure4 stbutterfly stfold sttwist stchild'.split(' ');
  const GENTLE = FULL.filter((k) => k !== 'stpigeon' && k !== 'stworld'); // harder ones left out for beginners
  const TITLES = {
    b: ['Gentle reset', 'Easy full body', 'Slow and steady', 'Long unwind'],
    i: ['Quick mobility', 'Full-body flexibility', 'Head to toe', 'Long mobility'],
    a: ['Deep reset', 'Deep full body', 'Deep head to toe', 'Deep long session'],
  };
  const build = (level, minutes) => {
    const i = LENGTHS.indexOf(minutes); const secs = HOLD[level];
    const keys = [SHORT, MEDIUM, level === 'b' ? GENTLE : FULL, level === 'b' ? GENTLE : FULL][i].slice();
    const cost = (k) => (secs + 10) * (SIDED.includes(k) ? 2 : 1); // 10 seconds to change over
    const sets = keys.map(() => 1); const room = minutes * 60 + 30;
    let used = keys.reduce((n, k) => n + cost(k), 0);
    // Add one hold at a time, to the stretch with the fewest, while it still fits.
    for (;;) {
      let next = -1;
      sets.forEach((n, j) => { if (n < 6 && used + cost(keys[j]) <= room && (next < 0 || n < sets[next])) next = j; });
      if (next < 0) break;
      sets[next] += 1; used += cost(keys[next]);
    }
    const rows = keys.map((k, j) => [k, sets[j], secs, SIDED.includes(k) ? 'each side' : '']);
    return { id: `st-s-${level}${minutes}`, level, length: minutes, title: TITLES[level][i], why: `${secs}-second holds. Ease in and breathe slowly.`, rows };
  };
  const SESSIONS = LEVELS.flatMap(([l]) => LENGTHS.map((n) => build(l, n)));
  /* Swap choices: movements for a similar area, in the order they are offered. */
  const alts = (text) => Object.fromEntries(text.split('|').map((t) => { const [k, ...rest] = t.split(' '); return [k, rest]; }));
  const SWAPS = alts('stcatcow stchild stcobra sttwist|stworld sthipflex stham stfigure4|stneck stcross stneedle stchest|stcross stneedle sttricep stchest|sttricep stlat stcross|stwrist sttricep stcross|stneedle sttwist stcross stchild|stchest stcobra stlat|stlat stchild sttricep|stcobra stcatcow stchest|sthipflex stquad stworld|stquad sthipflex stworld|stham stfold stcalf|stcalf stham stfold|stpigeon stfigure4 stbutterfly|stfigure4 stpigeon sttwist stbutterfly|stbutterfly stfigure4 stpigeon|stfold stham stchild|sttwist stneedle stfigure4 stcatcow|stchild stcatcow stfold stlat');
  const WARMSWAPS = alts('jumpingjack highknees buttkicks inchworm birddog|highknees buttkicks jumpingjack mountainclimber|buttkicks highknees jumpingjack|lunge airsquat legswingf stworld glutebridge|legswingf legswings lunge stworld|legswings legswingf hipcircle lunge|hipcircle legswings stworld glutebridge|anklecircle calfraise jumpingjack|calfraise anklecircle jumpingjack|glutebridge birddog airsquat|stworld lunge inchworm legswingf|stcatcow birddog inchworm|inchworm stcatcow birddog stworld|airsquat glutebridge lunge|birddog deadbug stcatcow|shouldertap birddog inchworm');
  const WARMSIDED = ['stworld', 'legswingf', 'legswings', 'anklecircle'];
  window.NEXTREP_STRETCH_PLAN = { CLASSICS, WARMUPS, SESSIONS, LEVELS, LENGTHS, SIDED, SWAPS, WARMSWAPS, WARMSIDED };
  return [...WARMUPS, ...SESSIONS, ...CLASSICS];
}());

/* The rest of the classic mat repertoire, and ready-made Pilates sessions. Starting suggestions only. */
(function () {
  'use strict';
  const L = window.NEXTREP_LIBRARY; if (!L) return;
  // [key, name, description, standard, cue, cue, fault, primary, secondary]
  [
    ['pirollover', 'Roll-over', 'Legs travel overhead with control.', 'Lying on your back, lift both legs and carry them over your head, then roll down slowly.', 'Press your arms into the floor.', 'Keep the weight on your shoulders, not your neck.', 'Swinging the legs over.', 'abs', 'lowerback'],
    ['piopenrocker', 'Open-leg rocker', 'Balance and rock with legs wide.', 'Holding your ankles with legs in a V, rock back to the shoulder blades and return to balance.', 'Keep the arms long.', 'Stay rounded in the lower back.', 'Rolling onto the neck.', 'abs', 'hamstrings'],
    ['picorkscrew', 'Corkscrew', 'Legs circle together over a steady middle.', 'On your back with legs to the ceiling, draw a small circle with both legs, then reverse.', 'Start with small circles.', 'Keep the hips and shoulders down.', 'Arching the lower back.', 'abs', 'obliques adductors'],
    ['pisinglekick', 'Single-leg kick', 'Back of the thigh, lying face down.', 'Propped on your forearms, kick one heel twice toward your seat, then switch.', 'Lift your stomach away from the floor.', 'Press the hips down.', 'Sinking into the shoulders.', 'hamstrings', 'glutes lowerback'],
    ['pidoublekick', 'Double-leg kick', 'Kick, then lift the chest.', 'Face down with hands clasped on your back, kick both heels three times, then reach back and lift the chest.', 'Keep the knees together.', 'Lift only as far as is comfortable.', 'Lifting the hips to kick.', 'hamstrings lowerback', 'glutes upperback'],
    ['pineckpull', 'Neck pull', 'A harder roll-up with hands behind the head.', 'With legs straight and hands behind your head, roll down and up one bone at a time.', 'Keep the elbows wide.', 'Press the heels away.', 'Pulling on the neck.', 'abs', 'lowerback'],
    ['pihighscissors', 'High scissors', 'Legs split with the hips lifted.', 'Supporting your hips with your hands, split the legs wide and switch.', 'Keep the weight on your shoulders and elbows.', 'Move the legs equally.', 'Putting weight into the neck.', 'abs', 'hamstrings quads'],
    ['pibicycle', 'Pilates bicycle', 'Pedal with the hips lifted.', 'Supporting your hips with your hands, pedal slowly in one direction, then reverse.', 'Make the circles long.', 'Keep the hips still.', 'Putting weight into the neck.', 'abs', 'hamstrings quads'],
    ['pishoulderbridge', 'Shoulder bridge', 'Bridge with one leg lifting.', 'Lift your hips, raise one straight leg, lower and lift it, then switch.', 'Press through the standing foot.', 'Keep the hips level.', 'Letting one hip drop.', 'glutes hamstrings', 'abs lowerback'],
    ['pispinetwist', 'Spine twist', 'Seated rotation, sitting tall.', 'Sitting tall with arms wide, turn the ribs to one side and return.', 'Grow taller as you turn.', 'Bend the knees if you cannot sit upright.', 'Turning only the arms.', 'obliques', 'upperback abs'],
    ['pijackknife', 'Jackknife', 'Legs reach up from the shoulders.', 'Take the legs overhead, reach them toward the ceiling, then roll down slowly.', 'Press the arms down.', 'Stay on the shoulders, not the neck.', 'Kicking up with momentum.', 'abs', 'glutes triceps'],
    ['pihiptwist', 'Hip twist', 'Leg circles while leaning on your hands.', 'Leaning on straight arms with legs raised, circle both legs one way, then the other.', 'Keep the chest lifted.', 'Bend the knees to make it easier.', 'Sinking into the shoulders.', 'abs', 'obliques quads'],
    ['pilegpullfront', 'Leg pull front', 'A plank with a leg lift.', 'In a straight-arm plank, lift one leg a little and lower, then switch.', 'Keep a straight line from head to heel.', 'Push the floor away.', 'Hips rolling to one side.', 'abs', 'glutes shoulders'],
    ['pilegpullback', 'Leg pull back', 'A face-up plank with a leg lift.', 'Hands behind you and hips high, lift one straight leg, lower, then switch.', 'Open the chest.', 'Keep the hips up.', 'Hips sagging.', 'glutes hamstrings', 'triceps abs'],
    ['pikneelkick', 'Kneeling side kick', 'Side kick balanced on one knee.', 'On one knee and one hand, swing the free leg forward and back at hip height.', 'Keep the hips stacked.', 'Stay long through the waist.', 'Rocking the body with the leg.', 'glutes', 'obliques shoulders'],
    ['pisidebend', 'Pilates side bend', 'A side plank that arches up.', 'From sitting on one hip, lift into a side arch with the top arm overhead, then lower.', 'Press down through the hand.', 'Bend the bottom knee to make it easier.', 'Letting the shoulder collapse.', 'obliques', 'shoulders abs'],
    ['piboomerang', 'Boomerang', 'A flowing roll, cross and balance.', 'Roll back with legs crossed overhead, switch the cross, return to a V balance with hands clasped behind.', 'Learn the roll-over and teaser first.', 'Keep it slow.', 'Rushing on momentum.', 'abs', 'quads shoulders'],
    ['piseal', 'Seal', 'A playful rocking balance.', 'Holding your ankles from inside the legs, clap the feet, roll back and return.', 'Stay round.', 'Stop at the shoulder blades.', 'Rolling onto the neck.', 'abs', 'adductors'],
    ['picrab', 'Crab', 'Advanced rolling with legs crossed.', 'Holding your feet with legs crossed, roll back and up, changing the cross.', 'Keep very little weight on the head.', 'Skip it if your neck objects.', 'Dropping onto the head.', 'abs', 'quads'],
    ['pirocking', 'Rocking', 'A bow shape that rocks.', 'Face down holding your ankles, lift chest and thighs and rock gently.', 'Press the feet into the hands.', 'Keep the knees close.', 'Jerking the neck to start.', 'lowerback glutes', 'quads upperback'],
    ['pibalance', 'Control balance', 'Advanced balance on the shoulders.', 'On your shoulders, hold one ankle behind your head with the other leg to the ceiling, then switch.', 'Learn the roll-over first.', 'Keep the weight off the neck.', 'Twisting the head.', 'abs', 'hamstrings glutes'],
    ['pipushup', 'Pilates push-up', 'A narrow push-up.', 'From a plank, bend the elbows close to the ribs and press back up.', 'Keep one straight line.', 'Drop to the knees to make it easier.', 'Elbows flaring out.', 'triceps chest', 'abs shoulders'],
  ].forEach(([key, name, about, standard, cueA, cueB, fault, primary, secondary]) => {
    L.SKILLS.push([key, name, 'Pilates', [], about, [name], [['Start', '5 controlled reps', '5 slow reps']], `Standard: ${standard}\nCues:\n- ${cueA}\n- ${cueB}\nCommon faults:\n- ${fault}`]);
    L.MUSCLES[key] = [primary.split(' '), secondary.split(' ')];
    L.PILATES.push(key); L.BODYWEIGHT.push(key);
  });
})();

/* Ring, ball and band movements. */
(function () {
  const L = window.NEXTREP_LIBRARY;
  [
    ['pirgbridge', 'Ring bridge', 'Glutes and inner thighs together.', 'Ring between the knees, lift the hips to a straight line and lower slowly.', 'Squeeze the ring gently as you lift.', 'Press evenly through both feet.', 'Arching the lower back to get higher.', 'glutes adductors', 'hamstrings abs'],
    ['pirghundred', 'Ring hundred', 'The hundred with the ring between the ankles.', 'Head and shoulders curled up, arms beating by your sides, ring held between the ankles.', 'Keep a steady squeeze.', 'Bend the knees or put the feet down if the back lifts.', 'Straining the neck.', 'abs', 'adductors quads'],
    ['pirgrollup', 'Ring roll-up', 'The roll-up with the ring in your hands.', 'Peel up and reach forward holding the ring, then roll down one vertebra at a time.', 'Press lightly on the pads.', 'Bend the knees if you need help.', 'Jerking up with momentum.', 'abs', 'hamstrings chest'],
    ['pirgpress', 'Ring chest press', 'Wakes up the chest and arms.', 'Sit tall, ring at chest height, press the palms into the pads and release slowly.', 'Elbows soft and wide.', 'Breathe out as you press.', 'Shoulders creeping up.', 'chest', 'biceps shoulders'],
    ['pirgoverhead', 'Ring overhead press', 'Shoulders and upper back.', 'Sit tall with the ring overhead, press the pads in and release.', 'Keep the ribs down.', 'Arms slightly forward of the ears is fine.', 'Arching the lower back.', 'shoulders', 'chest traps'],
    ['pirgsidepress', 'Ring side-lying press', 'Inner and outer thighs.', 'Lie on your side with the ring between the ankles, press down with the top leg and release.', 'Stay in one long line.', 'Keep the hips stacked.', 'Rolling backward.', 'adductors', 'glutes obliques'],
    ['pirgstretch', 'Ring single-leg stretch', 'Alternating legs with the ring held high.', 'Curled up, ring between the palms, draw one knee in as the other leg reaches long, then change.', 'Keep the ring still.', 'Raise the long leg higher if the back lifts.', 'Rocking side to side.', 'abs', 'quads shoulders'],
    ['pirgteaser', 'Ring teaser', 'The teaser with the ring in your hands.', 'Balance in a V with the arms reaching forward holding the ring, then roll down with control.', 'Bend the knees to make it easier.', 'Lift from the middle, not the neck.', 'Collapsing in the lower back.', 'abs', 'quads adductors'],
    ['piblcurl', 'Ball roll-back', 'A supported way to curl the spine.', 'Ball behind the lower back, knees bent, curl back over it and return.', 'Scoop the stomach in.', 'Go only as far as you can control.', 'Dropping back with a flat spine.', 'abs', 'quads'],
    ['piblbridge', 'Ball bridge', 'Glutes and inner thighs together.', 'Ball between the knees, lift the hips to a straight line and lower slowly.', 'Keep a gentle squeeze.', 'Roll down one vertebra at a time.', 'Letting the ball slip as the knees open.', 'glutes adductors', 'hamstrings abs'],
    ['piblchest', 'Ball chest curl', 'A supported curl for the middle.', 'Ball under the shoulder blades, hands behind the head, curl up and lower.', 'Elbows stay wide.', 'Breathe out as you lift.', 'Pulling on the neck.', 'abs', 'obliques'],
    ['pibltoetap', 'Ball toe taps', 'Deep control with the hips on the ball.', 'Ball under the hips, lower one bent leg to tap the floor, return and switch.', 'Keep the hips quiet on the ball.', 'Move from the hip, knee stays bent.', 'Back arching as the foot lowers.', 'abs', 'quads'],
    ['pibltwist', 'Ball twist', 'Rotation for the waist.', 'Lean back a little holding the ball and turn the chest to one side, then the other.', 'Turn from the ribs.', 'Sit taller if the back tires.', 'Only the arms moving.', 'obliques abs', 'shoulders'],
    ['piblswan', 'Ball swan', 'Gentle back extension for posture.', 'Face down with the hands on the ball, roll it in as the chest lifts, then lower.', 'Draw the stomach up from the floor.', 'Shoulders away from the ears.', 'Throwing the head back.', 'lowerback upperback', 'glutes triceps'],
    ['piblsidelift', 'Ball side leg lift', 'Waist and inner thighs.', 'Lie on your side with the ball between the ankles and lift both legs a little.', 'Squeeze the ball first, then lift.', 'A small lift is enough.', 'Rolling backward.', 'obliques adductors', 'glutes'],
    ['piblhundred', 'Ball hundred', 'The hundred with the ball between the knees.', 'Head and shoulders curled up, arms beating by your sides, ball held between the knees.', 'Breathe in for five beats, out for five.', 'Put the feet down if the back lifts.', 'Holding your breath.', 'abs', 'adductors quads'],
    ['pibnfootwork', 'Band leg press', 'Legs and middle, like reformer footwork.', 'Band round the soles, hands by the ribs, press the legs out and bend back in.', 'Keep the elbows heavy.', 'Lower back stays steady.', 'Legs dropping too low.', 'quads glutes', 'abs hamstrings'],
    ['pibncircle', 'Band leg circle', 'Hip control with support.', 'Band round one foot, leg to the ceiling, draw small circles.', 'Keep the hips still.', 'Change direction halfway.', 'Circles too big.', 'abs adductors', 'hamstrings glutes'],
    ['pibnrollback', 'Band roll-back', 'A supported curl for the spine.', 'Band round the feet, curl halfway back and return.', 'Round the lower back first.', 'Let the band help, not pull.', 'Hauling up with the arms.', 'abs', 'biceps quads'],
    ['pibnhundred', 'Band hundred', 'The hundred with the band across the shins.', 'Head and shoulders curled up, small arm beats against the band, legs in tabletop.', 'Keep the band just taut.', 'Put the feet down if the back lifts.', 'Straining the neck.', 'abs', 'shoulders lats'],
    ['pibnrow', 'Band Pilates row', 'Posture and upper back.', 'Sit tall with the band round the feet and draw the elbows back.', 'Squeeze the shoulder blades.', 'Sit on a cushion if the back rounds.', 'Leaning back to pull.', 'upperback lats', 'biceps'],
    ['pibnchest', 'Band chest expansion', 'Opens the chest and works the back of the arms.', 'Kneel on the band and press straight arms back just past the hips.', 'Stay tall through the hips.', 'Breathe in as you press.', 'Ribs pushing forward.', 'upperback triceps', 'reardelts abs'],
    ['pibnsidekick', 'Band side-lying press', 'Outer hip and thigh.', 'Lie on your side with the band round the top foot and press the leg out long.', 'Keep the hips stacked.', 'Press at hip height.', 'Rolling backward.', 'glutes quads', 'adductors obliques'],
    ['pibnswan', 'Band swan', 'Back extension with the arms long.', 'Face down holding the band taut ahead, lift the chest and lower.', 'Gently pull the band apart.', 'Look down and forward.', 'Throwing the head back.', 'lowerback upperback', 'glutes shoulders'],
  ].forEach(([key, name, about, standard, cueA, cueB, fault, primary, secondary]) => {
    L.SKILLS.push([key, name, 'Pilates', [], about, [name], [['Start', '5 controlled reps', '5 slow reps']], `Standard: ${standard}\nCues:\n- ${cueA}\n- ${cueB}\nCommon faults:\n- ${fault}`]);
    L.MUSCLES[key] = [primary.split(' '), secondary.split(' ')];
    L.PILATES.push(key); L.BODYWEIGHT.push(key);
  });
})();

/* Pilates sessions (mat, ring, ball, band). Each row is [key, sets, reps or seconds, note]; the classic order is kept. */
window.NEXTREP_PILATES = (function () {
  const LEVELS = [['b', 'Beginner'], ['i', 'Intermediate'], ['a', 'Advanced']];
  const LENGTHS = [15, 30, 45, 60];
  const WHY = { b: 'Learn the shapes slowly. Bend the knees or keep the head down whenever you need to.', i: 'Flowing work for people comfortable with the basics.', a: 'Demanding work, including rolling onto the shoulders. Be sure of the intermediate moves first.' };
  // * = each side
  const MAIN = {
    b: { 15: 'pihalfroll pihundred pilegcircle* pirollball pisinglestr pispine piswan pisidekick*', 30: 'pihalfroll pihundred pirollup pilegcircle* pirollball pisinglestr pidoublestr pispine piswan piswim glutebridge pisidekick* clamshell*' },
    i: { 15: 'pihundred pirollup pilegcircle* pisinglestr pidoublestr pispine pisaw pisidekick* piteaser piseal', 30: 'pihundred pirollup pilegcircle* pirollball pisinglestr pidoublestr piscissors picriss pispine piopenrocker picorkscrew pisaw piswan pisinglekick pidoublekick pineckpull pisidekick* piteaser piswim piseal' },
    a: {
      15: 'pihundred pirollover pirollball picorkscrew pisaw pijackknife piteaser pisidebend* piboomerang pipushup',
      30: 'pihundred pirollup pirollover pilegcircle* pirollball pisinglestr pidoublestr piopenrocker picorkscrew pisaw piswan pineckpull pihighscissors pibicycle pijackknife piteaser pihiptwist piswim pilegpullfront pilegpullback pisidebend* piboomerang piseal pipushup',
      45: 'pihundred pirollup pirollover pilegcircle* pirollball pisinglestr pidoublestr pispine piopenrocker picorkscrew pisaw piswan pisinglekick pidoublekick pineckpull pihighscissors pibicycle pishoulderbridge* pispinetwist pijackknife pisidekick* piteaser pihiptwist piswim pilegpullfront pilegpullback pikneelkick* pisidebend* piboomerang piseal picrab pirocking pibalance pipushup',
    },
  };
  MAIN.b[45] = MAIN.b[30]; MAIN.b[60] = `${MAIN.b[30]} firehydrant* donkeykick* heelslide*`;
  MAIN.i[45] = MAIN.i[30]; MAIN.i[60] = MAIN.i[30]; MAIN.a[60] = MAIN.a[45];
  const WARM = { b: 'breathing pelvictilt', i: 'breathing pelvictilt', a: 'breathing' };
  const COOL = { 15: 'stchild', 30: 'stchild stcatcow stfigure4*', 45: 'stchild stcatcow stfigure4* stham*', 60: 'stchild stcatcow stfigure4* stham* sttwist*' };
  // Short prop sessions are written out. Longer ones start from the mat session and swap in prop movements.
  const SHORT = {
    ring: { b: 'pirgpress pihalfroll pihundred pirgbridge pisinglestr pispine piswan pirgsidepress*', i: 'pirghundred pirgrollup pilegcircle* pirgstretch pidoublestr pirgbridge pispine pisaw pirgsidepress* piteaser', a: 'pirghundred pirgrollup pirollover pirgstretch picorkscrew pijackknife pirgteaser pirgsidepress* piboomerang pipushup' },
    ball: { b: 'piblchest piblcurl pihundred piblbridge pibltoetap pispine piblswan piblsidelift*', i: 'piblhundred pirollup pibltoetap pisinglestr piblbridge pibltwist pisaw piblsidelift* piteaser piseal', a: 'piblhundred pirollover piblbridge picorkscrew pibltwist pijackknife piteaser piblsidelift* piboomerang pipushup' },
    band: { b: 'pibnfootwork pibnrollback pihundred pibncircle* pisinglestr pibnrow pibnchest pibnsidekick*', i: 'pibnfootwork pibnhundred pirollup pibncircle* pisinglestr pibnrow pibnchest pibnsidekick* piteaser pibnswan', a: 'pibnfootwork pibnhundred pirollover pibncircle* picorkscrew pibnrow pijackknife piteaser pibnsidekick* pibnswan pipushup' },
  };
  // [movement, lowest level, mat movements it replaces, otherwise goes after ('' = start)]
  const SWAPS = {
    ring: [['pirgpress', 'b', '', ''], ['pirgoverhead', 'b', '', 'pirgpress'], ['pirghundred', 'i', 'pihundred', ''], ['pirgrollup', 'i', 'pirollup', ''], ['pirgstretch', 'i', 'pisinglestr', ''], ['pirgbridge', 'b', 'glutebridge pishoulderbridge', 'pidoublestr'], ['pirgsidepress', 'b', 'pisidekick', 'piswan'], ['pirgteaser', 'a', 'piteaser', '']],
    ball: [['piblchest', 'b', '', ''], ['piblcurl', 'b', 'pihalfroll', 'piblchest'], ['piblhundred', 'i', 'pihundred', ''], ['piblbridge', 'b', 'glutebridge pishoulderbridge', 'pisinglestr'], ['pibltoetap', 'b', '', 'pidoublestr'], ['pibltwist', 'i', '', 'pisaw'], ['piblswan', 'b', 'piswan', ''], ['piblsidelift', 'b', 'pisidekick', 'piblswan']],
    band: [['pibnfootwork', 'b', '', ''], ['pibnrollback', 'b', 'pihalfroll', 'pibnfootwork'], ['pibnhundred', 'i', 'pihundred', ''], ['pibncircle', 'b', 'pilegcircle', 'pisinglestr'], ['pibnrow', 'b', '', 'pispine'], ['pibnchest', 'b', '', 'pibnrow'], ['pibnswan', 'i', 'piswan', ''], ['pibnsidekick', 'b', 'pisidekick', 'pibnchest']],
  };
  const PROPS = [['ring', 'Ring'], ['ball', 'Ball'], ['band', 'Band']];
  const PREFIX = { ring: 'pirg', ball: 'pibl', band: 'pibn' };
  const SIDED = ['pirgsidepress', 'piblsidelift', 'pibnsidekick', 'pibncircle'];
  // Movements that do the same job, so a mixed session only has one of each.
  const FAMILIES = ['pihundred pirghundred piblhundred pibnhundred', 'glutebridge pishoulderbridge pirgbridge piblbridge', 'pisidekick pirgsidepress piblsidelift pibnsidekick', 'pihalfroll pirollup pirgrollup piblcurl pibnrollback', 'piswan piblswan pibnswan', 'pisinglestr pirgstretch', 'piteaser pirgteaser', 'pilegcircle pibncircle'].map((f) => f.split(' '));
  const bare = (x) => x.replace('*', '');
  const family = (k) => FAMILIES.find((f) => f.includes(k)) || [k];
  const propOf = (x) => Object.keys(PREFIX).find((p) => x.startsWith(PREFIX[p]));
  // Two or three props: take turns picking movements, then keep each prop's movements together.
  const mixList = (props, level, length) => {
    const list = MAIN[level][length].split(' ');
    const size = list.length;
    const queues = props.map((p) => {
      const allowed = SWAPS[p].filter(([, min]) => 'bia'.indexOf(level) >= 'bia'.indexOf(min)).map(([k]) => k);
      const first = SHORT[p][level].split(' ').map(bare).filter((k) => allowed.includes(k));
      return first.concat(allowed.filter((k) => !first.includes(k)));
    });
    const limit = length === 15 ? 6 : size - 4;
    const picked = [];
    for (let turn = 0; picked.length < limit && queues.some((q) => q.length); turn += 1) {
      const q = queues[turn % queues.length];
      const key = q.find((k) => !picked.some((x) => family(k).includes(x)));
      q.splice(0, key ? q.indexOf(key) + 1 : q.length);
      if (key) picked.push(key);
    }
    picked.forEach((key) => {
      const item = key + (SIDED.includes(key) ? '*' : '');
      const i = list.findIndex((x) => !propOf(x) && family(key).includes(bare(x)));
      if (i >= 0) list[i] = item;
      else list.splice(Math.round(list.length / 2), 0, item);
    });
    while (list.length > size) {
      const spare = list.filter((x) => !propOf(x) && !/^(piteaser|piseal|pipushup)/.test(x));
      list.splice(list.indexOf(spare[Math.floor(spare.length / 2)]), 1);
    }
    let out = list;
    props.forEach((p) => {
      const block = out.filter((x) => propOf(x) === p);
      if (!block.length) return;
      const at = out.indexOf(block[0]);
      out = out.slice(0, at).concat(block, out.slice(at).filter((x) => propOf(x) !== p));
    });
    return out.join(' ');
  };
  const mainList = (prop, level, length) => {
    if (prop === 'mat') return MAIN[level][length];
    if (prop.includes('-')) return mixList(prop.split('-'), level, length);
    if (length === 15) return SHORT[prop][level];
    const list = MAIN[level][length].split(' ');
    const at = (k) => list.findIndex((x) => x.replace('*', '') === k);
    SWAPS[prop].forEach(([key, min, replaces, after]) => {
      if ('bia'.indexOf(level) < 'bia'.indexOf(min)) return;
      const star = ['pirgsidepress', 'piblsidelift', 'pibnsidekick', 'pibncircle'].includes(key) ? '*' : '';
      const old = replaces.split(' ').find((k) => k && at(k) >= 0);
      if (old) list[at(old)] = key + star;
      else list.splice(after ? (at(after) >= 0 ? at(after) + 1 : list.length) : 0, 0, key + star);
    });
    // Drop a few mat movements so the session keeps the same length as its mat version.
    const extra = list.length - MAIN[level][length].split(' ').length;
    const spare = list.filter((x) => !x.startsWith('pirg') && !x.startsWith('pibl') && !x.startsWith('pibn') && !/^(piteaser|piseal|piswim|pipushup)/.test(x));
    for (let n = 0; n < extra; n += 1) list.splice(list.indexOf(spare[Math.floor(((n + 0.5) * spare.length) / extra)]), 1);
    return list.join(' ');
  };
  const sides = (note) => (note ? 2 : 1);
  const build = (level, length, prop, list) => {
    const split = (s) => s.split(' ').map((k) => [k.replace('*', ''), k.endsWith('*') ? 'each side' : '']);
    const reps = (k) => (k.endsWith('hundred') ? (level === 'b' ? 50 : 100) : level === 'b' ? 6 : 8);
    const warm = split(WARM[level]).map(([k, n]) => [k, 1, 8, n]);
    const cool = split(COOL[length]).map(([k, n]) => [k, length < 30 ? 1 : 2, 30, n]);
    const main = split(list || mainList(prop, level, length)).map(([k, n]) => [k, 1, reps(k), n]);
    // Allow about a minute a set, then add sets evenly until the session fills its time.
    const mins = () => warm.concat(main).reduce((t, r) => t + r[1] * sides(r[3]), 0) + cool.reduce((t, r) => t + r[1] * sides(r[3]) * 0.6, 0);
    for (let pass = 2; pass <= 4; pass += 1) main.forEach((r) => { if (r[1] < pass && mins() + sides(r[3]) <= length + 1) r[1] += 1; });
    return { id: prop === 'mat' ? `pi-${level}-${length}` : `pi-${prop}-${level}-${length}`, prop, level, length, minutes: Math.round(mins()), title: `${length} minutes`, why: WHY[level], rows: warm.concat(main, cool) };
  };
  /* Smart Routine: a session's own shape, with each movement drawn at random from those doing the same job. */
  const JOBS = [
    'pihalfroll pihundred pirollup pisinglestr pidoublestr piscissors picriss piteaser pirollover pijackknife pineckpull pibicycle pirghundred pirgrollup pirgstretch pirgteaser piblchest piblcurl piblhundred pibltoetap pibnfootwork pibnrollback pibnhundred',
    'pirollball piopenrocker piseal picrab piboomerang pibalance',
    'pilegcircle picorkscrew pihiptwist pihighscissors pibncircle',
    'pispine pisaw pispinetwist pibltwist',
    'piswan piswim pisinglekick pidoublekick pirocking piblswan pibnswan pibnrow pibnchest pirgpress pirgoverhead',
    'pisidekick pikneelkick pisidebend clamshell firehydrant donkeykick pirgsidepress piblsidelift pibnsidekick',
    'glutebridge pishoulderbridge pilegpullfront pilegpullback pipushup heelslide pirgbridge piblbridge',
  ].map((j) => j.split(' '));
  const EACH = 'pilegcircle pisidekick pisidebend pishoulderbridge pikneelkick clamshell firehydrant donkeykick heelslide pirgsidepress piblsidelift pibnsidekick pibncircle'.split(' ');
  // What a level may draw from: everything in the sessions up to that level.
  const allowed = (level) => {
    const out = new Set();
    ['b', 'i', 'a'].slice(0, 'bia'.indexOf(level) + 1).forEach((l) => {
      LENGTHS.forEach((n) => MAIN[l][n].split(' ').forEach((k) => out.add(bare(k))));
      Object.keys(SWAPS).forEach((p) => { SHORT[p][l].split(' ').forEach((k) => out.add(bare(k))); SWAPS[p].forEach(([k, min]) => { if (min === l) out.add(k); }); });
    });
    return out;
  };
  const jobOf = (k) => JOBS.find((j) => j.includes(k)) || [k];
  const fits = (k, prop) => !propOf(k) || prop.split('-').includes(propOf(k));
  const shape = (level, length, prop) => mainList(prop, level, length).split(' ').map(bare);
  const clash = (k, keys) => keys.some((x) => family(k).includes(x));
  // The classic running order, so the hundred still opens and the push-up still closes.
  const ORDER = `pihalfroll ${MAIN.a[45]}`.split(' ').map(bare);
  const rank = (k) => { const own = ORDER.indexOf(k); return own >= 0 ? own : Math.min(...family(k).map((x) => ORDER.indexOf(x)).filter((n) => n >= 0), ORDER.length); };
  const pick = (level, length, prop, before = [], weight = () => 1) => {
    const can = allowed(level); const keys = [];
    shape(level, length, prop).forEach((was) => {
      // A prop's place stays with that prop, so the props you picked still get used.
      let pool = jobOf(was).filter((k) => can.has(k) && fits(k, prop) && propOf(k) === propOf(was) && !clash(k, keys));
      if (!pool.length) pool = jobOf(was).filter((k) => can.has(k) && fits(k, prop) && !clash(k, keys));
      if (!pool.length) return;
      const odds = pool.map((k) => weight(k) * (before.includes(k) ? 0.2 : 1));
      let at = Math.random() * odds.reduce((a, b) => a + b, 0);
      let i = 0; while (i < pool.length - 1 && at >= odds[i]) { at -= odds[i]; i += 1; }
      keys.push(pool[i]);
    });
    // Movements doing the same job keep their places but swap into the classic order.
    JOBS.forEach((j) => {
      const at = keys.map((k, i) => (j.includes(k) && !propOf(k) ? i : -1)).filter((i) => i >= 0);
      at.map((i) => keys[i]).sort((a, b) => rank(a) - rank(b)).forEach((k, n) => { keys[at[n]] = k; });
    });
    return keys;
  };
  const surprise = (level, length, prop, keys) => Object.assign(build(level, length, prop, keys.map((k) => k + (EACH.includes(k) ? '*' : '')).join(' ')), {
    id: `pi-r-${prop}-${level}-${length}-${keys.join('-')}`, random: true, title: 'Smart Routine',
    why: 'Picked at random in a balanced Pilates order, leaning towards moves you haven’t logged lately. Tap Smart Shuffle for another.',
  });
  const valid = (x) => !!x && !!WHY[x.level] && LENGTHS.includes(x.length) && COMBOS.includes(x.prop) && Array.isArray(x.keys) && x.keys.length > 0 && x.keys.every((k) => allowed(x.level).has(k));
  // Swapping one movement: others for the same job, then the rest. Nothing already in the routine.
  const choices = (level, prop, keys, slot) => {
    const can = (k) => fits(k, prop) && !keys.includes(k);
    const list = [...allowed(level)].filter(can);
    const same = jobOf(keys[slot]).filter((k) => list.includes(k));
    return { same, rest: list.filter((k) => !same.includes(k)) };
  };
  const COMBOS = ['mat', 'ring', 'ball', 'band', 'ring-ball', 'ring-band', 'ball-band', 'ring-ball-band'];
  return { PROPS, LEVELS, LENGTHS, EACH, pick, surprise, valid, choices, SESSIONS: COMBOS.flatMap((p) => LEVELS.flatMap(([l]) => LENGTHS.map((n) => build(l, n, p)))) };
}());
