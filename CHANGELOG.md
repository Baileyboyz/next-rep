# Changelog — Next Rep

All changes to the Next Rep app. Newest first. App source lives in `app/`.

## 2027-01-01 — App renamed Rep Life (approved, published)
- "Rep Life" replaces "Next Rep" on the header (same stencil lettering), home-screen name, messages and export file names. Description: "Strength, Skills, and Progress". Saved data, old backups and the web address are unchanged. iPhone project not yet updated. Published at the user's request after a screening search: a pending US application for REP LIFE (serial 50124265; phone cases, mugs, hats only) was noted; avoid Rep Life merchandise and get a trademark agent's view before marketing or registering. Cache v240.

## 2027-01-01 — iPhone project updated to v239
- ios/nextrep-ios.zip now carries the live web app: cardio stopwatch, intervals, activity pages, Cardio Map and all eight colours. Build copy and page tested off-device; not yet run in Xcode.

## 2027-01-01 — All eight colours in Light and Dark (approved, published)
- Settings, Appearance: Light colour and Dark colour each offer all eight. Buttons, bars and selected tabs use the exact colour; headings and thin lines use the readable shade of the same family. Saved choices look the same as before. Cache v239.

## 2027-01-01 — Collapsible Your history (approved, published)
- On all seven cardio activity pages, Your history now sits under Start and Log and opens or closes. Closed it shows the latest session; the app remembers open or closed. Cache v238.

## 2027-01-01 — Cardio Map (approved, published)
- Added a Cardio Map above Muscles used on all seven cardio activity pages: a beating heart, breathing lungs and a radiating brain, each with one line on the benefit. Animation stops if the phone's Reduce Motion setting is on. Cache v237.

## 2027-01-01 — Cardio activity pages (approved, published)

- Tapping a cardio card opens its page: Start and Log, "Running benefits" (etc.) text, muscle map, bests and history. The front card has one Quick Start button.
- Lats added to the rower (secondary) and ski machine (primary) muscle maps. Cache v236.

## 2027-01-01 — Cardio intervals (approved, published)

- Stopwatch: Rest / Interval button marks splits, with Undo last tap. All cardio cards.
- Log and edit: splits are listed, editable and removable (a removed split joins the one above). Single | Intervals choice for logging by hand (number, distance each, average, rest).
- History shows e.g. "8 × 400 m, average 1:32" with Splits to open. Interval sessions do not count toward PRs or bests. Backup and CSV include splits (new columns interval_metres, splits). Cache v235.

## 2027-01-01 — Cardio stopwatch (approved, published)

- Each Cardio card has Start beside Log. Start runs a full-screen stopwatch (3-second count-in, Pause, Finish, Discard with a second tap, Close keeps it running and the card shows Resume).
- Finish opens the log with the time and start date filled in; the run is kept until saved, even through a cancel or reload. Screen stays awake where supported. Cache v234.

## 2027-01-01 — Single-person cardio pictures (approved, published)

- The seven cardio machine pictures show one person each, alternating man and woman: treadmill (man), rower (woman), bike (man), air bike (woman), ski machine (man), elliptical (woman), stair climber (man). Cropped from the existing art. Cache v233.

## 2027-01-01 — Cardio PRs (approved, published)

- Recent PRs on the dashboard includes cardio: a faster time at a usual distance, or a new longest distance. The first effort is the baseline; tapping a PR opens it on the Cardio screen.
- PR badge on those entries in the Cardio history. Cache v232.

## 2027-01-01 — Cardio section (approved, published)

- WODs screen has a WODs | Cardio switch: run or treadmill, row, bike, air bike, ski machine, elliptical and stair climber.
- Log time and optional distance; shows pace, fastest usual distances and longest efforts. Run and row benchmark results count too.
- Entries are kept with each cardio machine's history, so Plan Today, Week Plan and the dashboard use them. CSV best reps adds metres and seconds. Cache v231.

## 2027-01-01 — Week Plan (approved, published)

- Plan Today has a Today | Week switch. Week shows Monday to Sunday, up to three weeks ahead. Each day takes movements, saved routines and an optional note.
- On the day, that plan becomes Plan Today. Missed days stay put, with a Do today button. Copy last week fills empty days from the week before.
- Saved in the browser and in the JSON backup. Cache v230.

## 2027-01-01 — Inspire Me slogan (approved, published)

- New slogan choice, Inspire Me: a different short message each day from a hidden library of 365 (new file `app/inspire.js`, works offline).
- With something on Plan Today it changes to one of 40 themed messages (lifting, gymnastics skills, cardio, or Pilates and stretching) that suits most of the plan, then holds for the day.
- Custom now spans the full row in Settings. Cache v229.

## 2027-01-01 — Slogan replaces the name (approved, published)

- Settings > Slogan and Photo: None, No Easy Day, Earn It, One More Rep, Go For It! or Custom (up to 18 characters). The slogan sits on the left, level with the photo.
- The name box and six name fonts are removed. A name already typed becomes the Custom slogan.
- Appearance > Background is now a separate choice (None and eight pictures), drawn fainter behind the slogan. Cache v228.

## 2027-01-01 — Name smaller and top left everywhere (approved, published)

- The name at the top of the dashboard is now smaller and in the top left with every background and with None. Cache v227.

## 2027-01-01 — Gym sayings for the name background (approved, published)

- Added No Easy Day (worn stencil), Earn It, One More Rep and Go For It! (slight italic) to Settings > Appearance > Name background.
- Each sits in its own strip under the name, in the theme colour, so the words can be read. With a saying, the name is a little smaller in the top left. Cache v226.

## 2027-01-01 — Name background choices (approved, published)

- Settings > Appearance > Name background: None, Cherry Blossom, Purrfect, Puppy Love, Steel Plate, Camouflage, Carbon Fibre, Mountain Range, Compass and Map.
- Sits behind the name and photo, in the theme colour, in Light and Dark. New file banners.css. Cache v223.

## 2027-01-01 — Name banner backgrounds: options drawn (waiting for choice)

- 10 feminine and 10 masculine designs in design/banner_backgrounds.py. Owner to pick 3 feminine and 5 masculine for Settings > Appearance. No app change yet.

## 2027-01-01 — Calculator kg/lbs and name position (approved, published)

- Calculator has its own kg/lbs buttons at the top; typed weights convert, and the choice applies everywhere.
- Your name now lines up with the middle of the photo on phones too. Cache v220.

## 2026-12-31 — iPhone project brought up to date

- ios/nextrep-ios.zip now holds the live web app (v219). The build step copies the whole web folder, so new files are not left out. No change to the web app.
- Checked here: dependencies install, sync runs, and the bundled app opens with no errors. Not yet built in Xcode or run on a phone.

## 2026-12-31 — Larger dates in History (approved, published)

- Lifts, machines, reps and workouts: the date is large and bright at the left of each past entry (year underneath), and removed from the small line. Cache v219.

## 2026-12-31 — Large note popup (approved, published)

- Tapping a note in a History list (lifts, machines, reps, workouts) opens it large, with ✕ and a Save that stays grey until edited; keyboard stays hidden until the text is tapped. Tapping the rest of the row opens the full entry as before. Cache v218.

## 2026-12-31 — Whole notes visible (approved, published)

- Add Note boxes (lift, reps, workout) grow to show the whole note; Return closes the keyboard. History rows show the full note on its own lines instead of cutting it off. Cache v217.

## 2026-12-31 — Coaching library; no-haste progression (approved, published)

- New `coachlib.js`: about 200 original lines in common North American coaching style (rating lines, 20 note themes, rotating focus cues by movement type). Coach now shows on every exercise, with or without notes.
- One "About right" says make it clean and repeat; two solid sessions in a row (or your own "go heavier" note) moves up one small step, same for reps and holds, Plan Today targets too. If the step is over a tenth of the weight, add reps first. "Easy" goes up two steps when that stays within a tenth. No push to go heavier on a day pain is noted. Cache v216.

## 2026-12-31 — Coach uses your rating (approved, published)

- Coach's first line now reflects how you rated it last time (Easy, About right, Hard), with or without notes: heavier weight, more reps, longer holds or a faster time when Easy. After 6 weeks away it says to ease back in. A newer rating replaces an older weight note. Cache v214.

## 2026-12-31 — Last Trained dates (approved, published)

- This week (from Monday) shows the full day, e.g. Wednesday; earlier shows e.g. Sun 27 Dec. Cache v213.

## 2026-12-31 — Name and photo: Save button (approved, published)

- In Settings, the ✕ at the top right becomes Save once the name, font or photo changes.
- Neck pull and Crab are back to still pictures until they can be made as video (50 of 61 moving). Cache v212.

## 2026-12-31 — Neck pull and Crab move (not approved, removed)

- Picture bending only, no picture or video generation (video-work/moving-pictures/batch9.py): Neck pull hinges partway back, Crab rocks. 52 of 61 moving. Cache v211.
- Candidates to refine with video later: both show only part of the roll.

## 2026-12-31 — Band hundred and Band side kick move (approved, published)

- Picture bending only, no picture or video generation (video-work/moving-pictures/batch8.py). 50 of 61 moving. Cache v210.
- Saw, Spine twist, Seal and Bicycle videos not made yet: the account ran out of credits.

## 2026-12-31 — Smaller moving pictures, downloaded only once (approved, published)

- All 48 moving pictures resized to 400 px: 31 MB down to 14 MB (video-work/shrink.py; run it after adding or rebuilding any).
- They are kept in their own store that survives updates, so only new or changed ones are downloaded. Cache v209.

## 2026-12-31 — Four still Pilates pictures now move, from video clips (approved, published)

- Roll-up, Criss-cross, Scissors and Single-leg stretch (48 of 61 moving). One generated 6-second clip each, grey background removed; video-work/clips has the clips and build.py. Plan: finish the 13 remaining still ones in fours, then refine the big-movement ones. Cache v208.

## 2026-12-31 — Roll-over shows the whole movement (approved, published)

- Starts lying flat, legs lift to vertical, then steps to the overhead position and back (44 of 61 moving). Two new drawings (lying flat, legs up); files and build.py in video-work/roll-over. Cache v205.
- Smoother hip roll: a third, halfway drawing added, and the hips and legs now travel between the poses instead of fading (Cache v206).
- Replaced the warped drawings with one generated 6-second video clip (MiniMax H3, lying flat to overhead), background removed, played forward then back for real depth and no body morphing. video-work/roll-over: rollover.mp4 and a new build.py (Cache v207).

## 2026-12-31 — Four more moving Pilates pictures, batch 7 (approved, published)

- Double leg stretch, Boomerang and the ring side press now move (43 of 61). Roll-over was pulled back to a still: it showed only the overhead position, not the roll from lying flat. Built from the still pictures (video-work/moving-pictures/batch7.py), no credits for pictures. Cache v204.

## 2026-12-31 — Edit screens: close button and grey Save (approved, published)

- Every screen that edits something already saved (sessions, results, entries, targets and settings) has a ✕ at the top right instead of Cancel. Save stays grey until something changes. New log forms are unchanged. Cache v202.

## 2026-12-31 — Four more moving Pilates pictures, batch 6 (approved, published)

- Ring overhead squeeze, Ring roll-up, Ball curl and Band roll-back now move (40 of 61). Built from the still pictures (video-work/moving-pictures/batch6.py), no credits for pictures. Cache v201.

## 2026-12-31 — Four more moving Pilates pictures (approved, published)

- Spine stretch, Side bend, Band leg circle and Ring chest press now move (36 of 61). Built from the still pictures (video-work/moving-pictures/batch5.py), no credits for pictures. Cache v200.

## 2026-12-31 — Quicker updates (approved, published)

- The app looks for a new version each time it is opened or brought back, and skips the phone's 10-minute download cache for app files. It waits while a form or session is open. Cache v199.

## 2026-12-31 — Routines category symbols (approved, published)

- A symbol above each category under Routines: checklist, thumbs up, kettlebell, stretching figure, Pilates ring and airplane, with bright names. Cache v198.

