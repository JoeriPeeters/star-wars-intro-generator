---
name: star-wars-intro
description: Generate a Star Wars style opening crawl (HTML, with music, max 3 minutes) about the current repository. It opens with a general introduction and then marks real events from the git history. Use when the user asks for a star wars intro, opening crawl, or a cinematic summary of a codebase.
---

# Star Wars intro for a codebase

Produce `star-wars-intro.html` in the repo root (or the path the user names): an opening crawl about this repository. Everything in it must be traceable to the repo. Never invent events, names, dates or numbers.

## ⚠️ CRITICAL: Read-Only Operations

**NEVER modify the git repository in any way:**
- ❌ NO `git commit`, `git add`, `git stash`, `git checkout`, `git reset`, `git branch`, `git merge`, `git rebase`
- ❌ NO modifications to any files except the output HTML file
- ❌ NO creating/modifying `.gitignore`, README, or any project files
- ✅ ONLY use read-only git commands: `git log`, `git show`, `git rev-list`, `git shortlog`, `git diff` (without staging), `git tag`, `git rev-parse`
- ✅ ONLY write the output HTML file (default: `star-wars-intro.html`)

This skill is a **observer**, not a participant. It reads history to tell the story, never writes history.

## 1. Understand the project

- Read the README, the package manifest (package.json, pom.xml, pyproject.toml, ...) and any top-level docs. What is it, who is it for, why does it exist?
- `git rev-list --count HEAD`, `git shortlog -sn HEAD`, `git tag --sort=creatordate --format='%(refname:short) %(creatordate:short)'`.

## 2. Find 3-5 real turning points in the history

Look for: the first commit (`git log --reverse | head`), pivotal features, renames/migrations/rewrites, releases and tags, a burst of activity (`git log --format=%ad --date=format:%Y-%m | sort | uniq -c`), and the most recent direction.

Useful commands: `git log --date=short --format='%h | %ad | %an | %s'` with `--since`, `--until`, `--grep=<word> -i`, `--merges` or `-- <path>`; `git show --stat <hash>`; `git log --name-only --format= | sort | uniq -c | sort -rn | head -15` for the most changed files.

Verify each event with `git show` before using it. Keep exploration proportionate: roughly 10-15 commands. Shallow clones have a misleading "first commit"; check `git rev-parse --is-shallow-repository`.

## 3. Write the crawl

- Paragraph 1: the general introduction (what the project is and why it exists), no commit.
- Next paragraphs: one historical event each, in chronological order, ending with where the story stands now.
- Voice: epic, slightly tongue-in-cheek, present tense, like the original films. Translate jargon into the saga (modules are worlds, bugs are skirmishes, a refactor is an uprising) but keep real project, package and component names recognisable and wrap them in `**double asterisks**`.
- Episode-style title ("The Foundation Awakens"), a short eyebrow line ("A story from the <project> codebase"), and a one-line teaser as closing ("The journey has only just begun.").
- **Hard limit: 450 words in total** (eyebrow + title + paragraphs + closing). That is what keeps the crawl and music within 5 minutes. Aim for 300-400.

## 4. Render

Write the crawl to a temp file as JSON:

```json
{
  "eyebrow": "A story from the X codebase",
  "title": "The Foundation Awakens",
  "paragraphs": [
    { "text": "General intro...", "commits": [] },
    { "text": "Event paragraph with **Name**...", "commits": ["a1b2c3d"] }
  ],
  "closing": "The journey has only just begun."
}
```

Then run the script that sits next to this SKILL.md (use the base directory shown when this skill loaded):

```
node <skill-base-dir>/render.mjs /tmp/crawl.json star-wars-intro.html [audio-file]
```

The optional `audio-file` argument specifies which audio file from `assets/` to embed:
- If only one audio file exists in `assets/`, it's used automatically
- If multiple exist, you must specify which one (just the filename, e.g., `Starfall_Fanfare.mp3`)
- Use `all` to embed ALL audio files with an in-page selector dropdown
- If none exist, the HTML is generated without audio

If it prints `TOO LONG` or `INVALID`, fix the JSON and run it again. The script sets the animation length from the word count (30s + 0.6s per word, capped at 300s) and fades out the audio at the same moment.

## 5. Report

Tell the user the output path, the word count and duration the script printed, and list the events you chose with their commit hashes so they can check them. Offer to open the file (`open star-wars-intro.html`).

**IMPORTANT:** The only file you create or modify is the output HTML. Do not touch git state, do not commit, do not modify any project files. This skill is read-only except for writing the crawl output.
