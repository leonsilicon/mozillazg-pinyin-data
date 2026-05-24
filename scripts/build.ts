import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { toPinyinToneNumbers } from "pinyin-tone2";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const inputPath = resolve(repoRoot, "data/pinyin.txt");
const outputPath = resolve(repoRoot, "pinyin.json");

function convertSyllable(raw: string): string {
  return toPinyinToneNumbers(raw, { neutralToneNumber: "5" });
}

function parse(text: string): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    // Format: "U+XXXX: pin1,pin2  # 字"
    const hashIdx = trimmed.indexOf("#");
    const body = (hashIdx === -1 ? trimmed : trimmed.slice(0, hashIdx)).trim();
    const colonIdx = body.indexOf(":");
    if (colonIdx === -1) continue;

    const codepointStr = body.slice(0, colonIdx).trim();
    const pinyinStr = body.slice(colonIdx + 1).trim();
    if (!codepointStr.startsWith("U+")) continue;

    const codepoint = parseInt(codepointStr.slice(2), 16);
    if (!Number.isFinite(codepoint)) continue;
    const char = String.fromCodePoint(codepoint);

    const syllables = pinyinStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map(convertSyllable);

    result[char] = syllables;
  }
  return result;
}

const raw = readFileSync(inputPath, "utf8");
const data = parse(raw);
writeFileSync(outputPath, JSON.stringify(data));

console.log(`Wrote ${Object.keys(data).length} entries to ${outputPath}`);