## 2026-12-31 — Plan Today PR badge and purple 1RM (approved, published)

- A gold PR badge on a Plan Today card when what you logged there is a new best; "estimated 1RM" inside the card is purple. Cache v197.

## 2026-12-31 — Colour-coded training indicators (approved, published)

- Fixed colours, separate from the highlight colour: PR gold, rep max (1RM, e1RM, 3RM) purple, Rx teal, Scaled silver, For time / AMRAP / EMOM coral. Darker shades in Light. Cache v196.

## 2026-12-31 — Coach, Log and Info symbols (approved, published)

- A whistle on Coach, a clipboard on Log and an i in a circle on Info, beside the words (stacked on Plan Today cards). Cache v195.

## 2026-12-31 — Coach smart tip and Add Note (approved, published)

- Coach leads with a short tip built from all notes by fixed rules (newer notes outrank older; improvements and lapsed weight remarks are noticed). Past notes are tucked behind a button.
- The typed "My tip" box is gone; "Add Note" now comes last when logging a lift, reps or workout, and on each exercise when a session finishes. Cache v194.

## 2026-12-31 — Coach button (approved, published)

- A Coach button on each skill, exercise, lift, machine and workout page, and on Plan Today cards: your own tip, themes that keep coming up in your notes, and your latest notes. Works offline.
- The screen before Begin lists Coach notes for that session; your tip also shows during each movement.
- The finish screen has an optional note for next time on each exercise. Cache v192.

## 2026-12-31 — Fairer estimated one-rep max (approved, published)

- Sets of more than 12 reps no longer inflate the estimated one-rep max; they count at the weight lifted. Sets are still logged in full. Settings now stays open while you pick an import file. Cache v191.

## 2026-12-31 — Symbols above section names (approved, published)

- A small symbol now sits above each of the eight section names in the top bar, for comparison with the live app. Names are unchanged; names and symbols are now bright white, with the current section in the highlight colour. Cache v189.

## 2026-12-31 — Plan Today button names your sessions (approved, published)

- Dashboard Plan Today button: instead of "11 on the list", whole sessions are counted by type (e.g. "1 Pilates session", "1 Kettlebell routine"), and anything added on its own follows ("+ 2 lifts + 1 skill"). Cache v187.

## 2026-12-31 — Swipe to remove a session (approved, published)

- Plan Today: the X on session cards is gone. Swipe a session left to remove it (Undo still available). Swiping an exercise inside an open session removes only that exercise. Cache v186.

## 2026-12-31 — Routines play through by themselves (approved, published)
- Start on any routine or session now opens a start screen to choose the reset time between movements (3, 5, 10 or 15 seconds), then plays through without tapping. Pause, Skip, +15 seconds and Done, next still work. Kettlebell and strength rest between sets of the same exercise is kept.
- At the end, sets, reps, seconds and weight can be corrected, with Easy, About right or Hard for the session, then saved to the log.
- Recommended and mixed saved routines play through too, and Recommended has + Plan Today.
- "Follow along" on Plan Today cards is renamed Start.
- Offline cache bumped to v185.

## 2026-12-31 — Start buttons at the top of sessions (approved, published)
- Start and Add to Plan Today are now two small buttons at the top of each session, left of the star, on Pilates, Stretches, warm-ups, Kettlebell, Recommended (Start only), own and saved routines, and Travel Buddy (with Save).
- The buttons show when a session is opened. Kettlebell's Timer stays in its old place.
- The second button is labelled "+ Plan Today".
- Offline cache bumped to v184.

## 2026-12-31 — Travel Buddy: Start and Add to Plan Today (approved, published)
- "Add to Plan Today" added to Travel Buddy: the session goes in as one card with Follow along.
- Start now opens the follow-along screen: Done, next after each set, rest counts down, paired exercises take turns, and the timed workout is one countdown with its list. Finished sets can be saved to the log. Saved Travel routines in My Routines work the same way.
- Offline cache bumped to v182.

## 2026-12-31 — Kettlebell follow along (approved, published)
- Kettlebell Start now opens the follow-along screen: picture, reps, weight, set and side notes. You tap Done, next after each set; rest then counts down. Timed sets and every-minute sets count down by themselves. Finished sets can be saved to the lift log.
- "Add to Plan Today" added to ready-made, Smart Workout, starred and own Kettlebell routines, beside Start. The card has Follow along.
- Stretches already had both buttons; unchanged.
- Offline cache bumped to v181.

## 2026-12-31 — Session cards in Plan Today (approved, published)
- A routine or session added to Plan Today now shows as one card (name, exercise count) that opens to its exercises, with its own remove button and Undo. Loose exercises and swipe removal work as before; Clear List empties everything.
- "Add to Plan Today" added to Pilates, Stretch and warm-up sessions and saved follow-along routines, beside Start. Their cards have Follow along, which marks the exercises as logged when saved.
- A session now keeps all its exercises, even ones already added on their own. Adding the same session twice does not duplicate it.
- Offline cache bumped to v180.

## 2026-12-31 — Clear List button in Plan Today (approved, published)
- Small "Clear List" button beside the Plan Today title empties today's list, including a loaded workout, with Undo. Shown only when there is something to clear. Logged history and Favourites are kept.
- Offline cache bumped to v179.

## 2026-12-31 — Third batch of moving Pilates pictures (approved, published)
- Half roll-back, Swan prep, Ball chest curl and Ring teaser now move in How info (32 moving Pilates pictures). Built from the existing still pictures, so no image or video credits.
- Half roll-back and Ring teaser are drawn slightly smaller so the head stays in frame.
- Offline cache bumped to v178. Script: video-work/moving-pictures/batch3.py.

## 2026-12-30 — Second batch of moving Pilates pictures (approved, published)
- Teaser, Open-leg rocker, Hip twist and Band chest expansion now move in How info (28 moving Pilates pictures). Built from the existing still pictures, so no image or video credits.
- Teaser and Open-leg rocker are drawn slightly smaller so the head stays in frame.
- Offline cache bumped to v177. Script: video-work/moving-pictures/batch2.py.

## 2026-12-30 — Swap and remove in timed Pilates routines (approved, published)
- Ready-made Pilates routines: Swap on each main movement, swipe left to remove any movement, "Restore removed movements", time updates to match, as in Stretches. Choices are saved. Cache v176.

## 2026-12-30 — Pilates Smart Routine (approved, published)
- New "Smart Routine" button under Level and Length in Routines → Pilates Studio, working like the Kettlebell Smart Workout: random but balanced for level, length and props, leaning towards movements not logged lately.
- Swap on each main movement, Smart Shuffle for a new one, Start, star to save. Clears the next day. Warm-up and cool-down stay fixed. Cache v175.

## 2026-12-30 — Fault check of the 18 older moving Pilates pictures (approved, published)
- Leg pull back: the lowered foot was cut off at the edge; figure drawn a little smaller so it stays inside.
- Side kick: removed a smudge on the hip when the leg is lowered. Cache v174.
- Need redrawing (image credits), not changed: Rolling like a ball (shorts and hips are one dark shape) and Corkscrew (lumpy legs).

## 2026-12-30 — Pilates moving pictures, batch 1 (approved, published)
- Single-leg kick, Double-leg kick, High scissors and Ball toe taps now move. Made from the existing pictures; no video or image credits used. Cache v173.
- Neck pull held back: its roll-down needs a redrawn picture to look accurate.

## 2026-12-30 — Photo adjuster, name, Pilates search (approved, published)
- Settings, Name and Photo: drag the photo inside the circle and zoom it (slider, pinch or scroll). The whole photo is now kept so it can be repositioned later.
- Dashboard name uses the highlight colour; on a computer it sits level with the middle of the photo.
- Search box on All Pilates movements. Cache v172.

## 2026-12-30 — Jackknife and Pilates push-up move (approved, published)
- Redrew both figures (flattened head and squashed body fixed) and made them moving pictures. No video credits used.
- They move in the how-to pop-up, Info screens and follow-along. Cache v171.
- Next, after approval: the other Pilates still pictures in small batches, and a fault check of the 18 already moving.

## 2026-12-30 — One way out of each Info screen (approved, published)
- Skills stage screens: X only (Back removed).
- Info pages inside the search and library lists: Back only (X removed).
- Body Exercises, Lifts and Machines Info tabs keep the X.
- Offline cache v170.

## 2026-12-30 — Close button on Info screens (approved, published)
- Every Info screen now has an X in the top right corner that returns to where you were (How to pop-ups already had one).
- Offline cache v169.

## 2026-12-30 — Highlight colour on selected switch buttons (approved, published)
- Log/Info, Stages/Log, the Routines tabs, level and length choices and other switch buttons now use the chosen highlight colour when selected, matching the header categories.
- Offline cache v168.

## 2026-12-30 — Large picture at the top of Info screens (approved, published)
- Body Exercises, Lifts and Machines Info tabs, and the Info pages in the library and search lists, show the picture large at the top, the same size as the Pilates How to screen.
- The small thumbnail is hidden while the large one shows. Moving pictures play where they exist. Your own exercises without a drawing are unchanged.
- Offline cache v167.

## 2026-12-30 — Fix: Kettlebell buttons and exercise search (approved, published)
- Kettlebell levels, lengths, bell choices, Smart Workout, How to, Swap and Start did nothing or showed "Restored" (broken since "Create your own routines").
- The exercise search list stayed empty when adding to Plan Today, adding to a routine, creating a routine or using Log (broken since Pilates was added).
- No saved data was affected.
- Offline cache v166.

## 2026-12-30 — Change 20 of 20: "What you've trained least" views (approved, published)
- Three buttons inside the card on Recommended: Body Regions (upper body, lower body, core), Zones (single muscles) and Exercises. The choice is remembered (`settings.dueBy`).
- Regions and Zones go by the main muscles of everything logged; Exercises goes by how long since each logged exercise. Anything done today or yesterday goes to the back of the queue.
- Swap, Start and the star work as before.
- Also: the dashboard photo moves to the right, with the name on the left.
- Wording and logic: card renamed "What you’re due for", "Zones" button now "Muscles", "Longest since" now "Most overdue". Exercises shows logged exercises longest ago first, with empty places marked "New to try".
- Body Regions and Muscles views: each area is a heading with when it was last done, and its exercises listed underneath in smaller print.
- Strength description now reads "Lifts and machines, with weights suggested from your log."
- Dashboard: a "What you’re due for" line above Plan Today names the two most overdue areas (or exercises) and opens the card.
- Offline cache v165.

## 2026-12-30 — Change 19 of 20: Name and photo (approved, published)
- Settings has a new "Name and Photo" section: a name or short message (up to 12 characters), six fonts (Stencil, Tall block, Heavy block, Script, Elegant, Handwriting) and an optional phone photo.
- Both show at the top of the dashboard; nothing shows until one is set. Long, wide text shrinks to fit.
- Photo is cropped square, shrunk to 256 px, stored in `settings.myPhoto`, and included in JSON backups. Also `settings.myName`, `settings.nameFont`.
- Fonts bundled in `fonts/` for offline use, all SIL Open Font License: Saira Stencil One, Bebas Neue, Russo One, Pacifico, Playfair Display, Caveat Brush.
- Name box has a prompt and highlighted border, and takes the cursor when the section opens with no name.
- Photo and name sit at the left of the dashboard.
- Box prompt reads "Type name or text here". The photo ring follows the chosen highlight colour.
- The name sits lower so letter tails hang over the card below rather than being cut off.
- Offline cache v159.

## 2026-12-30 — Roadmap update
- Change 19 now includes an optional phone photo beside the name. Build order: 19, 20, 18. No app changes.

