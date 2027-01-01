# ElfenOffice

An autonomous team shares a 3D fantasy office. Chiara starts in Dárdalo. Watch her work, wander down to the brook, or invite a new teammate. Leave the window in the Windows tray and the characters will carry on with their day.

![Chiara at the forest office](forest-office.png)

## B1 character preview

Run `pnpm atelier` and open `Atelier.local.html` in a WebGL 2 browser. The standalone preview includes Chiara, Muse and Noctis. It uses the game's office geometry and keeps the installed game and save data untouched. Use `pnpm test:atelier` to check the interactive preview in Chrome.

Select full body, face or office with keys 1, 2 and 3. Drag to orbit, scroll to zoom and double-click to reset. The arrow keys switch characters. Space pauses motion for inspection. In the office, the selected character performs the animation while the other two idle.

## The four offices

| Realm | Shopkeeper | Arcade | Daily life |
| --- | --- | --- | --- |
| Dárdalo | Melina | Grove guardians | Gather mushrooms, pick fruit and have a picnic. Roll a d20 against woodland monsters. |
| Shinoa | Yuki | Polar ascent | Explore the frozen lake and race up the mountain, dodging rocks. |
| Krypta | Brasa | Ruby bastion | Gather minerals beside harmless lava and defend the core with towers. |
| Fairylimer | Bia | São Paulo shuffle | Wear office clothes, head to work and cross the avenue between cars. Magic, flight and combat stay hidden. |

| Shinoa | Krypta | Fairylimer |
| --- | --- | --- |
| ![Snowy crystal valley](snow-valley.png) | ![Volcanic landscape](infernal-office.png) | ![City plaza](city-office.png) |

Select **Agents** to add up to six characters in total. Each office starts with four desks and adds or removes extra desks as the team changes. Set a home office in the wardrobe. A portal moves the selected character for the current session. Everyone returns home when the game opens again.

Complete each realm's three objectives for a one-time reward of 20 coins. Each arcade is a 2D game inside the 3D world. A win pays 15, 35 or 100 coins on easy, medium or hard. A loss pays 2 coins. Leaving mid-round cancels the reward. The four shops share equipment, looks, potions and five companions.

## Dungeons and levels

Choose **Dungeon** in the sidebar or click the marked gate in the world. Each floor is a repeatable three-wave encounter. Basics fire automatically in range. Click a foe to pursue it, click the ground to move, or steer with WASD. Dodge the red circles before they fill. Use 1–3 to cast, Space to pause and Escape to leave. The normal office simulation pauses while a dungeon or home is open.

| Realm | Dungeon | Boss | Home | Price |
| --- | --- | --- | --- | ---: |
| Dárdalo | Hollowroot Abbey | Thorn prince | Wisteria cottage | 65 |
| Shinoa | Prism Glacier | Frost oracle | Aurora lodge | 95 |
| Krypta | Ember Crucible | Obsidian tyrant | Garnet manor | 125 |
| Fairylimer | Midnight Line | The Auditor | Skyline loft | 155 |

![Petals and star magic in Hollowroot Abbey](hollowroot.png)

The first floor pays 36 coins in total, the second 96 and the third 180. Every kill banks XP for the current character and coins for the party. Retreating at 1 HP or leaving early keeps all earned rewards. Opening a new run restarts the waves. Each level gives two points of strength, two of magic and one of dexterity. Spell power and attack speed grow with level. Fairylimer allows magic underground, while everyone keeps their disguise on the street.

Fairies send petals to several targets, shield themselves and call down stars. Elves pierce ranks, root groups and strike in a cone. Sprites knock enemies back, reflect hits and stun them with a meteor. Vampires drain life, inflict bleeding and siphon health from nearby foes.

## Homes and fashion

Select **Home** in each realm to buy or enter the local property. The office selected in the wardrobe still determines where an agent starts. Buy any of 50 pieces in **Shop → Furniture & decor**. Select an item in the house, press R to rotate and click a free spot to place it. Rugs fit under other pieces. Click a placed piece to move it, store it or sit down when available. Storage and houses are shared.

![Decorating a cottage with the Rose garden collection](cottage.png)

Open **Wardrobe** with V to choose a dress and wing style. Cosmetic wings do not grant flight to other species.

## Controls

| Input | Action |
| --- | --- |
| Click a character, place or object | Select an agent, walk or interact |
| Drag and scroll | Rotate and zoom |
| WASD or arrows | Walk, steer in flight or dodge during a duel |
| M | Open the atlas and choose a portal |
| V | Edit appearance, city clothing and home office |
| J | Open the journal |
| F, then E or Q | Toggle fairy flight, ascend or descend |
| 1, 2, 3 | Cast a class skill |
| Space outside combat | Pause or resume the simulation |
| Escape | Close a panel, stop a duel or open settings |

Switch between English and Brazilian Portuguese in Settings. Click the shopkeeper or the arcade booth in separate parts of the map. Use the fountain to recover HP and SP, or eat healing fruit from the Tree of Delights.

## Social life

![Chiara and Muse sharing a hug in the forest office](friends.png)

Click the active portrait and choose **Socialize**, or click another character in the same realm. Friends remember time together. They can hug, go on dates, disagree, reconcile, gather fruit, practice magic, spin and play fight. These interactions use a local simulation and bilingual dialogue. Each harvest includes a snack, and three more fruits go into the shared bag.

