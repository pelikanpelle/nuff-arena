# nuff-arena
the cool and awesome nuff arena

A browser arena game: knock your opponents into the lava (or ice water, bog, void or quicksand) with spells. The last one standing wins the round, and gold buys spells and items between rounds.

## Play
Play it here: **https://pelikanpelle.github.io/nuff-arena/**

Or clone the repo and open `index.html` in a browser. No build step and no install needed.

## Characters
Pick a champion in the menu, or **Random** to let fate decide each game. There are 10 champions, one for each of the 10 seats, so no two players ever get the same one, and **All random** rolls everyone. Each has its own size, speed, weight and health, a small passive bonus, and one **unique spell on the G key that can be used once per round** (switch `UNIQ_PER` in `js/config.js` to `'game'` for once per game).

| Character | Strengths | Unique spell (G) |
|---|---|---|
| Wizard | All spells recharge 10% faster | Sheepify: target becomes a sheep (cannot cast, slow, flies far) |
| Swordsman | Stronger, faster Gale Shove | Whirling Blade: spin that flings everyone nearby |
| Dwarf | Small, heavy, extra health | Ale Barrel: rolls through everyone in its path |
| Giant | Huge health and weight, slow | Belly Flop: leap (untouchable mid-air) and splash down |
| Gryphon | Fastest, hovers (half lava damage), light | Wing Gust: blows away foes and their spells in a cone |
| Angel | Heals slowly on stone | Divine Switcheroo: bolt that swaps places with the target |
| Jester | Void Hop recharges much faster | Whoopee Cushion: trap that launches whoever steps on it |
| Peasant | Tough, extra health | Angry Chicken: a hen that hunts and pecks the nearest foe |
| Witch | Wraith Seeker recharges 30% faster | Hag's Hex: green skull; the cursed foe flies 60% further from every hit for 4.5 s |
| Monk | Takes 12% less damage, hard to shove | The Great Bell: a bell drops where you aim and stuns everyone under it (no moving or casting) |

All characters are drawn in code (`js/chars.js`), no image files.

## 3D champions (prototype)
Tick **3D champions** in the main menu to see the Wizard, Dwarf and Giant as real 3D models (like Heroes III: rendered in code into sprites with 8 facing directions and walk/cast frames, `js/models3d.js`). The frames are built a little at a time in the background, so the drawn style shows until they are ready. The other champions still use the drawn style.

## Points and stats
- 1 point for every foe you shove into the hazard, 2 points for winning the round (last one standing)
- 1 point per 40 damage you deal (`DMG_PER_POINT` in `js/config.js`)
- After every round a results screen shows, for each player: foes shoved out, damage dealt and taken, this round's points with what they came from, and the game total (your own row is highlighted). It also shows
  the round winner and awards: The Bloodbath (most damage), King of Shoves, Hardest Hit,
  Bathed in Lava (most hazard damage) and Living Punching Bag. The standings show total damage too.

## Gold
Everyone starts with 12 gold and gets 8 after every round. Winning the round gives +6, and every foe you shove out gives +4.
The menu has a **Gold rules** setting:
- **Catch-up** (default): whoever is behind the leader on points gets up to +5 extra gold after each round, and the points leader wears a **crown** with a bounty: shove them out for +5 extra gold. Winning still pays, but nobody falls hopelessly behind after a bad start.
- **Classic**: only the rules above, so the winner pulls ahead.

The results screen shows each player's gold for the round and where it came from. Tune the numbers in `GOLDR` in `js/config.js`.

## Items
Buy items in the shop (Items tab), 6 slots like WC3; click an owned item in the shop to sell it for half price.
Vampire Fang (lifesteal, green +numbers show the healing, max 50% with several), Seven-League Boots (speed), Lead Apron (shoved less), Dragonscale Coat (less hazard damage),
Hat of Haste (shorter cooldowns), Berserker Gloves (spells push harder), Troll Heart (+health and regeneration).

## Maps
Every round gets a new map: a random **theme** and **shape** (round 1 is always the Lava Pit).

| Theme | Hazard | Twist |
|---|---|---|
| The Lava Pit | lava | the classic |
| The Frozen Lake | icy water | knockback slides further on the ice |
| The Poison Bog | toxic bog | slows you down while you wade in it |
| The Abyss | starry void | hurts more, but the arena shrinks slower |
| The Quicksand Temple | quicksand | slows you down, hurts a bit less |

Shapes: round, square, cross, four-leaf clover, and a ring with a hole in the middle. All maps are generated in code (`js/maps.js`).

## Arena size and range
The arena grows with the number of players: about 490 wide (radius) with 2 players, 560 with 6 and 600 with 10, and it shrinks to the same small size by about 1:12 left. Champions stay the same size on screen, so in big games the camera follows you and you can't hit everyone from anywhere. Ranges grow with spell level: Fireball 600 at level 1 up to about 880 at level 7, Doomrock 560 to about 845, Lightning 400 to about 700, and Teleport and Thrust grow too. The unique spells have fixed ranges (Sheep/Hex/Swap 580). Tune `arenaStart` and `R0` in `js/config.js`.