## 2026-12-30 — Change 17 of 20: Create your own routines (approved, published)
- Stretches (including warm-up moves), Kettlebell and Pilates Studio each have "Create your own": name it and tick movements from a picture list with search.
- "Create your own" is a card (below Smart Workout on Kettlebell; below Level and Length on Stretches and Pilates) with your routine cards under it: tap a movement to set sets and seconds (Kettlebell: reps or time, plus weight), Swap, swipe to remove, hold to reorder, Add movements, Start, Settings (rename, copy, delete).
- Saved as normal routines with a type tag (`own`), so they also appear in My Routines and in JSON backups. Timed moves store `secs`.
- Start: stretches and Pilates use the follow-along screen; Kettlebell loads into Plan Today (timed moves get an interval timer of work plus 30 seconds).
- Ready-made routines on Stretches (including warm-ups), Kettlebell and Pilates: swipe left to remove (hidden only, in `settings.catOff`), with Undo and a "Restore removed routines" button under each list.
- Offline cache v154.

## 2026-12-30 — Smart Workout clears the next day (approved, published)
- The Kettlebell Smart Workout now disappears the day after it was made or last swapped, leaving the "Smart Workout" button. Starred copies and exercises already added to the day are unaffected.
- Offline cache v151.

## 2026-12-30 — Fix: trackpad swipe (approved, published)
- Every swipe-to-remove or delete list now works with a two-finger sideways swipe on a trackpad, no click needed. A short swipe shows the button, a long one removes (with Undo; history lists still need a tap), and momentum cannot remove a second row. Touch swipe on phones is unchanged.
- Offline cache v142.

## 2026-12-30 — Rename: Smart Workout and Smart Shuffle (approved, published)
- Kettlebell button reads "Smart Workout" first (was "Surprise me"), then "Smart Shuffle" once a workout is showing (was "Shuffle again"). The workout is titled "Smart Workout".
- Smart Workout: Start and Timer now sit above the exercise list (1 of 3 Smart Workout improvements).
- Smart Workout: each exercise has Swap (2 of 3), opening a picture list for the same job, with all kettlebell movements on request; the other moves stay. 
- Smart Workout: shuffling now favours moves not logged lately (3 of 3). A move logged in the last two days is skipped when a rested one can do the same job (so that slot may stay the same after a shuffle). Swap lists are unaffected.
- Offline cache v150.

## 2026-12-30 — Change 16 of 20 (approved, published)
- Kettlebell: five more classic routines (Every-minute swings, Press and row day, Leg day, Double bell strength, Core and control).
- "Surprise me" button: a random single-kettlebell workout for the chosen level and length (30 minutes when length is All), always with a hinge, squat, press and row. "Shuffle again" picks another. The last one is kept (`settings.kb.random`) and can be starred to My Routines. No new pictures.
- Seven new kettlebell moves with pictures and how-to notes: reverse lunge, single-arm front squat, push press, floor press, high pull, gorilla row (two bells), around-the-body pass. Gorilla row also added to "Double bell strength".
- Shuffle now changes the warm-up, hinge, press, squat and pull every time. Gorilla row appears only when a pair is marked under My kettlebells. Beginners skip the harder moves.
- Checked all kettlebell pictures; replaced the Turkish get-up picture, which showed three feet.
- Offline cache v145.

## 2026-12-30 — Roadmap
- Change 17 expanded: "Create your own" routines on the Stretches, Kettlebell and Pilates Studio tabs, also listed in My Routines. Order unchanged.

## 2026-12-30 — Change 15 of 20 (approved, published)
- Stretches: four warm-ups at the top (before a run, any workout, upper body, lower body). They use moving drills run on the follow-along clock and log as seconds.
- Stretches: Level (Beginner 30 s holds, Intermediate 45 s, Advanced 60 s) and Length (All, 15, 30, 45, 60 min) choices with 12 new sessions; times include 10-second change-overs. The seven earlier routines stay under "Classic routines".
- Swap button on every stretch and warm-up movement: opens a list with pictures of recommended stand-ins for the same area (curated lists), plus "Show all stretches" / "Show all warm-up movements" for a free choice. Keeps the time about the same and is remembered (`settings.stSwap`). Beginner sessions don't recommend the pigeon or world's greatest stretch. A copy already saved to My Routines keeps what was saved.
- Five running warm-up moves with new pictures: leg swing front to back, leg swing side to side, hip circle, ankle circle, butt kicks. Added to "Before a run", "Before any workout" and "Before lower body", and to the warm-up Swap lists. They also appear with the other bodyweight movements under Jumping and conditioning. "Before a run" is now 11 movements, about 9 minutes, mostly one set each.
- Swipe left to remove on warm-up and stretch routine movements (same gesture as Plan Today, with Undo). The movement count, time and muscle map update; a shortened session's time shrinks in proportion to its named length. Remembered in `settings.stOff`; "Restore removed movements/stretches" shows only when something is missing. At least one movement stays. Also fixed: the first swipe after tapping Delete/Remove on any swipe list is no longer ignored.
- Offline cache v141.
- Roadmap: Pilates added to change 17 ("Make your own"); order unchanged.

## 2026-12-29 — Change 14 of 20 (approved, published)
- Kettlebell now has Level (Beginner, Intermediate, Advanced) and Length (All, 15, 30, 45, 60 min) choices like Pilates Studio, with 12 new single-kettlebell sessions built from the existing nine movements. Times are estimates that include rests and a few minutes to get ready and cool down; sets are fitted to the length.
- The six earlier routines stay, under "Classic routines" (including the double-kettlebell ones). Star, Start and Timer work on all of them; the chosen level and length are remembered.
- Offline cache v136.

## 2026-12-29 — Change 13 of 20 (approved, published)
- Timer button added to each benchmark WOD page (opens the WOD timer already set for that workout: For Time, AMRAP or EMOM with its minutes; Fight Gone Bad as 17 one-minute rounds), to each Kettlebell routine beside Start, and to the top of Plan Today.
- Nothing starts until Start is tapped. Stretches and Pilates already time themselves in follow-along; lift rest and interval timers are unchanged.
- Offline cache v135.

## 2026-12-29 — Change 12 of 20 (approved, published)
- One shared How-to pop-up (`howSheet`): demo clip or moving picture where one exists (otherwise the still picture), muscle map and technique notes.
- Opens from Recommended and Travel Buddy rows (tap the exercise), Plan Today and My Routines (a "How to do it" button in the opened exercise), and Kettlebell, Stretches and Pilates Studio rows. Animations still missing are change 18.
- Removed the "How to" wording after each exercise row (the rows still open the pop-up).
- Offline cache v134.

## 2026-12-29 — Change 11 of 20 (approved, published)
- Hint wording: "Tap to open. Hold to move. Star to save to My Routines." on Recommended (new line), Kettlebell, Stretches and Pilates Studio; "Tap to open. Hold to move. Star to save to Favourites. Swipe left to remove." on Plan Today.
- Offline cache v132.

## 2026-12-29 — Change 10 of 20 (approved, published)
- New "Last Trained" card: fixed above Plan Today, always open, one line for each of the three most recent training days before today, with a coloured dot (Skill, Lift, WOD, Routine) beside each exercise and "+N" for more. Tap a line for the full day; tap an exercise to open it. Not movable.
- Offline cache v131.

## 2026-12-29 — Change 9 of 20 (approved, published)
- Recommended workouts are now collapsible cards, like Kettlebell and Stretches: tap the heading to open, press and hold it to move. They start closed; hold list `rec`. Order saved as `settings.recOrder` (included in backups); a card that is not currently shown keeps its place.
- Offline cache v129.

## 2026-12-29 — Change 8 of 20 (approved, published)
- Removed the "Dashboard order" section (and its reset button) from Settings. Today, Recent PRs and Progressions are still reordered by press and hold on the dashboard; the saved order is unchanged.
- Offline cache v127.

## 2026-12-29 — Change 7 of 20 (approved, published)
- Removed the "This week buttons" section from Settings. Press and hold the calculator or timer on the dashboard to swap them (hold list `weektools`, side-by-side drag via `across: true`). The saved order is unchanged in backups.
- Offline cache v126.

## 2026-12-29 — Change 6 of 20 (approved, published)
- Dashboard: Today, Recent PRs and Progressions (everything under Plan Today) can be pressed and held to reorder. Today is now also in Settings' dashboard order (to be removed in change 8).
- Offline cache v125. Tested with simulated touch, not on a real iPhone.

## 2026-12-29 — Change 5 of 20 (approved, published)
- Training calendar: left/right arrow keys move the chosen day by one, up/down by a week, changing month as needed. Future days are not selectable.
- Offline cache v124.

## 2026-12-29 — Change 4 of 20 (approved, published)
- Removed "No demo video for this one yet" everywhere.
- Kettlebell, Stretches and Pilates how-to pages: the large bottom "Done" is now an "X" close button at the top right, in the chosen highlight colour, and it stays there while scrolling. The page now opens at the top.
- Offline cache v123.

## 2026-12-29 — Changes 2 and 3 of 20 (approved, published)
- Tapping the Next Rep logo or name goes to the dashboard, like Home (`index.html`: `.brand` is now a button with data-view="home"; small `button.brand` reset at end of `styles.css`).
- Settings "Button order" is now "Arrange Header Categories" (`app.js`).
- Offline cache v121 (includes change 1).

## 2026-12-29 — Change 1 of 20: "Pilates Studio" (approved, published)
- Renamed the Pilates section to "Pilates Studio": Routines tab, back button on All Pilates movements, search group heading and "Shows under" choice. Travel Buddy's "Pilates" workout style and movement names are unchanged. Offline cache v120.
- Full numbered list of requested changes: `ROADMAP.md`.

## 2026-12-29 — Moving pictures, batch 4 (approved, published)
- Slow moving pictures for leg pull front, leg pull back, kneeling side kick, corkscrew, ball swan and rocking. Made from the still pictures, no picture or video credits.
- Script: `video-work/moving-pictures/batch4.py`; shared clip `batch4-preview.mp4`.

## 2026-12-29 — Single-leg kick picture redrawn (approved, published)
- New still picture `app/figs/pisinglekick.webp` (drawn, then raised shin lengthened; used picture credits). Sources in `video-work/single-leg-kick/`.

## 2026-12-29 — Moving pictures, batch 3 (approved, published)
- Slow moving pictures on the follow-along screen for the hundred, ring hundred, ball hundred, leg circles and shoulder bridge. Made from the still pictures, no picture or video credits.
- Script: `video-work/moving-pictures/batch3.py`.
- Single-leg kick pulled from this batch: the cut-and-move versions were not anatomically believable. It keeps its original still picture until a properly drawn one is made.
- Checked all moving pictures and the five video clips. Fixed see-through cuts that showed as black lines on the shoulder (ball bridge, ring bridge), a smudge on the hip (side-lying leg lift) and a nick on the thigh (leg circles): `video-work/moving-pictures/cleanup.py`.

## 2026-12-28 — Moving pictures, batch 2 (approved, published)
- Slow moving pictures on the follow-along screen for ball bridge, ball side leg lift, side-lying leg lift, band swan, swimming and rolling like a ball. Made from the still pictures, no picture or video credits.

## 2026-12-28 — Ring, ball and band Pilates (approved, published)
- Routines, Pilates: "Props you have" buttons (Ring, Ball, Band). Choose any mix; none gives the mat session.
- With two or three props, sessions blend their movements, keep each prop's movements together and stay about the same length.
- 24 new movements with pictures (8 ring, 8 small ball, 8 band), with cues and muscles used.
- Beginner, intermediate and advanced sessions in 15, 30, 45 and 60 minutes for every mix of props. Mat sessions are unchanged.
- Ring and ball hundreds count in beats on the follow-along screen, like the mat hundred.
- Test: the ring bridge now moves slowly on the follow-along screen (made from the still picture, no video). It holds still while paused or if the phone's Reduce Motion is on.
- Sessions are suggestions and can be starred and edited in My Routines.

## 2026-12-27 — Purple calendar dot for routines (approved, published)
- Anything logged from a routine (follow-along screen, or Start then logging in Plan Today) shows as a purple "Routine" dot on the Home week and the month calendar, not as Skill, Lift or WOD.

