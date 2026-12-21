# Myth & Metal

A card game for 2–4 players (ancient history theme), played in a web page on phones and computers; Steam later. The owner designs the cards; the official rulebook is the owner's working draft (not in this repo until they finish polishing it).

## How the owner works
- Not very technical. Short, plain explanations. Lead with what changed and what to do.
- Disagree when they're wrong. Discuss big changes first. No features nobody asked for, no dead code.
- Test only what could break the game or saved cards; skip tests for small visual changes.
- Don't update the card preview artifact unless the owner asks (Dec 2026).

## Plan (steps)
1. Card Forge base (done, v0.1.0–0.2.0): card list, editor for every field, live card drawn from its stats, plain-art upload with drag/zoom crop. Saved on the device (IndexedDB `mmforge`: store `c` cards by key `k`, store `i` art blobs).
2. Ability builder inside the Forge (built v0.6.0, see below).
3. Online saving (on since v0.10.0, see "Accounts and online saving").
4. The game: rules engine, table, binder lobby (table size, AI fills seats, players replace AI), computer player, online play.

## Files
- `index.html` – the Forge (single file).
- `cards.json` – the starting 56 cards from the Godot project (`{"cards":[...]}`, `id` = name). Card key `k` = slug of the name (lowercase, non-alphanumerics to `_`).
- `art/old/{k}.webp` – the old finished card fronts (text baked in), shown under "Old image". New plain art goes in `card.art = {id, x, y, s}` (focal point 0–1, zoom).

