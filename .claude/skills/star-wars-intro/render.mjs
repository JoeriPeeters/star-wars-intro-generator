#!/usr/bin/env node
// usage: node render.mjs <crawl.json> <out.html> [audio-file]
// Validates the crawl against the 3-minute budget and renders the HTML page.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";

const MAX_SECONDS = 300;
const LEAD_SECONDS = 30; // time for the text to enter and leave the screen
const SECONDS_PER_WORD = 0.6;
const MAX_WORDS = Math.floor((MAX_SECONDS - LEAD_SECONDS) / SECONDS_PER_WORD); // 450

const [inFile, outFile, audioFile] = process.argv.slice(2);
if (!inFile || !outFile) {
  console.error("usage: node render.mjs <crawl.json> <out.html> [audio-file]");
  console.error("  audio-file: optional path to audio file, or filename from assets/");
  console.error("              if omitted, will list available audio files");
  process.exit(2);
}

const crawl = JSON.parse(readFileSync(inFile, "utf8"));
const problems = [];
for (const k of ["eyebrow", "title", "closing"]) if (typeof crawl[k] !== "string" || !crawl[k].trim()) problems.push(`missing "${k}"`);
if (!Array.isArray(crawl.paragraphs) || crawl.paragraphs.length < 3 || crawl.paragraphs.length > 8) problems.push(`"paragraphs" must have 3-8 items`);
else if (crawl.paragraphs.some((p) => typeof p.text !== "string" || !p.text.trim())) problems.push(`every paragraph needs "text"`);
if (problems.length) {
  console.error("INVALID: " + problems.join("; "));
  process.exit(1);
}

const countWords = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const words = countWords([crawl.eyebrow, crawl.title, ...crawl.paragraphs.map((p) => p.text), crawl.closing].join(" "));
if (words > MAX_WORDS) {
  console.error(`TOO LONG: ${words} words, limit is ${MAX_WORDS} (3 minutes). Cut at least ${words - MAX_WORDS} words and run again.`);
  process.exit(1);
}
const duration = Math.min(MAX_SECONDS, Math.round(LEAD_SECONDS + words * SECONDS_PER_WORD));

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Escape first, then turn **name** into <strong>, so text can never inject markup.
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

// Find and embed the audio file as base64
const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptDir, "../../..");
const skillAssetsDir = join(scriptDir, "assets"); // Bundled with skill
const repoAssetsDir = join(repoRoot, "assets");   // User's custom audio

// Get list of audio files - check user's assets first, then bundled
const audioExtensions = [".mp3", ".ogg", ".m4a", ".wav", ".aac"];
let availableAudio = [];
let assetsDir = repoAssetsDir;

if (existsSync(repoAssetsDir)) {
  // User has custom audio files in their repo
  availableAudio = readdirSync(repoAssetsDir)
    .filter(f => audioExtensions.some(ext => f.toLowerCase().endsWith(ext)))
    .sort();
  if (availableAudio.length > 0) {
    console.log(`Using custom audio from ${repoAssetsDir}`);
  }
}

if (availableAudio.length === 0 && existsSync(skillAssetsDir)) {
  // Fall back to bundled audio files
  assetsDir = skillAssetsDir;
  availableAudio = readdirSync(skillAssetsDir)
    .filter(f => audioExtensions.some(ext => f.toLowerCase().endsWith(ext)))
    .sort();
  if (availableAudio.length > 0) {
    console.log(`Using bundled audio from skill`);
  }
}

// If audioFile === "all", embed all available audio files
const embedAllAudio = audioFile === "all";
let audioTracks = [];

if (embedAllAudio && availableAudio.length > 0) {
  console.log(`Embedding all ${availableAudio.length} audio files...`);
  for (const filename of availableAudio) {
    const audioPath = join(assetsDir, filename);
    try {
      const audioBuffer = readFileSync(audioPath);
      const base64Audio = audioBuffer.toString("base64");
      const ext = filename.toLowerCase().split(".").pop();
      const mimeTypes = { mp3: "audio/mpeg", ogg: "audio/ogg", m4a: "audio/mp4", wav: "audio/wav", aac: "audio/aac" };
      const mimeType = mimeTypes[ext] || "audio/mpeg";
      audioTracks.push({
        name: filename.replace(/\.[^.]+$/, ''), // Remove extension for display
        filename: filename,
        dataUri: `data:${mimeType};base64,${base64Audio}`
      });
      console.log(`  ✓ ${filename} (${(audioBuffer.length / 1024 / 1024).toFixed(2)} MB)`);
    } catch (err) {
      console.warn(`  ✗ ${filename}: ${err.message}`);
    }
  }
} else {
  // Original single-file logic
  let audioPath = null;
  if (audioFile && audioFile !== "all") {
    // User specified an audio file - could be full path or just filename
    if (existsSync(audioFile)) {
      audioPath = audioFile;
    } else {
      audioPath = join(assetsDir, audioFile);
      if (!existsSync(audioPath)) {
        console.error(`Error: Audio file not found: ${audioFile}`);
        console.error(`Available audio files in assets/:`);
        availableAudio.forEach((f, i) => console.error(`  ${i + 1}. ${f}`));
        console.error(`\nOr use "all" to embed all audio files with a selector.`);
        process.exit(1);
      }
    }
  } else if (availableAudio.length === 0) {
    console.warn("Warning: No audio files found in assets/. Music will be disabled.");
  } else if (availableAudio.length === 1) {
    audioPath = join(assetsDir, availableAudio[0]);
    console.log(`Using audio: ${availableAudio[0]}`);
  } else {
    console.error("Multiple audio files found. Please specify which one to use:");
    availableAudio.forEach((f, i) => console.error(`  ${i + 1}. ${f}`));
    console.error(`\nUsage: node render.mjs <crawl.json> <out.html> <audio-filename>`);
    console.error(`Example: node render.mjs ${inFile} ${outFile} ${availableAudio[0]}`);
    console.error(`Or use: node render.mjs ${inFile} ${outFile} all`);
    process.exit(1);
  }

  if (audioPath) {
    try {
      const audioBuffer = readFileSync(audioPath);
      const base64Audio = audioBuffer.toString("base64");
      const ext = audioPath.toLowerCase().split(".").pop();
      const mimeTypes = { mp3: "audio/mpeg", ogg: "audio/ogg", m4a: "audio/mp4", wav: "audio/wav", aac: "audio/aac" };
      const mimeType = mimeTypes[ext] || "audio/mpeg";
      audioTracks.push({
        name: basename(audioPath).replace(/\.[^.]+$/, ''),
        filename: basename(audioPath),
        dataUri: `data:${mimeType};base64,${base64Audio}`
      });
      console.log(`Embedded audio: ${basename(audioPath)} (${(audioBuffer.length / 1024 / 1024).toFixed(2)} MB)`);
    } catch (err) {
      console.warn(`Warning: Could not embed audio file (${err.message}). Music will be disabled.`);
    }
  }
}

const fill = {
  TITLE: esc(crawl.title),
  EYEBROW: esc(crawl.eyebrow),
  PARAGRAPHS: crawl.paragraphs.map((p) => `      <p>${inline(p.text)}</p>`).join("\n\n"),
  CLOSING: inline(crawl.closing),
  DURATION: String(duration),
  AUDIO_TRACKS: JSON.stringify(audioTracks),
};
const template = readFileSync(new URL("./template.html", import.meta.url), "utf8");
writeFileSync(outFile, template.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
console.log(`OK: "${crawl.title}" - ${words} words, ${duration}s -> ${outFile}`);