## 2026-12-27 — Follow-along screen for stretches and Pilates (approved, published)
- Start on a stretch or Pilates routine (also saved copies in My Routines) now opens a guided screen: picture, countdown, sets and sides, a cue, what is next, beeps, Pause, Back, Skip, "+15 seconds" and "Done, next" for reps, and a change-over time of 5 to 20 seconds.
- The screen is kept awake, and the session pauses if you leave the app.
- At the end, one tap saves only what you did to your log, with Undo. It no longer goes through Plan Today.

## 2026-12-27 — Movement menu only when there is a choice (approved, published)
- In today's plan, the menu is hidden for exercises with one version (such as stretches), and is now labelled "Variation" where there are several.

## 2026-12-27 — Star and arrow swapped in Routines (approved, published)
- On drop-down routines in Kettlebell, Stretches and Pilates, the star now sits left of the arrow, and the arrow is at the far right.

## 2026-12-27 — Pilates moved under Routines (approved, published)
- New Pilates tab in Routines: mat sessions for Beginner, Intermediate and Advanced at 15, 30, 45 and 60 minutes, with level and length filters, drop-down rows, star, how-to, muscle map and Start.
- Added 22 classic mat movements with pictures (37 Pilates movements in all).
- Pilates movements left Body Exercises and are under "All Pilates movements", with history unchanged. The Pilates equipment filter there was removed.
- Still to do: ring, ball and band sessions.

## 2026-12-27 — Drop-down routines in Kettlebell and Stretches (approved, published)
- Each routine is now a closed row: tap to open, press and hold to move. The order is remembered and included in backups.
- The muscle map shows as part of the opened routine instead of having its own drop-down.
- "My kettlebells" is a drop-down too, and its closed row lists the bells you have marked.
- A star replaces the Save button on stretch, kettlebell and recommended routines. Tap to save to My Routines, tap again to remove (it asks first if the saved copy was changed). Travel Buddy keeps its Save button.

## 2026-12-27 — Stretches moved under Routines (approved, published)
- Routines sections now sit in two rows (My Routines, Recommended; Kettlebell, Stretches) with Travel Buddy full width underneath.
- Kettlebell is its own section; the switch inside Recommended is gone.
- Stretches left the top bar. Added seven ready-made stretch routines, including Daily flexibility and After running, each with how-to, muscle map, Start and Save.
- The full list of single stretches is still there under "All stretches", with history unchanged.

## 2026-12-27 — Kettlebell routines (approved, published)
- Routines > Recommended now has a "Kettlebell" view: mark your bells (one or a pair), with colour-coded bands and the weight in kg or lbs.
- Six starting routines with single or double options, how-to pages, body map, Save and Start (weights carry into Plan Today).
- Kettlebell bands are brighter and wider, and unmarked bells are no longer dimmed.
- Nine new kettlebell lifts and pictures. New file `kettlebell.js`.

## 2026-12-27 — Travel Buddy outline removed (approved, published)
- The highlight-colour outline on the Travel Buddy tab is gone; it looks like the other two tabs again.

## 2026-12-27 — Stretches, Pilates, women's focus options and resistance bands (approved, published)
- New Stretches tab with 20 stretches grouped by body area, your own stretches supported; never recommended as training.
- 15 Pilates mat moves (new Pilates filter in Body Exercises), 8 glute and pelvic floor moves, 10 resistance band moves; 53 new pictures. New file `moves.js`.
- Travel Buddy: Pilates and Stretch and mobility styles; Glutes focus; Stretch cool-down (on by default), Low impact, Pelvic floor and core, Bone strength options; Resistance band equipment.
- "Shows under" now chooses between Skills, Body Exercises and Stretches. Tabs stay in two rows on phones. Sets and reps boxes show three-digit numbers.
- Travel Buddy tab in Routines has a bright outline in your chosen highlight colour.
- Pregnancy and postpartum programs deliberately left out (they need individual screening).

## 2026-12-27 — Travel Buddy, step 2: CrossFit / Functional and levels (approved, published)
- New Style choice: Strength or CrossFit / Functional. New Level choice for both: Beginner, Intermediate, Advanced (moves, sets and rest change).
- CrossFit workouts have a warm-up, a strength or skill piece (30 minutes and longer) and a timed workout: as many rounds as possible, every minute on the minute, or for time (not for beginners by default, but can be picked).
- Format, minutes and rounds can be changed; "Start workout timer" uses the app's timer. Start and Save keep the workout and timer with Plan Today or the routine.
- Added Medicine ball and Climbing rope to the equipment choices.
- Resistance bands move to a later step, after Pilates.

## 2026-12-27 — Travel Buddy, step 1 (approved, published)
- New third tab in Routines: pick a body area (Full, Upper, Lower, Core, Arms), a time (15, 30, 45 minutes or 1 hour) and the equipment you have, and get a suggested workout (new file `travelbuddy.js`, works offline).
- Change sets, reps or minutes, swap, remove or add exercises, get a new mix, save to My Routines or start it in Plan Today.
- Seven cardio machines added as body exercises with new pictures: Treadmill, Rowing machine, Stationary bike, Air bike, Ski machine, Elliptical, Stair climber. They are logged in minutes.
- Plan Today now keeps an exercise twice when a routine lists it twice (cardio at the start and end).
- Step 2 (resistance bands) comes after approval.

## 2026-12-27 — Seventeen body exercise pictures replaced (approved, published)
- Own pictures for Dead hang, Scapular pull-up, Pike push-up, Bench dip, Ring push-up, Decline push-up, Plank shoulder tap, Mountain climber, Bicycle crunch, Russian twist, V-up, Dead bug, Lying leg raise, Cossack squat, Wall sit, Broad jump and Tuck jump (they borrowed pictures that showed a different movement).
- The other 13 still borrow a close match.

## 2026-12-27 — Ten new body exercise pictures (approved, published)
- Bear crawl, Bird dog, Calf raise, Glute bridge, High knees, Inchworm, Jumping jack, Nordic curl, Side plank and Superman have their own picture instead of the generic one.

## 2026-12-27 — Simpler Body Exercises pages (approved, published)
- Tapping a body exercise opens a page like Lifts: a Log tab (Log today, best and history) and an Info tab (body map and how to do it).
- Stages and progress bars removed from body exercises, including from Progressions on Home, recommendations and the "+ Exercise" list. Anything already logged stays saved.
- Capsules show your best instead of a percentage.
- Still to do: new pictures, starting with the 10 exercises that show the generic one.

## 2026-12-27 — All tabs visible; strength chart moved to Ratios (approved, published)
- On phones the section tabs show in two rows, so none are hidden off the edge.
- The "Strength to bodyweight" chart moved from Metrics to the bottom of Ratios, with its own time-range buttons. Metrics keeps body measurements.

## 2026-12-27 — Four more skills in the library (approved, published)
- Added to the Skills "+" list: Crossover double-unders, Pegboard climb, Deficit handstand push-up and Handstand pirouette, each with stages, how-to and muscles used. Stages and targets are starting suggestions and can be edited. They use the pictures of the closest existing movement.

## 2026-12-27 — + Add button on Progressions (approved, published)
- Progressions on Home has a "+ Add" button that lists skills you removed from it, replacing the "removed · add back" button.

## 2026-12-27 — Squat clean cue wording (approved, published)
- The Squat clean cue "Push the floor away slowly, then speed up past the knees." is now "Push the floor away with your legs under control, then speed up past the knees."

## 2026-12-27 — Machines set up like Lifts (approved, published)
- The Machines footnote now matches Lifts.
- Machines can have strength targets: once logged they appear under "Machines" on the Ratios page, and the Machines page shows the percentage toward the target. No targets are preset. Logged machines are also in the strength trend, calculator and strength ratios CSV.

## 2026-12-27 — Lifts Log heading (approved, published)
- The Lifts page heading "Lift log" is now "Lifts Log", matching "Machines Log".

## 2026-12-27 — Machines Log and Lifts Log wording (approved, published)
- The Machines page heading is now "Machines Log" and its search box says "Search My Machines Log". The Lifts search box says "Search My Lifts Log".

## 2026-12-27 — Lifts and Machines: Most recent order (approved, published)
- Lifts are now listed newest logged first, each showing when it was last logged; lifts with no logs are at the end, alphabetically. This replaces the alphabetical order on both Lifts and Machines.

## 2026-12-27 — Search on Lifts and Machines (approved, published)
- A "Search My Logs" box under the page heading narrows the list by name as you type.
- Every search box (Lifts, Machines, Add a movement, movement library) has an ✕ on the right to clear it.

## 2026-12-27 — Collapsible Settings sections (approved, published)
- Appearance (with light and dark colours), Button order, "This week" buttons, Dashboard order, and Import and spreadsheets now open on tap, one at a time. Backup stays open at the top.

## 2026-12-27 — Skills heading (approved, published)
- The Skills page heading "Movement progressions" is now "Skills Progressions".

## 2026-12-27 — Plan Today wording (approved, published)
- Empty plan message now says "Add what’s on today’s workout agenda. You’ll see what you lifted last time, and a target for today’s effort."

## 2026-12-27 — Info button in Add a movement (approved, published)
- Each movement in the list has an "Info" button between the star and Add: description, muscle map, how to, and a Back button that returns to the same place in the list (also in routine and log pickers).
- Added starting-suggestion muscle lists for skills, body exercises and workouts, and short descriptions for the built-in lifts.

## 2026-12-27 — Info videos play in the window, arrow for full screen (approved, published)
- The video starts by itself in the window at the top. A new arrow button opens full screen; if the phone opens full screen on its own, the app closes it.
- In some in-app browsers on iPhone that force full screen, it waits for a tap instead.

## 2026-12-27 — Simpler stage Info screen (approved, published)
- Removed "Demo clip", "Group", "Completed" and "Date completed" from stage details (Skills and Body Exercises). Notes, stage name, completion criterion and Delete stage stay. Saved values are kept; stages are still ticked off on the previous page.
- Step 2 (iPhone app) is on hold until these changes are done.

## 2026-12-27 — Step 2: iPhone project (waiting for approval)
- Added a Capacitor 9 iOS project (app name Next Rep, bundle ID com.baileyboyz.nextrep), delivered as ios/nextrep-ios.zip with a README ("Run on iPhone").
- Added app icon, dark launch screen and status bar text that follows Light or Dark.
- No change to the web app. Not yet built in Xcode or run on a phone.

## 2026-12-27 — Step 9c: Hold and swipe for lift lists and history; Info tab (approved, published)
- Skill stages: no hold to move and no swipe (user decision). "Edit stages" button removed, and the "Edit" button on a stage's how-to (text is read only; saved text still shows). Skills you made yourself keep "Skill settings" and "Add stage". Tapping the three dots still opens the stage details, including Delete stage.
- Skill stages: one "Info" button replaces the three dots and play button. It opens the video (or "Video coming soon"), how-to and details, with a "Back" button at the top.
- Lift and machine pages: the "How to" tab is now "Info", and its "Edit" button (how-to text and muscles) is removed. Previously saved edits still show.
- Lift and machine edit lists: hold to move, swipe left to delete (still asks first if there are logged sessions). Arrows and trash buttons removed.
- Logged history (skill log, lift and machine sessions, WOD results, body metrics): swipe left to show "Delete", then tap it. A long swipe never deletes on its own. Undo included.
- Delete buttons in the edit screens are unchanged. Offline cache v91.
- Tested in a simulated phone browser only.

## 2026-12-27 — Step 9b3: "Last trained" label (approved, published)
- Changed: Plan Today cards say "Last trained" instead of "Last time". Offline cache is v85.

## 2026-12-27 — Step 9b2: Plan Today cards open on tap and can be reordered (approved, published)
- Changed: each movement in Plan Today starts as a compact row with its name and target (or what was logged). Tap it to show everything; tap again to close.
- Added: hold a movement's top row to drag it into a new order. Swipe left still removes. Alt + arrows works on a keyboard.
- Technical: which cards are open is not saved. Offline cache is v84.

