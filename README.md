# nuff-arena
the cool and awesome nuff arena

A browser arena game: knock your opponents into the lava with spells. The last one standing wins the round, and gold buys new spells between rounds.

## Play
Open `index.html` in a browser. The whole game is that single file, with no build step and no dependencies.

## Play online with friends (free)
1. One player picks **Host online game** in the menu and clicks **Create room**.
2. Share the 5-letter room code, or click **Copy invite link** and send the link.
3. Friends pick **Join a game** and enter the code (the invite link fills it in).
4. The host clicks **Start the battle!** Empty seats can be filled with computer players.

Browsers connect directly to each other (WebRTC). The free [PeerJS](https://peerjs.com) service is only used to find each other, so no game server is needed and hosting stays free on GitHub Pages. The host's browser runs the game, so the host should have a decent connection. If someone leaves mid-game, a computer player takes over their wizard.

To test online play on one computer, open the page with `?local` at the end of the address in two tabs of the same browser.

## Controls
- **Right-click**: move
- **Q W E R A S D F**: spells (Blazing Nuffball, Thunder Slap, Wraith Seeker, Doomrock, Void Hop, Mirror Mail, Gale Shove, Abyss Swirl)
- **Esc**: cancel aiming · **P / F10**: pause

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
| `js/textures.js` | Lava and stone floor, generated at start |
| `js/fx.js` | Particles and effects |
| `js/audio.js` | Sound effects, synthesised in the browser |
| `js/icons.js` | Spell icons |
| `js/ui.js` | HUD, shop and standings |
| `js/input.js` | Mouse, keyboard and menu buttons |
| `js/net.js` | Online play: lobby, host snapshots, guests |
| `js/main.js` | Main loop (fixed 120 Hz simulation, interpolated rendering) |

No build step or dependencies: plain JavaScript files loaded in order, so the game also runs by opening `index.html` directly.

## Hosting
The game is a static page. To publish it with GitHub Pages, go to **Settings → Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`. It will be live at `https://pelikanpelle.github.io/nuff-arena/`.