## Round time limit
A round lasts at most **90 seconds**. The clock in the top bar counts down. With 10 seconds left comes **sudden death**: the clock turns red and the arena shrinks to a tiny island, room for about two champions. If several are still standing when time runs out, the one with the most health wins the round (equal health is a draw). Tune `SUDDEN_AT` and `ROUND_LIMIT` in `js/config.js`.

## Spell levels
Spells can be trained up to **level 7** in the shop. Levels keep getting stronger (more damage and push, longer range, shorter cooldown), so investing in one spell pays off.

## Play online with friends (free)
1. One player picks **Host online game** in the menu and clicks **Create room**.
2. Share the 5-letter room code, or click **Copy invite link** and send the link.
3. Friends pick **Join a game** and enter the code (the invite link fills it in).
4. The host clicks **Start the battle!** Empty seats can be filled with computer players.

Browsers connect directly to each other (WebRTC). The free [PeerJS](https://peerjs.com) service is only used to find each other, so no game server is needed and hosting stays free on GitHub Pages. The host's browser runs the game, so the host should have a decent connection. If someone leaves mid-game, a computer player takes over their wizard.

To test online play on one computer, open the page with `?local` at the end of the address in two tabs of the same browser.

## Controls
- **Right-click**: move
- **Casting**: press the spell key, aim, then left-click where it should go (right-click or Esc cancels). Tick **Quick cast** in the menu to cast at the mouse the moment you press the key
- **G**: your character's unique spell (once per round)
- **X**: The Shove, every champion has it from the start: a short charge-up (a ring shows, you stand frozen until shortly after), then it pushes away everyone nearby. 0.4 s charge, 5 s cooldown, and a miss (nobody hit) costs you 6 health
- **Q W E R A S D F**: spells (Blazing Nuffball, Thunder Slap, Wraith Seeker, Doomrock, Void Hop, Mirror Mail, Gale Shove, Abyss Swirl)
- **Esc**: cancel aiming · **P / F10**: pause (not online)
- **Space** or the **Fast forward** button: when you have fallen in a game against computer players, watch the rest of the round at 8× speed
- **Alt**: show player names · **Mouse wheel**: zoom

## On a phone or tablet
The game works with touch, best with the phone held sideways (it asks you to turn it).
- **Walk:** tap the ground, or keep your finger down and drag to steer
- **Cast:** tap a spell button (bottom right), then touch where it should land: keep your finger down to aim, lift it to cast. Tap the button again to cancel
- **The Shove:** the fist button
- **Zoom:** pinch with two fingers

On phones the bottom panel shrinks to your health (bottom left) and the spell buttons (bottom right), and the game tries to go full screen when it starts (iPhones don't allow that from a web page).

## Graphics
The menu has a **Graphics** setting: Auto, High, Normal or Light. Auto starts high and steps down by itself if the game runs below about 48 fps. The current fps is shown in the top bar.

## Languages
Swedish and English, switchable in the main menu. All text lives in `js/lang.js`; add a language by copying the `en` block.

## Code layout
| File | What it does |
|---|---|
| `index.html` | Page structure and script order |
| `css/style.css` | Menus, HUD and panels |
| `js/lang.js` | All text, in Swedish and English |
| `js/config.js` | Constants, spell stats, helpers |
| `js/state.js` | Game state and player objects |
| `js/game.js` | Rules: rounds, damage, spells, physics |
| `js/ai.js` | Computer opponents |
| `js/render.js` | Camera, lighting and drawing |
| `js/chars.js` | Character, critter and prop drawings |
| `js/models3d.js` | 3D champion prototype: tiny software 3D renderer + models |
| `js/maps.js` | Map themes and shapes, hazard/floor/rock textures |
| `js/fx.js` | Particles and effects |
| `js/audio.js` | Sound effects, synthesised in the browser |
| `js/icons.js` | Spell icons |
| `js/ui.js` | HUD, shop and standings |
| `js/input.js` | Mouse, keyboard and menu buttons |
| `js/net.js` | Online play: lobby, host snapshots, guests |
| `js/main.js` | Main loop (fixed 120 Hz simulation, interpolated rendering), auto graphics quality |
| `tools/bump-version.py` | Stamps cache-busting versions on css/js links |

Before pushing a release, run `python3 tools/bump-version.py`: it stamps a version on every css/js link so browsers never mix old cached files with new ones.

No build step or dependencies: plain JavaScript files loaded in order, so the game also runs by opening `index.html` directly.

## Visitor stats
GoatCounter (free, no cookies): see https://pelikanpelle.goatcounter.com. Besides page views it counts events: games vs the computer, online rooms created/joined/started, number of online players, finished games and which champions are played.

## Hosting
The game is a static page, hosted for free on GitHub Pages from the `main` branch: https://pelikanpelle.github.io/nuff-arena/. Every push to `main` goes live within a minute or two.