## 2026-12-27 — Step 9b: Hold and swipe in Routines, Plan Today and Favourites (approved, published)
- Changed: exercises inside a routine are reordered by holding and dragging, and removed by swiping left. The arrow buttons are gone. Tapping still opens the exercise's settings, which keeps its Remove button.
- Changed: Plan Today cards are removed by swiping left; the Remove button on each card is gone. Typing in a card's boxes is unaffected.
- Changed: Favourites show one per row (they stay A to Z), removed by swiping left instead of the star.
- All removals can be undone. Keyboard: Delete removes, Alt + arrows moves routine exercises.
- Technical: offline cache is v83.
- Next: 9c stages, lift and machine lists, and logged history.

## 2026-12-26 — Step 9a: Hold to move in Settings (approved, published)
- Changed: Button order, "This week" buttons and Dashboard order are now rearranged by holding and dragging, the same way as Progressions.
- Removed: all the arrow buttons in Settings. "Reset to original order" stays.
- Technical: one shared hold and swipe behaviour for every list marked `data-hold`, which also scrolls inside the Settings panel. Offline cache is v82.
- Next: 9b Routines, Plan Today and Favourites; 9c stages, lift and machine lists, and logged history.

## 2026-12-26 — Step 8b: "Back" button (approved, published)
- Changed: anything opened from Home (Progressions, Recent PRs, favourites, Today, Plan Today) now has a "Back" button instead of "Home". It still returns to the same place on Home. Items opened from a tab still show that tab's name.
- Technical: offline cache is v81.

## 2026-12-26 — Step 8a: Progressions on Home (approved, published)
- Changed: "Next milestones" is now "Progressions", on Home and under Dashboard order in Settings.
- Added: press and hold a movement to drag it up or down. The order is remembered; newly started movements go to the bottom.
- Added: swipe left to show a red Remove button, or keep swiping to remove straight away, with Undo. This only takes it off the Home list: the skill, stages and log stay in their tab.
- Added: "removed · add back" under the list when something has been removed.
- Also: works with a mouse, and with Alt + arrow keys and Delete on a keyboard.
- Data: two new settings, `progOrder` and `progHidden`, included in JSON backups.
- Technical: offline cache is v80.

## 2026-12-25 — Step 7d: Home and Settings buttons swapped (approved, published)
- Changed: in the top bar, Settings is now to the left of kg/lbs and Home is in the top-right corner. Both work as before.
- Technical: offline cache is v79.

## 2026-12-25 — Step 7c: tidier Home (approved, published)
- Changed: the Bodyweight tile is off Home. Metrics already shows the latest weight and 7-day average at the top.
- Changed: Last backup, the next due date and the export button moved from Home to the top of Settings. Import and the CSV exports stay at the bottom of Settings.
- Removed: the eye button that hid bodyweight, since it no longer shows on Home.
- Same as before: the weekly backup reminder still appears when a backup is due.
- Technical: offline cache is v78.

## 2026-12-25 — Step 7b: edit from the Today card (approved, published)
- Added: an Edit button beside every entry on the Home Today card. It opens that exact entry to change or delete. A day marked without numbers shows Add instead. Tapping the exercise name still opens the exercise.
- Added: a pencil on every history row in Skills, Body Exercises, Lifts, Machines and WODs, since tapping a row to edit it was not obvious.
- Fixed: moving a skill or body exercise entry to another date no longer leaves the old day marked as trained.
- Technical: offline cache is v77.

## 2026-12-25 — Step 7a: quick set and rep logging, and Today on Home (approved, published)
- Added: Skills and Body Exercises can log every set: reps (or seconds for holds) per set, up to 20 sets, plus added weight and box height as before. A new set copies the one before it. "Same as last time" fills in the last entry.
- Changed: "Log today" replaces both "Log reps" and "Trained today". Marking a day without numbers is now a button at the bottom of the log screen. The "Best reps" tab is now "Log".
- Added: a Today card on Home with each exercise, its sets and reps, and totals. Its Log button opens a picker (recent first) for any skill, body exercise, lift, machine or WOD.
- Changed: Plan Today logs all planned sets for skills. The picker lists exact name matches first.
- Changed: deleting the only entry of a day also removes that day's trained mark (with Undo).
- Unchanged: PRs, charts and suggestions still use the best single set. Older entries count as one set.
- Data: rep entries have an optional `sets` list; the reps CSV has a new last column `sets` (such as 10/10/7). Older backups and CSV files still import.
- Technical: offline cache is v76.

## 2026-12-25 — Step 6b: quick remove on Lifts, Machines and WODs (approved, published)
- Added: the same Edit button and red minus buttons on Lifts, Machines and WODs, with Undo. History is kept.
- Changed: "Edit list" on Lifts and Machines is now "Edit", to the right of the + button. The older list for renaming, reordering and permanently deleting opens from "Rename, reorder or delete" at the bottom while editing. It now closes when changing tabs.
- Technical: one shared set of helpers (`listEditing`, `editBtn`, `minusCapsule`). Offline cache is v75.

## 2026-12-25 — Step 6a: quick remove (approved, published)
- Added: an Edit button to the right of "+ Skill" on Movement progressions and "+ Exercise" on Body Exercises. While it is on, each item shows a red minus button that takes it off the list straight away, with Undo. Done turns it off, and so does changing tabs.
- Same as before: removing keeps all history, and the item can be added back from the + button. The Remove button inside each item still works.
- Technical: offline cache is v74.

## 2026-12-25 — Step 5b: Swap on every recommendation (approved, published)
- Changed: every recommended exercise now has a Swap button. It was hidden when the rules had no second choice. Swap now also offers exercises not tried yet, after the better matches, and exercises of another movement type when there are few matches. It is hidden only if the lists hold nothing else to offer.
- Changed: swapping one exercise no longer affects the others in the same workout.
- Changed: "Benchmark to repeat" is now "Benchmark workout", since Swap can also offer one not logged yet.
- Technical: offline cache is v73.

## 2026-12-25 — Step 5a: Recommended routines (approved, published)
- Added: a My Routines / Recommended switch in the Routines tab. Recommended shows up to five workouts: What you've trained least, Strength, Next skills, No equipment, and Benchmark to repeat (only when a logged workout is at least four weeks old).
- Added: each exercise shows why it was picked and has a Swap button for the next best choice. Start loads the workout into Plan Today; Save copies it to My Routines, where it can be edited.
- How it picks: fixed rules in the app, offline, no AI. It uses time since each kind of movement was last logged (including movements inside logged workouts), how the last session felt, stages, history and favourites. Only exercises already in the user's lists are used. Unlogged advanced exercises are left out unless starred or started; Next skills can include one, showing its next stage. No recovery or sleep data is used.
- Changed: the page title is replaced by the switch, so it isn't shown twice.
- Technical: nothing new is saved; picks are worked out each time the page opens. Offline cache is v72.

## 2026-12-25 — Step 4c: one create button (approved, published)
- Changed: an empty My Routines page shows only the large "Create a routine" button. The small "+ Routine" button at the top right appears once a routine is saved.
- Technical: offline cache is v71.

## 2026-12-25 — Step 4b: name a routine last (approved, published)
- Changed: "+ Routine" opens the exercise picker straight away. The name field now comes after the exercises, is optional and saves as it is typed. Unnamed routines show as "Untitled routine" and can be named later in Settings.
- Changed: saving today's plan as a routine no longer requires a name. A new routine left empty is discarded.
- Technical: offline cache is v70.

## 2026-12-25 — Step 4a: My Routines (approved, published)
- Added: a Routines tab, first in the row, holding the user's own named workouts. A routine can mix skills, body exercises, lifts, machines and WODs, each with optional sets, reps, and an interval or rest timer. Exercises can be reordered or removed; routines can be renamed, given a note, copied or deleted (with Undo).
- Added: Start loads a routine into Plan Today. It adds to what is already there, skips exercises already on the plan or no longer in the lists, and has Undo. Blank sets or reps get Plan Today's suggestion; weights always come from Plan Today.
- Added: "Save as a routine" on Plan Today, and "Choose a routine" when the plan is empty.
- Changed: skills and body exercises in Plan Today now have Sets, Interval and Rest timer, like lifts. With more than one set, the suggested reps are about three quarters of the best from the last year.
- Technical: saved in `routines`, included in JSON backups; older backups still restore. Existing saved tab orders get Routines added first. Offline cache is v69.

## 2026-12-25 — Step 3e: star on every exercise (approved, published)
- Added: the Favourites star on every open skill, body exercise, lift, machine and workout page, on the library's description pages, and on each Plan Today card. Before, it was only in the Plan Today picker.
- Changed: the hint in an empty Favourites list now says to tap the star on any exercise.
- Technical: one shared star button (`favBtn`, `toggleFav`), saved in `settings.favs` as before. Offline cache is v68.

## 2026-12-25 — Step 3d: box height on more exercises (approved, published)
- Added: the Box height field on Decline push-up, Pike push-up and Pistols.
- Added: a "Log box height" checkbox in the settings of every skill and body exercise, including the user's own. Turning it off keeps the heights already logged.
- Added: a second checkbox, "A lower box is harder", shown when box height is on. It decides whether a lower or higher box counts as a PR. On by default for Pistols, Air squat and Push-ups.
- Changed: the height filled in for a new entry is the last one used for the same movement.
- Technical: `logBox` and `lowerBox` are saved on the exercise only when changed from the default. Offline cache is v67.

## 2026-12-25 — Step 3c: box height (approved, published)
- Added: a Box height field (20, 24, 30 or any other height in inches) when logging reps for Box jump-over, Box jump, Burpee box jump-over and Box step-up. It is optional and starts from the last height used.
- Changed: for these exercises, bests and chart lines are kept separately for each height. More reps, more added weight or a higher box counts as a PR. Plan Today suggests a target at the last height used. Entries without a height still work.
- Technical: saved as `boxIn` (inches) in each best-reps entry, included in JSON backups and as a new last column `box_in` in the best-reps CSV. Older files still import. Offline cache is v66.

## 2026-12-25 — Step 3b: box jump-over (approved, published)
- Added: Box jump-over (up onto the box, step down the other side, then back) to Body Exercises. It has 6 editable stages: 2 box step-over stages first, then 4 jump-over stages. The tab now holds 52 exercises: 36 with no equipment, 16 with equipment.
- Changed: "Box jump-over" is no longer a movement option inside the library's Box jump, because it now has its own entry. Exercises already saved keep theirs.
- Technical: it uses the box jump figure. No images or videos were generated. Offline cache is v65.

## 2026-12-25 — Step 3a: Body Exercises tab (approved, published)
- Added: a Body Exercises tab next to Skills, holding 51 exercises: 39 new ones and 12 from the existing library. Push-ups moves there from Skills with its history. Like Machines, the list is put on the tab once; removed or deleted ones stay gone.
- Added: All (51), No equipment (36) and Equipment (15) buttons on the tab. The user's own exercises show only under All.
- Added: a "This is a body exercise" checkbox in the settings of every skill and exercise, to move it between Skills and Body Exercises.
- Changed: the Body tab is now called Metrics.
- Changed: the "+" button on Body Exercises opens only body exercises; the Skills library keeps the other 22. The Plan Today picker lists Body Exercises separately. On the dashboard, a body exercise appears once it has been started.
- Fixed: adding back a removed machine or body exercise no longer jumps to its page.
- Technical: body exercises are stored with the skills (`BODYWEIGHT` and `EQUIPMENT` in `app/library.js`, `seededBodyKeys` in the saved data). New exercises borrow the closest existing figure (`FIG_LIKE`); 10 show the standing figure. No images or videos were generated. Offline cache is v64.

## 2026-12-24 — Step 2z: kipping swing video (approved, published)
- Added: a realistic kipping swing video (`app/videos/kipping_swing.mp4` and poster), saved for offline use. Shown on the Kipping swing stages in Pull-ups and Toes-to-bar.

## 2026-12-24 — Step 2y: kipping pull-up video (approved, published)
- Added: a realistic side-on kipping pull-up video (`app/videos/kipping_pullup.mp4` and poster), saved for offline use. Shown on 4 stages: Kipping pull-up (Bar muscle-up), Kipping pull-up 10 reps and 20 reps (Pull-ups), Kipping pull-up 10 reps (Chest-to-bar).
- Added (work files, not part of the app): kipping swing test videos in `video-work/kipping-swing/`. The first was rejected (arm crossed his head, so it looked split); the second uses a slightly turned camera and is awaiting the user's opinion.

