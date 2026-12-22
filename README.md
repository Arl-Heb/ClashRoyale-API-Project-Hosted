<p align="center">
<a href="https://alex-arleia-assignment.vercel.app"><picture><source media="(max-width: 768px)" srcset="./readme/m-arena.svg"><img src="./readme/arena.svg" width="100%" alt="Clash Hub: Sherlock Holmes, the White Rabbit, Robin Hood, the Cheshire Cat and Frankenstein's monster stand around a treasure chest in a game arena, and take turns showing what the app does. Press to open the app."></picture></a>
</p>

A web app for looking up Clash Royale players, matches and clans. It uses live data from the game, and works best on a phone.

**[Open Clash Hub](https://alex-arleia-assignment.vercel.app)**

## Play a card

**Press a card** to see what it does.

<!-- cards: written by scripts/readme.mjs -->
<details>
<summary><picture><img src="./readme/sherlock-button.svg" height="66" align="middle" alt="Look up a player"></picture></summary>
<br>

<picture><img src="./readme/sherlock.svg" width="560" alt="Sherlock Holmes next to a list. Trophies, and their best. Wins, losses, 3 crowns. Cards donated. Their clan and arena."></picture>

Type in a player tag, with or without the #. If the tag looks wrong, it tells you before it searches. [Try it](https://alex-arleia-assignment.vercel.app/player.html).

</details>

<details>
<summary><picture><img src="./readme/white-rabbit-button.svg" height="66" align="middle" alt="Check recent games"></picture></summary>
<br>

<picture><img src="./readme/white-rabbit.svg" width="560" alt="White Rabbit next to a list. Win rate. Wins and 3 crown wins. Last 5 games in a row. The score of each match."></picture>

It reads your battle log, works out how you have been going, and lines up your last five games from oldest to newest. [Try it](https://alex-arleia-assignment.vercel.app/matches.html).

</details>

<details>
<summary><picture><img src="./readme/robin-hood-button.svg" height="66" align="middle" alt="Find a clan"></picture></summary>
<br>

<picture><img src="./readme/robin-hood.svg" width="560" alt="Robin Hood next to a list. Search a name or a tag. Pick from 45 countries. Members and score. Trophies you need to join."></picture>

Tags start with a #, and names work best with more than one word. If nothing matches, it tries again with shorter spellings. Each clan links to its page on RoyaleAPI. [Try it](https://alex-arleia-assignment.vercel.app/clans.html).

</details>

<details>
<summary><picture><img src="./readme/cheshire-cat-button.svg" height="66" align="middle" alt="Change how it looks"></picture></summary>
<br>

<picture><img src="./readme/cheshire-cat.svg" width="560" alt="Cheshire Cat next to a list. Dark or light theme. Sounds on or off. Text up to twice as big. Remembered next time."></picture>

The settings are saved in your browser, so every page opens the way you left it. [Try it](https://alex-arleia-assignment.vercel.app/settings.html).

</details>

<details>
<summary><picture><img src="./readme/monster-button.svg" height="66" align="middle" alt="Guard the API key"></picture></summary>
<br>

<picture><img src="./readme/monster.svg" width="560" alt="Frankenstein's monster next to a list. The key stays hidden. Only lookups we use. Turns away bad tags. Reuses answers for 1 min."></picture>

Every request goes through [`api/royale.js`](api/royale.js), which adds the key where nobody can see it. `npm test` checks that it still behaves (Node 20 or newer).

</details>
<!-- end of cards -->

## How we got the API going

We wanted people to see real player profiles, recent matches and clans. When we first tried to connect our pages straight to the Clash Royale API, we ran into three problems:

- **CORS.** The browser blocked our requests, because the API doesn't allow calls from other websites.
- **The key was showing.** With the token in our JavaScript, anyone could see it and copy it.
- **Changing IP addresses.** The API only lets in one IP address per key, so it stopped working whenever we moved to a different computer or network.

**What we tried first.** We ran a small Express server on Fly.io, and looked at Railway too. Both could hide the key, but Fly.io meant sorting out static IPs, SSL certificates and ports, and Railway wasn't reliable on our school network. Those attempts are still in the commit history.

**What worked.** The [RoyaleAPI proxy](https://docs.royaleapi.com/proxy.html) is a free service that sits between our code and the official API. Supercell only ever sees the proxy's one IP address (45.79.218.79), so we allow that once when we make the key, and swap the normal base URL for theirs.

On top of that there's one small serverless function on Vercel. It passes requests on to the proxy and adds the key from an environment variable. So the key never reaches the browser, there are no CORS errors, and the app works on any network, including our tutor's.

## What it looks like

<p>
<img width="300" alt="A Clash Hub screen on a phone" src="https://github.com/user-attachments/assets/fc453439-6974-4814-b345-d50b8adef230">
<img width="300" alt="Another Clash Hub screen on a phone" src="https://github.com/user-attachments/assets/20c07610-3461-44b0-9b16-522d199c084d">
</p>

## Run it yourself

1. Make a key at [developer.clashroyale.com](https://developer.clashroyale.com) and allow the IP address `45.79.218.79`.
2. Put it in a `.env` file as `CR_API_TOKEN=your-key`.
3. Run `npx vercel dev`.

`npm test` checks the serverless function (Node 20 or newer). `node scripts/readme.mjs` redraws the pictures on this page.

## Who made it

Arleia Hebberd and Alex Thompson, as a student project.

Clash Hub isn't made or endorsed by Supercell. The arena and characters on this page were drawn for it, and aren't from the game. Sherlock Holmes, the White Rabbit, Robin Hood, the Cheshire Cat and Frankenstein's monster come from books old enough for anyone to use.
