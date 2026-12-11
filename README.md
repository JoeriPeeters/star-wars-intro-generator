# Star Wars Intro Generator

**Because your git history deserves better than `git log --oneline`.**

Turn the history of any code repository into a Star Wars style opening crawl: yellow text scrolling away into space, with epic music. Honor the heroes who shipped features at midnight, the architects who migrated entire systems, and the pivotal moments that shaped your codebase.

Perfect for:
- 🎬 Team demos and presentations ("How did we get here?")
- 🎉 Project retrospectives that people actually enjoy
- 📽️ Onboarding new team members with style
- 🏆 Celebrating milestones and the people who made them happen
- 😄 Making sprint reviews less dull

It is a [Claude Code](https://claude.com/claude-code) skill. You run one command inside a repository, Claude reads the project and its git history, and you get a single HTML file you can open in any browser, share, or play on a big screen at the next team demo.

![The crawl opening with the title and introduction](docs/screenshots/crawl-25.png)

## What you get

- A general introduction to the project (what it is, why it exists), followed by paragraphs that mark **real events** from the git history, such as the first commit, a big rewrite, a release, or a burst of activity.
- The classic scrolling-into-the-distance effect, with a starfield background.
- Music, with a dropdown in the page to switch between the bundled soundtracks.
- Controls to pause, replay and start or stop the music.
- One self-contained `.html` file. The music is embedded, so it works offline.

![Later in the crawl, marking events from the history](docs/screenshots/crawl-75.png)

## How to use it

You need Claude Code and a git repository with some history.

1. **Install the skill globally** (run once, use everywhere):
   ```bash
   # Clone this repo
   git clone https://github.com/JoeriPeeters/star-wars-intro-generator.git
   cd star-wars-intro-generator
   
   # Create global symlink
   mkdir -p ~/.claude/skills
   ln -s "$(pwd)/.claude/skills/star-wars-intro" ~/.claude/skills/star-wars-intro
   ```
   Restart Claude Code afterwards, because skills are loaded when a session starts.
2. Open Claude Code in the repository you want a crawl for and run:
   ```
   /star-wars-intro
   ```
3. Claude writes `star-wars-intro.html` in that repo and tells you which events it picked, with their commit hashes, so you can check them. Open it in a browser and press **Start music**.

You can ask for a different output path or tone in the same message, for example "make it funnier" or "focus on the last six months".

## How it works

There is no server and no API key. Claude Code itself is the agent, following the instructions in the skill:

1. **Understand the project.** It reads the README and package manifest, and checks commit counts, contributors and tags.
2. **Find the turning points.** It uses ordinary `git` commands (log filters, `git show`, activity per month, most-changed files) to pick 3 to 5 real events, and verifies each one. Nothing is invented.
3. **Write the crawl.** An introduction first, then one paragraph per event in chronological order, in the voice of the films. Real project and component names stay recognisable and are shown in bold.
4. **Render it.** A small script checks the result and builds the page.

**The skill is read-only.** It never commits, stages files, or modifies your git repository. The only file it creates is `star-wars-intro.html`.

![Another moment from the crawl](docs/screenshots/crawl-50.png)

### The five-minute limit

The crawl is capped at **450 words**. The script refuses anything longer, so Claude has to shorten it and try again. The scroll time is calculated from the word count (30 seconds plus 0.6 seconds per word, never more than 300 seconds), and the music is cut off at the same moment.

## What is in this repo

| Path | What it is |
| --- | --- |
| `.claude/skills/star-wars-intro/SKILL.md` | The instructions Claude follows |
| `.claude/skills/star-wars-intro/render.mjs` | Checks the word limit and builds the HTML. Needs only Node.js |
| `.claude/skills/star-wars-intro/template.html` | The page: starfield, 3D crawl, controls, audio player |
| `.claude/skills/star-wars-intro/assets/` | The bundled soundtracks |
| `examples/` | A crawl about this repository itself (`meta-example.html` and its JSON) |
| `docs/screenshots/` | The images in this README |

## Music

Two soundtracks are bundled (`Starfall_Fanfare.mp3` and `song.ogg`). To use your own, put audio files in an `assets/` folder in the repository you are generating for. Those are used first, then the bundled ones. MP3, OGG, M4A, WAV and AAC work. Each embedded file adds its size to the HTML (about 2 to 3 MB per track).

Only use music you have the right to use.

## Try the example

Open `examples/meta-example.html` in a browser to see a finished crawl.