## 2026-12-24 — Step 2x: new low-bar transition video (approved, published)
- Added: a new realistic side-on video for the Low-bar transition stage in Bar muscle-up (`app/videos/low_bar.mp4` and poster), saved for offline use. It replaces the faulty one removed in Step 2w. It ends in the dip; the final press is covered in the written instructions.
- Added (work files, not part of the app): first kipping pull-up test video in `video-work/kipping-pullup/`, awaiting the user's opinion. Video set to be about two thirds men, one third women.
- Added (work files, not part of the app): second kipping pull-up test video with a smaller kick and legs together, awaiting the user's opinion.

## 2026-12-24 — Step 2w: remove three faulty videos (approved, published)
- Removed: false-grip hang video (hands and wrists look wrong) and low-bar transition video (athlete leans sideways along the bar, bar looks bent), and strict chest-to-bar video (legs drift sideways, chest contact not clear). All three stages keep their written instructions and have no video for now. Two videos remain: strict pull-up and weighted pull-up.
- Added (work files, not part of the app): `video-work/low-bar-transition/` with side-on stills and a new test video, awaiting the user's opinion.

## 2026-12-24 — Step 2v: bar movement videos (approved, published)
- Removed: all 9 animated videos (kipping swing, kipping pull-up, kipping chest-to-bar, high pull-up, banded and full bar muscle-up, hanging knee raise, strict and kipping toes-to-bar). The user does not like the animated style. Those stages have no video for now. The animated videos were never in the live app.
- Added: 5 realistic AI-generated demo videos in `app/videos/`: strict pull-up, weighted pull-up, strict chest-to-bar, false-grip hang, low-bar transition. Saved for offline use.
- Removed from the live app: the 4 original videos (kipping swing, hanging knee raise, strict and kipping toes-to-bar), where the athlete swung sideways along the bar.
- Added (work files, not part of the app): `video-work/kipping-pullup/` with two realistic side-on stills and instructions for a test kipping pull-up video. Not made yet.
- Not added: butterfly pull-up and butterfly chest-to-bar. The generated clips did not show a true butterfly.

## 2026-12-24 — Step 2u: Light theme (approved, published)
- Added: Settings → Appearance: Light, Dark, Auto. Auto follows the device's light or dark setting, also while the app is open. Dark stays the default. Highlight colours, logo, muscle maps, charts and progress fills have light versions. In Light the highlight colours are named Matcha, Berry Kiss, Deep Sea and Campfire.
- Added: Light and Dark each have their own highlight colour, chosen in two rows in Settings. Both start from the colour already in use.

## 2026-12-24 — Step 2t: athlete figures for all machines (approved, published)
- Added: athlete figures for the other 24 machines, so all 28 common machines now have their own.

## 2026-12-24 — Step 2s: common machines already on the Machines tab (approved, published)
- Modified: the 28 common strength machines are now added to the Machines tab automatically, once. Removed or deleted machines do not come back. Existing lifts, machines and history are not changed.

## 2026-12-24 — Step 2r: machine checkbox in settings only (approved, published)
- Modified: the "This is a machine" checkbox no longer appears when adding a new lift or machine; the new item goes to the tab it was added from. The checkbox stays in settings, to move an item between Lifts and Machines.

## 2026-12-24 — Step 2q: Machines tab and Home button (approved, published)
- New "Machines" tab. It starts empty; "+ Machine" offers 28 common strength machines or lets you create your own. Logging, PRs, charts, how-to and muscle map, Plan Today, Favourites and the calendar work as for lifts. No strength targets (not in Ratios, strength trend or calculator).
- An existing lift can be moved to Machines from its settings.
- Assisted pull-up left out: on that machine more weight means easier, so records would be backwards.
- Home is now a house button beside kg/lbs, making room for the new tab.
- Sample athlete figures for Leg press, Lat pulldown, Chest press and Leg extension; other machines use the general figure for now.

## 2026-12-24 — Step 2p: Favourites in Plan Today (approved, published)
- In "Add to today", every lift, skill, workout and library search result has a star. Starred movements appear in a "Favourites" group at the top. Tap the star again to remove it; history and lists are not affected. Saved with your data and included in JSON backups.
- Plan Today now has its own collapsible "Favourites" section: tap a movement to add it to today, or tap its star to remove it (with Undo).
- Plan Today order: the "Add what's on today's board" message (empty plan only), "Add a movement", today's movements, then Favourites.

## 2026-12-24 — Step 2o: Calendar button beside Today (approved, published)
- The calendar button moved up to the "This week" row, left of Today. The row below holds the tools (calculator, timer), which can still be moved left or right in Settings.

## 2026-12-24 — Step 2n: WOD timer and movable Home buttons (approved, published)
- New timer button in "This week": For Time (optional time cap), AMRAP (round counter), EMOM (your interval and rounds) and Tabata (work, rest, rounds). 10-second countdown, beeps, large clock, pause and reset; settings remembered. Mid-workout Close and Reset need a second tap. Results are not saved to the WOD log yet.
- Calendar, calculator and timer buttons can be moved left or right in Settings.
- Today and the week arrows moved up beside the "This week" heading, leaving the row below free for more buttons.

## 2026-12-24 — Step 2m: Compact week at top and weight calculator (approved, published)

### Added
- Calculator button on the week card: percentages of a one-rep max (filled from the lift log, editable) and plates for each side, with adjustable bar weight and plate set, in kg or lbs.

### Modified
- "This week" is now above "Plan Today"; tap a day to see its sessions. Calendar button is larger.
- Removed the "Dashboard" heading, date and large logo.
- "Dashboard order" now covers Recent PRs and Next milestones.
- Offline cache is `nextrep-shell-v40`.

## 2026-12-24 — Step 2l: Saved-data safeguard (approved, published)

### Added
- If saved data cannot be read, the app now shows a recovery screen (try again, save a copy, restore a backup) and writes nothing over it. A confirmed restore first sets the unreadable data aside.

### Modified
- Offline cache is `nextrep-shell-v39`.

## 2026-12-24 — Step 2k: Collapsible Recent PRs and dashboard order (approved, published)

### Added
- Arrow on "Recent PRs" to collapse or expand it; the choice is remembered.
- "Dashboard order" in Settings to move This week, Recent PRs and Next milestones up or down, with a reset. Saved and included in JSON backups.

### Fixed before publishing
- A loading error in the first preview of this step left the app empty. Saved data from the live version is now tested as loading intact.

### Modified
- Offline cache is `nextrep-shell-v38`.

## 2026-12-24 — Step 2j: Hide bodyweight and collapse milestones (approved, published)

### Added
- Eye button on the dashboard Bodyweight box to hide or show the weight and 7-day average.
- Arrow on "Next milestones" to collapse or expand it.
- Both choices are remembered.

### Modified
- Offline cache is `nextrep-shell-v37`.

## 2026-12-23 — Step 2i: Today button and training calendar (approved, published)

### Added
- "Today" button on the dashboard week card, active after scrolling back.
- Calendar button opening a month view with coloured dots for skills, lifts and WODs, a training-day count, and the sessions for a tapped day.

### Modified
- Offline cache is `nextrep-shell-v36`.

## 2026-12-23 — Step 2h: Close button in Settings (approved, published)

### Added
- An "X" at the top right of Settings that stays in view while scrolling. The bottom "Close" button remains.

### Modified
- Offline cache is `nextrep-shell-v35`.

## 2026-12-23 — Step 2g: Button order (approved, published)

### Added
- "Button order" in Settings: move Skills, Lifts, Body, Ratios and WODs up or down, with a reset. Home stays first. The order is saved and included in JSON backups.

### Modified
- Offline cache is `nextrep-shell-v34`.

## 2026-12-23 — Step 2f: Stencil wordmark (approved, published)

### Modified
- "Next Rep" at top left and on the dashboard now uses the same military stencil lettering (Saira Stencil One, SIL Open Font License), drawn as shapes so it works offline.
- Offline cache is `nextrep-shell-v33`.

## 2026-12-23 — Step 2e: Remove from Progression List (approved, published)

### Added
- "Remove from Progression List" at the bottom of each skill, lift and WOD screen, with a confirm step and undo. History is kept (and included in JSON backups, not CSV).
- "Removed from your list" group with "Add back" on the "+" screen. Adding the same item from the library or Plan Today, or importing it from CSV, also brings the history back.

### Modified
- Offline cache is `nextrep-shell-v32`.

## 2026-12-23 — Step 2d: Settings and highlight colour (approved, published)

### Added
- Settings panel with "Highlight colour": Lime (default), Neon pink, Electric blue, Orange. Saved on the device and kept in JSON backups.

### Modified
- The "Next Rep" wording and logo on the dashboard follow the highlight colour.
- A gear icon (top right) replaces the download icon; backup, export and import now sit inside Settings.
- Offline cache is `nextrep-shell-v31`.

## 2026-12-23 — Step 2c: Rest timer (approved, published)

### Added
- "Rest timer" (0:30 to 5:00) beside the interval timer on lift cards: tap when a set is done, the rest counts down with beeps, then the next set and weight show. Pause and skip rest; same lighter/heavier and logging buttons. Choosing one timer turns the other off.

### Modified
- Offline cache is `nextrep-shell-v28`.

## 2026-12-23 — Step 2b: Coach's plan and interval timer (approved, published)

### Added
- Lift cards in Plan Today: Weights "Build up" gives a weight for every set, climbing from a starting weight (about 70% unless you change it) to the suggested top set, each one editable. The weight box reads "Starting kg/lbs".
- Interval timer ("every 1:00" to "5:00"): 10-second lead-in, beeps, set counter, current and next weight, lighter/heavier buttons, pause, skip, and logging with the sets filled in. Asks the phone to keep the screen on, where supported.

### Modified
- Offline cache is `nextrep-shell-v27`.

## 2026-12-23 — Step 2: Plan Today (approved, published)

### Added
- "Plan Today" button on the dashboard and a planner screen: add today's lifts, skills and workouts (from your own items or the library).
- Each card shows the last result, how long ago, the best, and an editable target. "Log what you did" opens the usual logging screen, filled in, and saves to the normal logs.
- Optional "How did it feel?" (Easy, About right, Hard) on lift, reps and workout entries; it shapes the next target.
- Target rules (starting points): easy goes up a step (2.5 kg or 5 lbs), about right repeats, hard eases off; after 6 weeks away about 10% lighter, after 4 months about 20%.

### Modified
- Backups now include today's plan and the feel ratings (CSV exports do not). Offline cache is `nextrep-shell-v25`.

## 2026-12-23 — Ready for GitHub Pages

### Added
- "Export now" button on the dashboard.
- The app asks the browser for persistent storage, where supported.

### Modified
- Extra spacing for iPhone safe areas (sides and top of sheets).
- Internal names now use Next Rep. Data saved by earlier builds is read and carried over, and older backups still import.
- Offline cache is `nextrep-shell-v24`; the app now only removes its own old caches.
- Changelog tidied for a public repository.
- Published with GitHub Pages: https://baileyboyz.github.io/next-rep/ (repository `Baileyboyz/next-rep`).

## 2026-12-23 — Fixed two upside-down figures

### Modified
- Redrew the Mary and Handstand walk figures: the head was the right way up on an upside-down body.
- Service worker cache `shell cache v23`.

### Removed
- `design/next-rep-all-figures.png` (out of date; the figures are in `app/figs/`).

## 2026-12-23 — New athlete figures and full names in the app (approved)

### Added
- 85 figures in `app/figs/`, so every library skill, lift and workout has its own picture. The figure list in `app/app.js` and the offline cache include them.

### Modified
- Replaced the 35 mannequin figures with the man and woman athlete figures. Muscle maps and demo videos are unchanged.
- "GHD sit-up" is now "Glute-ham developer sit-up" (search still finds the old name).
- Service worker cache `shell cache v22`. Data schema unchanged (7).