Choose **Fight here** on a nearby teammate with a clear path between you to duel without moving to the arena. This is a manual action, separate from playful sparring. Combat stops at 1 HP.

Select a chair, a computer or either sofa cushion to sit. Occupied seats are reserved. Press M to walk to the shop or arcade. The host greets you on arrival.

In Shinoa, collect three blue shards for a shield. In Krypta, hover over a tower to see its range. Level two adds knockback and level three adds splash damage. In Fairylimer, each envelope gives two extra seconds and every pair restores one heart.

## Friendly duels

![A fairy casting Star Shower](star-shower.png)

**Fight Mode** starts a friendly duel with an agent in the same realm or with Íris, a practice opponent. Move to avoid telegraphed attacks. Basic attacks are automatic. Every class has three timed skills with a cast time below four seconds. Cast them outside combat for their visual effects. A duel stops at 1 HP. Recover before challenging another opponent.

| Character | Physical | Magic | Dexterity | Basic attack |
| --- | --- | --- | --- | --- |
| Fairy | Low | High | High | Magic |
| Elf | Medium | High | Medium | Magic |
| Sprite | High | Medium | Medium | Weapon |
| Vampire | Low | High | High | Magic |

High dexterity shortens attack intervals and gives basic attacks a 23% chance of striking twice.

## Build and run

Use Node.js 24, pnpm 11.19.0 and a WebGL 2 browser. Run these commands from this directory.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
pnpm test
```

Open `ElfenOffice.html` for a standalone browser session. It includes Three.js, local fonts and audio. Browser saves are scoped to the browser profile. For the three end-to-end suites, install Google Chrome and run `pnpm run test:browser`.

### Windows desktop

On 64-bit Windows with WebView2 Runtime, .NET Framework 4.x and Windows PowerShell, build the HTML first. Then run the following in PowerShell.

```powershell
.\windows\build.ps1
.\Install.cmd
```

The first native build downloads the pinned WebView2 SDK from NuGet and verifies its checksum. The installer checks existing files, sets up shortcuts and enables tray startup for the current Windows user. The tray menu can turn startup off.

- Minimize keeps the app on the taskbar. Closing the window sends it to the tray. Double-click the tray icon to restore it. Use **Quit** to exit.
- Background updates run about every five seconds. Manual pause is respected. Duels and arcade games wait for the player.
- Desktop progress lives in `%LOCALAPPDATA%\ElfenOffice\Profile`. Run `uninstall.ps1` to remove verified application files and shortcuts while retaining progress and letters.
- The following smoke test uses a separate profile and checks that the clock advances while minimized and in the tray. An exit code of zero indicates success.

```powershell
$check = Start-Process -FilePath .\windows\release\ElfenOffice.exe -ArgumentList '--test','--hidden','--verify' -WindowStyle Hidden -PassThru -Wait
$check.ExitCode
```

## Agent letters

In **Letters**, select a mailbox, copy the prompt and paste the agent's JSON reply. To add Muse, select the Musa mailbox and choose **Invite Muse**. The Windows app can also poll a local UTF-8 file when the corresponding mailbox is enabled. An agent needs separate permission and file access to write it. The game never reads a chat transcript or calls a model API.

```json
{"id":"grove-001","actions":["work","tea","forest","fruit","office","free"]}
```

Use a fresh ID for each file update and one to eight actions. The prompt lists actions valid for the current office. Letters cannot start a fight. The repository build reads `commands-chiara.json`, `commands-muse.json`, `commands-grok.json` and `commands-claude.json` under `%USERPROFILE%\ElfenOffice`. The **Open folder** button shows the active mailbox location.

On Windows, **Work together in Codex** uses the foreground window and idle time to infer activity. An optional local integration can signal an existing instance with `ElfenOffice.exe --work` and `ElfenOffice.exe --free`. These flags carry no text.

## Optional automatic publishing

Clones build offline by default. When the local Git setting `elfenoffice.publishTo` matches the push URL for origin, a successful build on main runs tests, commits supported project files and pushes them. The publisher skips staged work and rejects common private data patterns. Review changes before a public build. Set `ELFENOFFICE_NO_PUBLISH=1` for a local preview or run `git config --local --unset elfenoffice.publishTo` to turn off publishing.

## Source guide

- `src/simulation.js` handles routines, paths, conversations, envelopes and save state.
- `src/realms.js` defines skills, combat, shops, rewards and destinations.
- `src/scene.js`, `office.js`, `forest.js`, `garden.js`, `landscapes.js`, `characters.js` and `magic.js` build the 3D scene.
- `src/adventure.js` and `src/decorating.js` handle dungeon combat, leveling, property purchases and furniture placement.
- `src/adventure-ui.js`, `src/chamber.js` and `src/chamber-art.js` render the encounters, shops and home interiors.
- `src/arcade.js` combines the four arcade simulations with their canvas drawing code.
- `src/game.js` coordinates the interface, controls, desktop messages and game loop. Brazilian Portuguese translations and command aliases live in `src/locales`.
- `windows/` contains the desktop host and build script. `tests/` contains simulation and browser checks.

The build embeds the Three.js, Nunito, Caprasimo, Almendra and Alegreya licenses. The Windows build includes the WebView2 license and notice alongside its runtime libraries.
