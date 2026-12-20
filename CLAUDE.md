# Myth & Metal

A card game for 2–4 players (ancient history theme), played in a web page on phones and computers; Steam later. The owner designs the cards; the official rulebook is the owner's working draft (not in this repo until they finish polishing it).

## How the owner works
- Not very technical. Short, plain explanations. Lead with what changed and what to do.
- Disagree when they're wrong. Discuss big changes first. No features nobody asked for, no dead code.
- Test only what could break the game or saved cards; skip tests for small visual changes.

## Plan (steps)
1. Card Forge base (done, v0.1.0): card list, editor for every field, live card drawn from its stats, plain-art upload with drag/zoom crop. Saved on the device (IndexedDB `mmforge`: store `c` cards by key `k`, store `i` art blobs).
2. Ability builder inside the Forge: When / If / Do (actions, if, repeat, choose, set variable, nested) / Targets / Limit, plus auras. Keep the design of the old Godot builder (it was right), make it read like a sentence. Old abilities (`abilities` in cards.json) must keep loading.
3. Online saving: own free Firebase project; official cards only writable by the owner's login (that is the real "dev password").
4. The game: rules engine, table, binder lobby (table size, AI fills seats, players replace AI), computer player, online play.

## Files
- `index.html` – the Forge (single file).
- `cards.json` – the starting 56 cards from the Godot project (`{"cards":[...]}`, `id` = name). Card key `k` = slug of the name (lowercase, non-alphanumerics to `_`).
- `art/old/{k}.webp` – the old finished card fronts (text baked in), shown under "Old image". New plain art goes in `card.art = {id, x, y, s}` (focal point 0–1, zoom).

## Card template (drawn in code, 750×1050 canvas, `render()`)
- Parchment panel on top that grows with the text; cost gems down the left (one gem per supply kind with its count, `KIND` colours); type top right; name (Cinzel), type line, rules text, flavor (EB Garamond). ATK bottom left, DEF bottom right, Armor beside DEF; rarity gem and faction at the bottom centre; frame line in the rarity colour.
- Rules text codes: `$word` = keyword or icon (`SYM`), digits after it are kept (`$draw1` → Draw 1), `{KEY:Text}` = keyword styled text, `[Word]` = bold underlined, `__` or a newline = new line.
- Later the owner wants players to move template elements around within the borders, so keep positions easy to turn into data.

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

## Phone table ideas (owner, keep these)
- Dragging is fine, but there must be a second way (tap card → action → tap target).
- When you drag a card to attack (or target), the opponent's board grows to fill the screen and their cards are laid out as a neat grid of upright cards (3–4 rows of 3–4), so every target is big and easy to hit.
- On a phone you see one opponent board at a time and swipe through the others; the computer shows the full 2×2 table.
- Event cards are held upright in the hand and played sideways into the centre Event zone. Exhausted cards are tilted.
- The main menu is a card binder holding everything from the lobby to the deck builder on one screen (the Godot version's layout is the model).