### Removed
- `design/figures/` and `design/next-rep-athlete-sample.png` (working copies; the figures now live in `app/figs/`).

## 2026-12-23 — Full names

### Modified
- Figure sheet now shows full exercise names instead of file codes, in alphabetical order.
- Preview only: "GHD sit-up" is now "Glute-ham developer sit-up" (search still finds the old name); offline cache v22. `app/` is unchanged until approved.

## 2026-12-23 — Own figure for every movement (preview only)

### Added
- 85 athlete figures for the library skills, lifts and workouts that used the standing kettlebell figure. Saved in `design/figures/` (120 files in all); sheet `design/next-rep-all-figures.png`.

### Modified
- Redrew squat clean, squat snatch, bar muscle-up and Cindy so they no longer look like other figures.
- Preview only: the figure list and offline cache (v21) include the new files. `app/` is unchanged until approved.

## 2026-12-23 — Athlete figures: full set (preview only)

### Added
- `design/figures/`: 35 AI-generated athlete figures (man and woman, alternating), 448 px WebP, same file names as `app/figs/`. Sheet: `design/next-rep-all-figures.png`.

### Modified
- The hosted preview uses the new figures (preview cache v20). `app/` is unchanged until approved. Muscle maps and demo videos are unchanged.

### Removed
- `design/test-batch/` (replaced by the full set).

## 2026-12-23 — Athlete figures: test batch (not in the app)

### Added
- `design/test-batch/`: new deadlift (man), back squat (woman), pull-up (man) and snatch (woman) figures plus a comparison sheet. Awaiting approval; no app files changed.
- Decision: replace only the figures. Muscle maps and demo videos stay as they are.

## 2026-12-23 — Athlete artwork sample (not in the app)

### Added
- `design/next-rep-athlete-sample.png`: AI-generated male and female deadlift mock-up, proposed to replace the mannequin figures. Awaiting approval; no app files changed.

## 2026-12-23 — Audit fixes

### Modified
- Fixed a harmless error when a form was closed before its first field was selected.
- Checked at 320, 360 and 390 px: no wrapping tab labels or lines between bullets on the screens tested. No change was needed for either.
- Service worker cache `shell cache v19`. Data schema unchanged (7).

## 2026-12-22 — Step 6d: description pages and muscle map

### Added
- Every skill (34) and lift (49) in the library opens a description page: lifts show the muscle map and how-to; skills show their stages and how-tos, with the demo clip where one exists. Items without a clip say so. Add, Undo and "Open mine" work from the page.
- Lift pages have two tabs, Log and How to. "How to" shows front and back body drawings with primary muscles in orange and secondary in yellow, plus setup, cues and common faults.
- Muscles and how-to text are editable per lift, with "Restore defaults". A custom lift starts blank unless its name matches a library lift.
- `app/liftguide.js` (muscles and how-tos for 49 lifts; starting suggestions) and `app/anatomy.js` (body drawing).
- Sources: body drawing adapted from https://github.com/HichamELBSI/react-native-body-highlighter (MIT licence, included in the file). Muscles cross-checked with https://github.com/yuhonas/free-exercise-db (public domain) and adjusted by judgement. Technique text is general coaching notes.

### Modified
- Lifts store two new optional fields, `howTo` and `muscles` (empty = use the default). Included in JSON backups, not in CSV. Existing data is unchanged; schema stays 7.
- Service worker cache `shell cache v18`.

## 2026-12-22 — Step 6c: movement library

### Added
- "Add from the library", opened from every "+" button: Skills, Lifts and WODs tabs, one search across all three (understands common short names such as RDL, T2B and KB swing), Add/Open buttons, Undo, and "Create your own". Works offline.
- 85 new optional items in `app/library.js`: 21 skills, 32 lifts, 32 workouts. Built-in items are listed too, so a deleted one can be added back. Nothing is added to my lists automatically.
- Each library skill has starting stages and one how-to shared by its stages. Stages, targets and how-tos are suggestions and general technique notes, all editable. Library items use the general figure and have no demo clips; library lifts have no ratio target.
- Workout sources: https://www.crossfit.com/girls-23lknwd, https://www.crossfit.com/heroes and the individual pages under https://www.crossfit.com/benchmark/. Movement names: https://www.crossfit.com/crossfit-movements

### Modified
- Two items in the same list can no longer have the same name (ignores case, plurals and common short names).
- Fight Gone Bad and Filthy 50 use several loads, so the extra ones are written in the workout text in both units.
- Service worker cache `shell cache v17`. Data schema unchanged (7).

## 2026-12-22 — Step 6b: seven more skills

### Added
- Ring muscle-up, ring dip, handstand walk, pistol squat, rope climb, push-up and wall walk: 44 stages, each with a how-to, plus a figure per skill and suggested movements for the best-reps log. All are starting suggestions and editable. No demo clips for these yet.
- Main technique sources: https://www.crossfit.com/essentials/crossfit-ring-training-part-2, https://www.crossfit.com/essentials/crossfit-ring-muscle-up-rx-plan, https://www.crossfit.com/essentials/crossfit-handstand-walking-rx-plan, https://www.crossfit.com/essentials/the-single-leg-squat, https://www.crossfit.com/essentials/the-rope-climb-wrapping, https://www.crossfit.com/essentials/hspu-and-you-master-the-movement, https://games.crossfit.com/workouts/open/2025/3?division=14. Stage order, rep targets and hold times are my suggestions, not CrossFit standards.

### Modified
- Dashboard "Next milestones" lists only skills already started, with a button to the rest. If none are started, it lists all.
- Existing data keeps all ticks, reps and practice dates. A skill already added by hand under one of the new names is kept, not duplicated; deleted skills stay deleted.
- Service worker cache `shell cache v16`. Data schema unchanged (7).

## 2026-12-22 — Step 6a: more exercises

### Added
- 11 lifts, each with its own figure: front squat, overhead squat, dumbbell bench press (flat), dumbbell overhead press, push press, power clean, hang power clean, clean and jerk, power snatch, barbell curl, dumbbell curl. They start without a ratio target.
- Daniel (Hero workout, scored by time) with its own figure. Source: https://www.crossfit.com/benchmark/daniel
- "Log weight per hand" option in Lift settings, on by default for the three dumbbell lifts. Log sheet, lift page, Ratios and dashboard then say "per hand". Lift CSV has a new last column, `per_hand`.

### Modified
- "Clean" is now "Squat clean" and "Overhead press" is now "Strict overhead press". User-renamed items are left alone, and older CSV files with the old names still match.
- Existing data keeps all sessions, targets and deletions. A lift or WOD already added under one of the new names is kept, not duplicated.
- Capsule names can use three lines so long names are not cut off.
- Data schema 7; service worker cache `shell cache v15`.

## 2026-12-22 — New name and logo