## Card template (drawn in code, 750×1050 canvas, `render()`)
- The owner's latest look is the model: see-through torn parchment scroll across the top (name, "Subtype. Subtype." line, flavor), a coloured banner hanging at the top left with the stat hexes (ATK, DEF, Armor) or the type emblem (Story scroll, Trap ring, Structure tower, Resource coin, Equipment hex), cost coins down the left under the scroll (generic as one numbered circle, each material its own coin), rules text in white with a black outline over the art (keywords coloured, action words underlined), rarity emblem bottom left with its copy count, art credit bottom centre, a thin strip in the banner colour along the bottom. Old fronts with solid parchment and costs at the top left (e.g. Cougar the Speed Demon, Ono) are an outdated look: don't copy them.
- Template pictures: every name in `tpl/list.json` is loaded from `tpl/<name>.webp` (transparent WebP, about 220 px; banners 400 px) and drawn instead of the code stand-in. Names: `scroll`, `banner_<red|green|black|grey|purple|gold>`, `hex_atk`, `hex_def`, `hex_armor`, `hex_armor_none` (shown when a unit has no armor), `hex_weapon`, `cost_generic_0`…`cost_generic_10` (number already in the picture), `cost_generic` (blank, number drawn on it), `cost_<kind>` (food = red samurai coin, coin = purple Spartan coin of the Imperium faction, glass, jade, …), `type_story` (scroll), `type_event` (round book picture; the owner calls the file story), `type_trap` (chain), `type_structure`, `type_resource`, `rarity_<stone|steel|gold|gem>` (number already in the picture), `icon_draw/defend/exhausted/grave/sacrifice/tribute`. The owner supplies them from their Dextrous files.
- `scroll.webp` is the owner's parchment with its alpha baked at 60% so the art shows through, like the old cards (80% was too solid).
- Sizes and places were measured on the owner's old cards (v0.7.0, by laying old and new on top of each other and template matching): banner picture 184 wide at x −3 (cloth spans 2–176, point at y 172); stat hexes 97 tall (`hex` height = r×2.1), ATK at (49.5, 54), DEF (129.5, 54), armor (89.5, 119); a single equipment hex 152 tall at (91.5, 77); resource coin 156 at (89.5, 78); cost coins 60 px at x 47, 75 apart, the first at scroll height + 14 (y 217.5 on a normal card); the scroll is at least 204 high, so rules and coins start in the same place unless the flavor runs to 4+ lines; rules text starts at x 84 on every card (the coin column stays free) and 22 above the first coin; rarity centred at (47, 986), heights per kind (`RH`: Gem 102, Gold 88, Steel 80, Stone 73). Name 50, type line 30, flavor 28, rules up to 44. Check any layout change the same way before shipping.
- A Token whose subtypes include Equipment or Item shows and edits like equipment (`stT`).
- Equipment emblem = the ATK hex drawn big; DEF or armor hexes join it when the card gives those. Items (or equipment with no stats) use `hex_item` (bronze hex with a flask, made by Claude from `hex_armor`; the owner may replace it). Resource emblem = one coin per material it makes, no numbers. Only Tribute (the white coin, `GENERIC` in the data, shown as TRIBUTE in the editor) carries numbers (`cost_generic_N`); material costs are one coin each. Tribute icon = the plain white coin (`cost_generic`). Equipment and Items have a faction banner like every card, with the emblem inside it.
- Fixed placement (owner): flavor text always sits in the scroll under the subtypes; rules text always sits over the art. Rules text size `rsz` (empty = shrink to fit) and position `rp` (0–100, default 100 = right under the scroll, 0 = just above the credit; − + buttons and a number box).
- Card font: Alegreya (free, chosen Dec 2026 from 8 samples as closest to the old cards; the owner may pick another: Crimson Pro, Vollkorn, Spectral, Faustina, Eczar, Merriweather, Gelasio were the others). Flavor stays Crimson Pro (`FLV`). History: the owner used Beleren2016 ("beleren2016_" in Dextrous; Wizards of the Coast's Magic font, not free to publish) for name, type, subtypes, stats, keywords and rules (file not in the repo yet; Crimson Pro stands in), Texturina for the art credit. Flavor: Dextrous lists 'Redacted Script' but the font isn't installed there, so the old cards show its fallback, a plain Times-like serif; Crimson Pro stays.
- Auto underline (owner): important rules words (`ULW` regex: grave, destroy, unit, create, ninja, activate, imprison, sacrifice, gain, send, general, draw, deck, summon, …) are underlined on their own in rules text. Under the rules box, chips list each one (`word#n`); tapping turns that one off (`c.nou`).
- The code-drawn "toony" stand-ins (scroll, banners, hexes, coins, emblems) stay: the owner wants them for a later template editor (move parts, one layout per card type) and maybe a loading screen.
- `art/back.webp` is the card back (owner's latest, Dec 2026). `art/title.webp` is the title picture (main menu), cleaned of the AI scale pattern with OpenCV non-local-means denoise plus light sharpening. `assets/` holds pictures kept for later: logo, find (magnifier: search your deck), spy (eye), hand (your hand), shuffle, kneeling figure (= Exhausted, now `tpl/icon_exhausted.webp` with its white made see-through).
- Banners follow the faction unless set (`FBAN`): Neutral black, Yamato red, Americas green, Order grey (meant as silver). Imperium purple and Egyptica gold are guesses. No blue banner. The owner has a white banner image but chose black for Neutral.
- Card art from the repo: `art {src,x,y,s}` (e.g. `art/new/<key>.webp`, the owner's plain art); uploads use `art {id,…}`. A saved card with no `art` field takes the repo art; Remove art sets `art:null`.
- Rules box (`#f_rules`) is an editable div, not a textarea: codes show as their keyword colour or icon (`rHTML`, `rSer` turns it back into text, caret kept by text offset `rCaret`/`rPut`). A code is only turned into a chip once the caret leaves its end, so `#guard` doesn't fire while typing `#guardhuman`. Circled words are the auto-underlined ones; tapping toggles that occurrence. Enter (or the ↵ button) makes a new line; old `__` codes become newlines.
- Main menu (temporary): title picture with Play, Binder, Card Forge, Template, Settings; only Card Forge works (gold pulse). `#forge` in the address opens the Forge, so reloads stay there. Phone portrait crops the picture to the title with the buttons below.
- Words: "create" is used for tokens; it is not the same as summon.
- Card fields added in the Forge: `art {id,x,y,s}`, `fb` (frame-break mask id: a 375×525 PNG; the art is drawn again on top of the frame where it is painted), `ban` (banner colour), `ncol` (name colour: brown, red or gold; default red for Generals, brown otherwise), `credit` (old cards: "temp ai gen"), `rsz`, `rp`, `nou`, `narr {entry,attack,defend,death}` text plus `narr.<line>A` = id of an uploaded voice clip in IndexedDB (death also plays when an effect removes the card; old `narrator_text` becomes entry).
- The editor has tabs: Card, Cost & stats, Text, Keywords, Abilities, Narrator.
- Text codes: `#word` (old `$word` still works and is turned into `#` on load) = keyword or icon (`SYM`), digits after it are kept, `{KEY:Text}` = keyword styled text, `[Word]` = underlined, `__` or a newline = new line.
- Tapping a part of the card (`HIT` boxes recorded while drawing) opens its tab and field; dragging moves the art.
- Later the owner wants players to move template elements around within the borders.

## Rulebook
When rewriting the rulebook, collect every wording change and addition and show the owner all of them at once before changing it.

## Effort
Remind the owner to set effort to high before work on the ability builder or the rules engine; medium is fine for screens and the template.

## Rules decided (Dec 2026)
- Attacking exhausts a Unit until your next turn. At most one War per opponent per turn.
- The Bank empties at the end of every turn (anyone's). All damage on Units heals at the end of every turn; Armor does not come back.
- Ranged: no retaliation from non-Ranged defenders except Cavalry; can attack and block Flying; returns to hand after attacking. Only Flying or Ranged can block Flying.
- Infantry is a Unit type; Infantry defending against Cavalry strikes first. Flank = first strike.
- Cleave = can't be blocked by just one Unit (like Magic's Menace).
- Guard absorbs effect damage too.
- Several blockers: the attacker divides its damage among them as it likes (current Magic rule).
- Provoke: up to 3 actions = playing a card or using a card's ability; using resources is free. Played during a War: only the other player in that War responds. Played outside a War: each other player in turn order gets the chance to respond, one at a time (no racing to answer).
- The defender draws a card each War (defender's advantage, intended).
- Out of cards: when you must draw from an empty deck, your Prison becomes your deck; if both are empty, you lose.
- Event is a kind of Story card.
- Face down (owner, Dec 2026): every card except Stories can be placed face down in your base (not the field). A face-down card is Tribute: it can pay a cost as a resource. Flipping it puts it face up into the field, where it is active. Flipped cards are exhausted that turn, except Ambush cards, which can act right after being flipped.
- Tribute: any material can pay a Tribute cost, but Tribute can't pay a material cost. Cost X = X Tribute (the `X` cost coin).
- War: on a card means the effect only happens if the card is played or flipped during a War. Wager: means it only happens if a player agrees (no War needed); if they say no, nothing happens.
- Summon always means from your hand (unless the card names other places). Tokens are made out of nothing (Create), e.g. Lesser Faery.
- "Defeated or destroyed" does not include being sent to the grave, returned to hand or exiled.
- A stat change with no duration stays until the card leaves the field in any way.
- A sacrifice made "for you" counts as your sacrifice (for cards that count or need sacrifices), not the player who sacrificed.
- Units are exhausted the turn they're played or flipped (Ambush ones aren't after a flip). A face-down card can't be flipped on an opponent's turn except in response (e.g. to Provoke). Keywords like Guard only work once the card is face up on the field.
- "Use" is the game's word for exhausting a card for its ability; the sentence never says "exhaust this". A Use ability can also fire on Deploy (`dep`, "Deploy, or Use:"), e.g. Tetsu: one option on arrival, the others later. A Use with no cost reads "Any time:".
- Impending Events (limited to 2 per deck) shuffle your deck after they resolve, on purpose.
- A Ranged weapon makes its unit Ranged, including returning to hand after attacking. An equipped Shuriken (token) is then removed from the game (owner, Dec 2026): a trade-off for making a unit Ranged.
- The Bank (old Godot `hand_fan.gd` `set_bank`): a row above your hand titled "Bank" with one chip per kind and its count, each chip edged in that kind's colour. Banked sacrifices join it as a chip with the small sacrifice emblem.
- Any card can be a token (`tok`: a token Unit, a token weapon…; the corner says Token). The old type "Token" is turned into the real type plus `tok` on load (`upgrade`). Tokens always have the black banner. Resource cards show how many of each material they give on their coin; cost materials never show numbers.

## Phone table ideas (owner, keep these)
- Dragging is fine, but there must be a second way (tap card → action → tap target).
- When you drag a card to attack (or target), the opponent's board grows to fill the screen and their cards are laid out as a neat grid of upright cards (3–4 rows of 3–4), so every target is big and easy to hit.
- On a phone you see one opponent board at a time and swipe through the others; the computer shows the full 2×2 table.
- Event cards are held upright in the hand and played sideways into the centre Event zone. Exhausted cards are tilted.
- The main menu is a card binder holding everything from the lobby to the deck builder on one screen (the Godot version's layout is the model).

## Binder (phone layout v0.12.0, computer layout v0.13.0)
- Route `#binder` (menu button Binder). `bOpen`/`bClose` from `route`: nothing runs while it is hidden (hint timer, picture slices).
- Always laid out sideways (`bLay`): `art/binder.webp` (the old `binder.png` with its 8 printed notes painted out) fills the height, up to 86% of the width; the strip on the left holds ‹ Menu and 3 sticky notes cut from the old picture (`art/notes.webp`, 8 notes in a row, CSS background index `--n`): Play (seats 2–4, Start), Deck (name, your decks, New, ✕ delete; changes save by themselves), Find (search, faction, type, sort, direction). An upright phone gets the whole layout turned 90° plus a "Turn your phone sideways" pill.
- Left page: every card allowed in decks (`bCards`: official, not deleted, not tokens, plus `/pool` entries); right page: deck name, seat dots (green you, 🤖 computer; orange = other players later), deck grid (General first, gold edge, ×n). The tag on the right edge shows n/50 and ! or ✓; it opens issues, cost curve (0–6+) and the Resource meter with the 30% line. Cards sit in clear sleeves (`.bt::after`) and scroll inside the page.
- Tap a card: add (left) or take out one copy (right). Press and hold (420 ms): the card big plus the tokens it makes (token cards named in its abilities). Hint "Press and hold a card for details" 3.5 s every 20 s.
- Deck rules (`lim`, `issues`, old `deck_legality.gd`): 50 = 49 + 1 General (own slot, a new one replaces it); copies Stone 6, Steel 3, Gold 2, Gem 1; no rarity = can't go in. Start only checks the deck for now (matches come with the rules engine). Players replace computer seats only in the lobby.
- Decks: localStorage `mm.decks.<uid>` (`{cur, d:{id:{n,g,c:{k:count},u,pend}}, x: deletes waiting}`) and `/decks/{uid}/d/{id}` `{j,u}` (only that player). `dSync` on open, newest wins; `dChanged` sends after 1.5 s. A pool card made official is followed through its `{mv}` (`dFix`).
- Computer layout (`DKM`: mouse and a window at least 1000 wide, class `dkm`): the old Godot screen. The binder fills the window (`--k` = width/1672 scales every old pixel size). 8 notes cut from the old picture sit where they were printed (`.dkn`, visible bounds x 61+80.7·i, y 46, 70×80): START, MODE (2–4 SEATS), FACTION, TYPE, SORT (key, ▲▼ corner `#dk_dir`), NEW DECK, SAVE DECK (sends it now and says if it isn't complete; decks also save by themselves), LOAD DECK (the deck list). Search strip at the old SEARCH_RECT. Left page 3 columns; right page: name field, stats row (count and issues, cost curve, Resource meter), deck grid, and a column with Players: and Saved Decks: (load, Delete). Hover a card for half a second (not right after a scroll): big card 386×540 plus its tokens beside it (`bHov`).
- Card pictures: `paintCard(cx,c,…)` draws any card on any canvas (the editor's `render` uses it too); `thRun` makes 240×336 pictures one at a time while the Binder shows, cached in IndexedDB `i` as `th_<k>` = `{h,b}` (`h` = hash of the card and VER).

## Home screen
- `manifest.webmanifest` + `icons/` (dimmed compass star from the card back with the owner's Myth & Metal logo on two lines: 512, 192, apple-touch 180, favicon 64). Page title is "Myth & Metal".
- GitHub Pages caches pages for 10 minutes, so right after a push the old version can still show.
- Icon codes (#grave, #draw, …) show only the icon, never the word (owner, Dec 2026). Words already written on cards stay.

## Accounts and online saving (v0.9.0)
- Own free Firebase project (Spark plan), used over REST only (no SDK): Identity Toolkit for accounts, Firestore for data. `FBC={key,pid}` in `index.html`; empty = everything stays on the device like before. Both values are public by design.
- Firebase project `myth-and-metal` (owner's Google account, Spark plan). Its Realtime Database is unused and locked (read/write false).
- Sign in with Google (v0.10.0): Google Identity Services button (`gis`, client id `FBC.gid`) gives a Google ID token, turned into a Firebase account with `accounts:signInWithIdp`; Google emails count as verified. The OAuth client needs https://ogxboss.github.io under Authorized JavaScript origins (Google Cloud console). Later: Apple and Game Center with the real iPhone app ($99/year Apple developer account); Facebook skipped for now (developer app and review).
- Accounts: email + password, email must be verified (link email) before playing. The login is remembered (`mm.auth` in localStorage holds uid, email, refresh token). Every start asks for a display name (any name, per session, like the old Godot `usernamepromptscreen`); there are no usernames.
- Data (every field a string):
  - `/cards/{k}` official cards (`j` = card JSON, `u` = edit time, `k`): anyone reads, only the owner writes. A player's card made official also has `cby` (maker's uid) and `cr` (artist line, written only by that maker, the only field they may change).
  - `/ucards/{uid}_{1-5}` players' cards (+ `by`, `nm` maker's name that day): every signed-in player reads (Community); 5 slots per player, enforced by the doc id in the rules.
  - `/authors/{k}` `{em}`: maker's email, only the owner reads (rules check it is the signed-in email).
  - `/pool/{k}` `{j, su (ucard edit time when included), by, nm}`: players' cards the owner allowed in decks (a snapshot). `{mv: newKey}` after the card was made official, so decks can follow it.
  - `/art/{id}` pictures, frame-break masks and voice clips as base64 text in 700 KB pieces (`{id}_1`, …; `n` = pieces). Players' pictures are shrunk to about 100 KB on upload.
  - `/cfg/admin`: only the owner can read it, which is how the game knows the owner (`checkAdm`, cached in `mm.adm`).
- Rules: `firestore.rules` in the repo, with `OWNER_EMAIL` where the owner's address goes (the real address is only in the Firebase console, never in the repo). Test them with the emulators (firebase-tools: auth 9099, firestore 8080; `localStorage mm.emu=1` points the page at them, project `demo-mm`).
- Sync (`syncDown`, after the name): cloud cards replace this device's copy unless this device has a newer unsent edit (`pend`). A player's card missing from the cloud (deleted elsewhere or made official) is dropped (`drop`). `save` writes the device, then `push`es (pictures first, tracked in `mm.up`); failures stay `pend` and go on the next start or when the connection comes back. A repo card with a higher `abv` still replaces the cloud card's abilities.
- Who may edit (`ro`): official cards only the owner; a player's card only its maker. Others see cards look-only (fields disabled, art tools hidden).
- Forge list has two tabs (`LT`): Official and Community. Community shows every player's card with "by name" ("yours" for your own); the owner also sees the maker's email, a Decks checkbox (`poolSet`), an Update button when the card changed since it was included, and cards in decks whose maker deleted them (to take them out).
- Players: "+ New card (n of 5 used)"; when full, a message says to delete one. Deleting a player's card is for good (`DQ` queue in `mm.dq`, `flushDel`: ucard, authors doc and its pictures, unless it is in the pool).
- Make official (owner, `#perm` on a player's card): copies it to `/cards` under a new key `pm…` with `cby` and a blank artist line, re-owns its pictures, points the pool entry at it, deletes the ucard (frees the slot), then offers "Email them" (a mailto from the owner's own mail app: automatic emails need a paid server). The maker gets a red dot on the Card Forge button (`CRQ`, `dot`) and, on opening the Forge, a prompt for their name or handle (`crAsk`), saved as `cr`. `push` of such a card only sends `cr` when the owner's copy has a credit, so the maker's text isn't overwritten.
- `ask(text,{y,f,x,n,red})` is the one dialog for questions.
- Owner-only screens later: test and simulation tools (like the old Godot game's KRIPP computer player training lab and self-play simulator, and maybe the board zone editor; the art mapper is not needed anymore) show only when `AC.adm`. Everyone gets the Binder (lobby, deck builder, card viewer, main screen in one), the Card Forge and the Template editor.

## Ability builder (v0.6.0, extended v0.7.0)
- Abilities tab. Each ability is a box: the sentence on top (`say`), then When, Only if, Do, How often. The editor lines are the same templates as the sentence, with dropdowns and number boxes in place of the words (`fill(step, ed)`).
- Data (`card.abilities`, the Godot tree shape): `{trigger, trigger_details, conditions:{type:"group",op:AND|OR,children:[leaf|group]}, sequence:[step], limit:{type,n}}`.
  - Steps: `action {action, params, target, may, save_as}`, `if {condition, then, else}`, `repeat {mode: COUNT|FOR_EACH|WHILE|UNTIL, count, target, condition, do}` (20 times at most), `choose {mode: ONE|UP_TO_N|ANY_NUMBER, n, options:[[step]]}`, `set_variable {name, value}`.
  - Targets are inline objects `{base, n, upto, any, filters:[{field,op,value}]}` (Godot's separate `targets` list and `target_ref` are folded in on load). `VAR:<name>` = cards named with "Name the result" (`save_as`); `EACH` = "it" inside For each.
  - Numbers can be plain or `{v:"X"}`, `{v:"COUNT",t}`, `{v:"STAT",s:atk|def|armor,t}`, `{v:"VAR",name}` (set by Remember). The sentence writes them as X, Y… with "where X is …".
  - Leaves: `left` IS (target + `f` filter), STAT, COUNT, ZONE (player's hand/deck/grave/prison), VAR, TURN.
- Triggers (`TRIG`): card events with who (this card, the equipped unit, your/enemy/any unit, your/any card), turns with whose, player events with who, game start, ALWAYS (auras: "While this is on the field", no duration or limit) and USE (activated: exhaust this, pay Tribute, sacrifice this, discard cards). Godot's separate aura rows are just ALWAYS abilities now.
- Actions (`ACT`): draw, discard (choice/random), look at / reveal top, search deck, mill, shuffle, move card to a zone, damage, heal, destroy, sacrifice, +ATK/+DEF/+Armor, set stat, give/take keyword, exhaust, ready, take control, counters, create tokens (for a player, where, ready/exhausted, extra keywords), equip a card, remove equipment, gain/lose resources and victory points, end the turn. Any action can be made optional ("you may").
- Added in v0.7.0 so every card's text can be built: triggers "destroys a unit in a fight", "is targeted", "uses a resource", the Impending countdown, "To play this card, you must also" (extra cost), war declared on you; filters on other-unit triggers. Steps: `listen` ("For the rest of the turn, whenever…", its own trigger and duration). Actions: Look at the top N and keep M (`DIG`), Spy, Send to the grave (its own action: it is not 99 damage and must not set off damage or destroy effects), Summon (free or paid), Negate (attack, block, hit, story…), attack again, can/can't (`ABLE`, `UNABLE`, `UNABLE_P`), costs less / costs nothing, pay, refund. Targets: any prison, all of your field/hand/deck/grave, the defending player, the same player as before, "one of each". Filters: name, controller, this card itself. Leaves: different names, unused resources, cards drawn this turn, in a war, a player agrees, you did. Generic option slots in templates are `{o:param}` with choices in `OPTS`.
- Added in v0.8.0: triggers "is flipped face up", "is played or flipped face up", "is defeated or destroyed"; Flip action; face-down filter; a player can block with their Structures (`ABLE_P`); a sacrifice that counts as yours (`sfor`); Use "even the turn this arrives" (`now`). Option labels may use `{their}`.
- Durations: no wording means permanent (the sentence never says "for good" or "permanently"), "this turn", "during their next turn".
- `fv`/`fx` in cards.json: a repo card with a higher `fv` than the saved one sets the fields in `fx` on it (for fixes to fields other than abilities).
- Every card with an effect has its abilities set in `cards.json` (made by a script from the card text). `abv` is the version of those abilities: on load, a repo card whose `abv` is higher than the saved one replaces the saved abilities (everything else the owner edited stays).
- `abFix` runs on load (`upgrade`) and after every change: fills defaults, turns the old flat `{effect, params, trigger}` abilities into one-step trees, keeps everything valid. Nothing runs these yet: the rules engine (step 4) will.
