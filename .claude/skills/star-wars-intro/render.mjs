#!/usr/bin/env node
// usage: node render.mjs <crawl.json> <out.html>
// Validates the crawl against the 3-minute budget and renders the HTML page.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const MAX_SECONDS = 180;
const LEAD_SECONDS = 30; // time for the text to enter and leave the screen
const SECONDS_PER_WORD = 0.6;
const MAX_WORDS = Math.floor((MAX_SECONDS - LEAD_SECONDS) / SECONDS_PER_WORD); // 250

const [inFile, outFile] = process.argv.slice(2);
if (!inFile || !outFile) {
  console.error("usage: node render.mjs <crawl.json> <out.html>");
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

// Embed the audio file as base64
const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptDir, "../../..");
const audioPath = join(repoRoot, "assets/Starfall_Fanfare.mp3");
let audioDataUri = "";
try {
  const audioBuffer = readFileSync(audioPath);
  const base64Audio = audioBuffer.toString("base64");
  audioDataUri = `data:audio/mpeg;base64,${base64Audio}`;
} catch (err) {
  console.warn(`Warning: Could not embed audio file (${err.message}). Music will be disabled.`);
}

const fill = {
  TITLE: esc(crawl.title),
  EYEBROW: esc(crawl.eyebrow),
  PARAGRAPHS: crawl.paragraphs.map((p) => `      <p>${inline(p.text)}</p>`).join("\n\n"),
  CLOSING: inline(crawl.closing),
  DURATION: String(duration),
  AUDIO_SRC: audioDataUri,
};
const template = readFileSync(new URL("./template.html", import.meta.url), "utf8");
writeFileSync(outFile, template.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
console.log(`OK: "${crawl.title}" - ${words} words, ${duration}s -> ${outFile}`);
