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

See `examples/meta-example.json` and `examples/meta-example.html` for a meta example - the opening crawl about this repository itself! The HTML includes both bundled soundtracks with an in-page selector demonstrating the multi-audio feature.

## How it works

- `SKILL.md` - Instructions for Claude on how to analyze repos and write crawls
- `render.mjs` - Validator and HTML generator (enforces word limits and timing)
- `template.html` - The cinematic HTML/CSS template with starfield and scrolling text
- `assets/` - Audio files for the opening crawl (MP3, OGG, M4A, WAV, AAC supported)

## Audio

The skill comes with **two bundled soundtracks**:
- `Starfall_Fanfare.mp3` (2.2 MB) - Epic orchestral fanfare
- `song.ogg` (1.5 MB) - Classic Star Wars theme

When you run `/star-wars-intro`, it uses these bundled files automatically.

### Adding your own music

To use custom audio, create an `assets/` directory in your repo root:

```bash
# Add your audio file
mkdir -p assets
cp /path/to/your-music.mp3 assets/

# The skill will now use YOUR audio instead of bundled files
```

**Priority:** User's `assets/` folder → Bundled skill audio → No audio

**Single audio file:** Embeds one soundtrack (~3 MB per file)  
**Multiple files with "all":** Embeds all soundtracks with a dropdown selector in the page (file size = sum of all audio files)

The audio is embedded as base64 in the HTML for a completely self-contained file that works offline.

Every repository has a story. Now every story has an opening crawl.
