# Star Wars Intro Generator

A Claude Code skill that transforms repository histories into cinematic Star Wars-style opening crawls.

## What it does

Generates `star-wars-intro.html` with:
- Epic opening crawl based on **real git history**
- Starfield background with CSS 3D transforms
- Synchronized music (up to 3 minutes)
- 250-word maximum for optimal pacing

## Usage

In any git repository with Claude Code:

```
/star-wars-intro
```

The skill will:
1. Analyze your git history for turning points
2. Craft an epic narrative in the style of Star Wars
3. Generate a self-contained HTML page with music

## Example

See `examples/meta-example.json` and `examples/meta-example.html` for a meta example - the opening crawl about this repository itself!

## How it works

- `SKILL.md` - Instructions for Claude on how to analyze repos and write crawls
- `render.mjs` - Validator and HTML generator (enforces word limits and timing)
- `template.html` - The cinematic HTML/CSS template with starfield and scrolling text

Every repository has a story. Now every story has an opening crawl.