### Added
- Logo: a barbell with two arrows rising above the bar: header mark, browser icon and home screen icons (plus one sized for Android's cropped shapes).
- Handwritten "Next Rep" over the barbell on the dashboard (`app/icons/wordmark.svg`). Lettering drawn from the open-licensed Caveat Brush font.

### Modified
- The app name in the header, page title, home screen label and messages. Exported files now start with `next-rep-`; backups made under the previous working name still import.
- Restoring a JSON backup now opens on the dashboard.
- Service worker cache `shell cache v14`. Internal storage names are unchanged, so saved data carries over.

## 2026-12-22 — Step 5: dashboard (home screen)

### Added
- Home tab, first in the row. The app now always opens here.
- Bodyweight tile: latest weigh-in and 7-day average. Tapping it opens Body.
- Last backup tile: date of the last JSON export, days since, and when the next is due (turns amber when a week has passed). Tapping it opens Backup & data. The weekly reminder is unchanged.
- Week view, Monday to Sunday, with colored dots for skills, lifts and WODs, a list of what was trained each day, and arrows for earlier weeks.
- Recent PRs: the five newest across best reps, lifts and WODs. First logs are not counted as PRs.
- Next milestones: each skill's next unfinished stage, progress bar and days since last practiced. Practice counts when a stage is ticked, reps are logged or "Trained today" is tapped.
- Tapping an item opens its detail page, with a "Home" back button that returns to the same spot.

### Modified
- The dates refresh when the app is reopened after being left open overnight.
- Service worker cache `shell cache v13`. No data schema change; the dashboard only reads existing data.

## 2026-12-22 — Step 4: benchmark WODs

### Added
- WODs tab with Fran, Cindy and Murph, in the capsule layout, each with an AI-generated figure. Descriptions and Rx weights follow the CrossFit.com workout pages. "+ Workout" adds custom ones.
- Four ways to score: time, rounds + reps, total reps, or heaviest weight. The scoring type is fixed once results are logged.
- Result log with date, score, Rx or scaled, optional weight used and note. Edit, delete and undo.
- PR flag: a result that beats every earlier one of the same kind. Rx and scaled are compared separately. The first of each kind is marked "First Rx" or "First scaled". Ties are not PRs.
- Detail page with description, Rx weight, best Rx and best scaled, chart and history.
- Optional target per workout (none set by default), which fills the capsule.
- Name, description, weights, reps per round, target and notes are editable; workouts can be deleted. Deleted built-ins do not come back.
- Export workout results as CSV, and import them. JSON backups include workouts. CSV holds results only, not descriptions or targets.

### Modified
- Data schema v5 → v6 (`wods`, `seededWodKeys`). Existing data and older backups upgrade automatically. All weights are stored in kg.
- Messages now appear at the top while a form is open, so they no longer cover the Save button.
- Service worker cache `shell cache v12`, with the three new figures cached for offline use.

## 2026-12-22 — Capsule layout for Skills and Lifts

### Added
- Skills and Lifts open as rows of capsule buttons (two across on phones, three on wider screens), in alphabetical order. Each capsule is its own progress bar, filling left to right, with the percentage and any recent PR badge.
- AI-generated android still for each of the 12 built-in exercises (`app/figs/`), plus a general figure for custom ones. Cached for offline use.
- Tapping a capsule opens that exercise's detail page, with an "All skills" / "All lifts" back button. Tapping the tab also returns to the overview.

### Modified
- Skill capsules show the percentage of stages completed. Lift capsules show progress toward the Ratios target; without a target or bodyweight they show the lift's weight, or "No data" if nothing is logged.
- "Pull-up → Bar muscle-up" shows and sorts as "Bar muscle-up" in the overview. The stored name is unchanged.
- Removed the move up/down buttons in Skill settings, since skills are now alphabetical. Lift order can still be changed in Edit list and drives the Ratios tab.
- Service worker cache `shell cache v11`. No data schema change.

### Unchanged
- Demo videos, play icons and how-to descriptions, compared across all 47 stages.

## 2026-12-21 — Section tabs moved to a second row

### Modified
- The section tabs (Skills, Lifts, Body, Ratios, and later modules) now sit on their own row under the app name. The kg/lbs toggle and backup button stay at the top right.
- On phones the tabs spread across the full width, so all of them are visible without swiping. Spacing is tightened on screens 430 px wide or less, so six tabs still fit at 360 px. Sideways scrolling with edge fades stays as a fallback. On wider screens the tabs sit left-aligned.
- CSS only. Service worker cache `shell cache v10`.

## 2026-12-21 — Step 3b: strength ratios

### Added
- New "Ratios" tab in the top bar, after Body.
- Each lift is shown as a multiple of bodyweight: its best value ÷ the latest 7-day average bodyweight from the Body tab.
  - Each lift with a target has a progress bar toward it, plus a "Target met" badge.
  - Each row shows the target in weight at today's bodyweight and how much is left to go.
  - The page header shows a "met" count, e.g. "3 of 4 targets met".
- "Est. 1RM / Best single" switch to choose whether ratios use the best estimated 1RM or the heaviest logged 1-rep set. The choice is remembered.
- Target sheet: tap any lift to set, change or remove its target (0.05–5×). It shows a live preview of the target weight at today's bodyweight, plus a "Use suggested" button for built-in lifts.
- Starting-suggestion targets: Back squat 1.5×, Deadlift 2×, Bench press 1.25×, Overhead press 0.75×, Clean 1.25×, Snatch 1×. Custom lifts start with no target. All are editable, and a removed target stays removed.
- CSV export "Export strength ratios as CSV" (`lift,target_ratio,basis,lift_kg,bodyweight_kg,ratio`). CSV import sets targets by lift name (blank = no target).
- If there's no bodyweight yet, the tab prompts you to log one.

### Modified
- Lifts gain a `ratioTarget` field. Data schema v5; older data gets the suggested targets automatically.
- The lift list (names, order, add and delete) is still managed in the Lifts tab, and Ratios follows it.
- Service worker cache `shell cache v9`.

## 2026-12-21 — Step 3a: body metrics

### Added
- New "Body" tab in the top bar (after Skills and Lifts).
- Log sheet:
  - One entry per day, with date, bodyweight, and optional waist, body fat % and note.
  - "Log today" opens today's entry for editing if it already exists.
  - Saving onto a date that already has an entry replaces that entry, with undo.
  - Entries can be deleted, with undo.
- Summary card: latest weight, 7-day average with the change vs 30 days ago, and latest waist and body fat.
- Bodyweight chart: daily weigh-ins as dots, plus the 7-day moving average line. The average is the mean of weigh-ins in the 7 calendar days ending on each date.
- Strength-to-bodyweight trend: best estimated 1RM to date ÷ 7-day average bodyweight, using lift-log sessions.
  - The picker offers a total (Back squat + Overhead press + Deadlift) or any single lift; the choice is remembered.
  - Shows the current ratio and the change within the selected range.
- Waist and body fat chart, with a Waist / Body fat switch. It only appears once you've entered either.
- Range switch for all charts: 30 days, 90 days (default), 1 year, All.
- History list, newest first, showing the change vs the previous weigh-in. It shows 14 entries, then "Show all".
- CSV export "Export body metrics as CSV" (`date,bodyweight_kg,waist_cm,body_fat_pct,note`) and CSV import. Import merges by date and never deletes.
- The JSON backup includes body metrics, and the restore summary counts them.

### Modified
- Units: bodyweight follows the kg/lbs toggle. Waist follows it too (kg → cm, lbs → in). Data is stored in kg and cm, and unchanged numbers keep their exact stored value when you edit in lbs.
- Data schema v4 (adds `body`). Older data upgrades automatically.
- The weekly backup reminder now also counts body entries as activity.
- Service worker cache `shell cache v8`.

## 2026-12-20 — Play icon on stages with a demo clip

### Added
- Stages that have a demo clip now show a lime play icon next to •••. Tapping it opens the stage sheet with the video at the top. The icon follows the "Demo clip" setting, so it disappears if you choose "No clip" and appears if you add a clip to any stage.

### Modified
- Service worker cache `shell cache v7`.

## 2026-12-20 — Looping demo clips in the stage sheet

### Added
- The ••• stage sheet now shows a looping, muted, slow-motion demo video above "How to do it" when a clip exists for that stage. It has a pause/play button and a 0.5×/1× speed toggle, and is labelled as an AI-generated demo. With the system's reduced-motion setting on, it doesn't autoplay.
- Four AI-generated clips, reviewed for technique, in `app/videos/` (about 110 KB each, 640 px H.264, with a poster image):
  - `kip_swing`: Pull-ups › Kipping swing; Toes-to-bar › Kipping swing.
  - `knee_raise`: Toes-to-bar › Hanging knee raise.
  - `strict_t2b`: Toes-to-bar › Strict toes-to-bar.
  - `kipping_t2b`: Toes-to-bar › Kipping toes-to-bar, Sets of 5, Sets of 10+.
- New "Demo clip" picker in the stage Details. Options are Automatic (the built-in default), No clip, or any clip, so it works for custom stages too. It's stored as `stage.demo`: null means automatic, '' means none, or a clip key.
- Stages CSV gets a `demo_clip` column (auto / none / clip key). Older CSVs without it import as automatic.

### Modified
- The service worker precaches the clips for offline use and answers byte-range requests from the cache, which iPhone Safari needs. Cache is now `shell cache v6`.

### Notes
- 11 other generated clips were dropped for showing incorrect technique (chin or chest not reaching the bar, feet on the floor, or no actual transition). 9 more weren't generated because video credits ran out. Those stages show no clip for now.

## 2026-12-20 — Section tabs moved to the top bar

### Modified
- Section tabs (Skills, Lifts, and future modules) now sit in the top bar, right of the app name, instead of a bottom bar. kg/lbs toggle and backup button stay on the far right.
- When there are more tabs than fit (phones, once later modules are added), the tab strip scrolls sideways with a fade on the hidden edge; the active tab is scrolled into view.
- Removed the bottom bar spacing; toast back at the bottom of the screen. Slightly tighter top bar on screens 400 px wide or less. Service worker cache `shell cache v5`.

## 2026-12-20 — Step 2: lift log

Built on the existing app (skills module unchanged). Schema version 2 → 3; existing browser data gets the lift log added automatically, nothing else changes.

### Added
- Bottom navigation with two sections: Skills and Lifts. The app reopens on the last section used.
- Lift log with six starting lifts: Back squat, Deadlift, Bench press, Overhead press, Clean, Snatch.
- Lift list fully editable: add custom lifts, rename, add notes, reorder (Edit list → up/down), delete (with confirmation when sessions exist, and Undo).
- Log session sheet: date, any number of sets (reps + weight), "Add set" copies the previous set, live estimated 1RM preview, optional note. Edit or delete sessions (with Undo).
- Estimated 1RM per set with the Epley formula (a single counts as its own 1RM); session e1RM is the best set.
- PR badges: "1RM PR" when a session's estimated 1RM beats every earlier session; "nRM PR" (e.g. 5RM PR) when the heaviest set at a rep count beats the earlier best at that exact rep count. First session is tagged "First log". Lift card shows a PR badge for 14 days after a PR; PR toast on save.
- Per-lift card: best estimated 1RM, last session summary (sets × reps @ weight), last logged date; rep-max chips (heaviest weight at each rep count) and an offline SVG chart of estimated 1RM (solid) and top set (dashed) over time.
- Lift log CSV export (`lift, date, set, reps, weight_kg, est_1rm_kg, note`) and import (adds sessions; new lift names are created; nothing deleted).
- JSON backup now includes lifts; restore summary counts lifts and sessions. Backup reminder also counts lift activity.

### Modified
- All lift weights are stored in kg and follow the kg/lbs toggle; editing a session without changing a weight keeps the exact stored kg.
- Toast sits above the bottom navigation. Service worker cache `shell cache v4`.

## 2026-12-20 — "How to do it" technique notes per stage

### Added
- `app/howto.js`: default technique text for all 47 built-in stages across the six skills (standard, setup/sequence, cues, common faults, and drills to build it). Wording follows CrossFit movement standards where they apply (e.g. C2B chest contact at or below the collarbone, T2B both feet between the hands, HSPU head to floor with full lockout, BMU finish in support with locked arms).
- "How to do it" section at the top of each stage's ••• sheet, formatted with headings and bullets. Edit button turns it into a text box; "Restore default text" brings back the built-in version. User-added stages start empty.
- Stage field `howTo` in the data model. Older saved data is filled with the defaults on load; a how-to the user cleared stays empty.
- Stages CSV export/import gains a `how_to` column (files without it get the defaults).

### Modified
- Stage sheet title now shows the stage name and its criterion; form fields sit under a "Details" heading.
- `index.html` loads `howto.js` before `app.js`; service worker caches it (cache `shell cache v3`).

## 2026-12-19 — Expanded build, Step 1: movement progression module + kg/lbs toggle

Built on top of the original Step 1 code (nothing rebuilt). Schema version 1 → 2; existing browser data is migrated automatically.

### Added
- Five more skills, alongside the existing Pull-up → Bar muscle-up: Pull-ups (8 stages, incl. butterfly and weighted strict pull-up), Chest-to-bar (7), Toes-to-bar (6), Handstand push-up (7), Double-unders (7). All stages and criteria are editable starting suggestions.
- Add skill, skill settings (rename, description, movement list, move up/down) and delete skill (with confirmation and Undo).
- Notes field per stage (cues, what held you back), shown under the stage in the tree.
- Best-reps log per skill: movement, reps, optional added weight, date, note. Edit or delete entries (with Undo).
  - PR badge: an entry is a PR when no earlier entry for the same movement had at least as many reps at at least as much added weight. First entry per movement is tagged "First log". PR toast with badge; skill card shows a PR badge for 14 days after a PR.
  - Best-per-movement chips and an offline SVG line chart of running best reps over time, one line per movement (filled dot = PR).
- "Trained today" button per skill and a "Last practiced" line. Ticking a stage or logging reps also records a practice day (feeds the dashboard later).
- kg/lbs toggle in the top bar. All weights stored in kg; display and input convert. Editing an entry without changing the weight keeps the exact stored kg. Last chosen unit is remembered.
- Best reps CSV export (`skill, date, movement, reps, added_kg, note`) and import (adds entries; nothing deleted).

### Modified
- Skill cards are collapsible (first card opens by default), with Stages / Best reps tabs.
- Data model: `settings.weightUnit` replaced by `settings.unit` ('kg' | 'lb'); skills gain `key` and `movements`; best-reps entries now `{ id, date, movement, reps, addedKg, note }`; added `seededKeys` so deleted built-in skills are not re-added.
- JSON restore confirmation now counts logged reps; Backup & data sheet shows the unit setting.
- Service worker cache bumped to `shell cache v2`.

### Not yet built (later steps)
- Lift log, body metrics, strength ratios, benchmark WODs, dashboard.
- `focus` (current focus stage, drills, weekly volume) is still reserved in the data model but not in the UI; it isn't in the current spec.

## 2026-12-19 — Step 1: data model, Pull-up → Bar muscle-up, tap-to-tick, progress bar

### Added
- Static, offline-capable web app in `app/` (`index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `icons/`).
  - Dark theme, mobile-first, installable to the home screen (web manifest + Apple touch icon).
  - Service worker caches the app shell (network first, cache fallback) so it opens offline.
- Data model (schema version 1), saved in the browser in `localStorage`:
  - `settings`: `lastExportAt`, `backupSnoozeUntil`, `weightUnit` (always `kg`).
  - `skills[]`: `id`, `name`, `description`, `stages[]`, `focus` (`stageId`, `drills`, `weeklyVolume`), `bestReps[]`, `practiceLog[]`.
  - `stages[]`: `id`, `group`, `name`, `criterion`, `done`, `completedAt` (YYYY-MM-DD), `notes`.
  - `focus`, `bestReps`, `practiceLog` and `notes` are reserved for later steps (not shown in the UI yet).
  - Loader normalises older or imported data so missing fields are filled in.
- Skill: Pull-up → Bar muscle-up, 12 stages in 4 groups (Strict pull-up, Kipping, Transition drills, Bar muscle-up), each with a default completion criterion (editable).
- Tap a stage to tick it off; today's date is stored automatically. Tap again to untick. Toast with Undo after every tick.
- Skill card with progress bar and percentage (stages done ÷ total), "x of y stages", next stage, last ticked date. First unfinished stage is tagged "Next up".
- Stage editing: "Edit stages" mode with move up/down and delete; tap a stage (or its ••• button) to rename, change criterion, group, done state and completion date; "Add stage"; rename skill and description. Delete asks for confirmation and can be undone.
- Backup & data sheet (download icon, top right): export JSON backup, export stages as CSV, import JSON (full restore, with confirmation) or CSV (replaces stages for the skills listed in the file).
- Weekly backup reminder banner: shows when no export yet (after first activity) or 7+ days since last export; "Later" snoozes for one day. Last export date shown in the Backup & data sheet.
- Storage fallback: if the browser blocks storage (e.g. some embedded previews), the app still runs in memory and shows a notice.
