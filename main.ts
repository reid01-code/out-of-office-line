// Out-of-office one-liner entry for make.fun.
// Writes a single warm, human auto-reply line to $MAKEFUN_OUTPUT_DIR/entry.txt
// and verifies the output byte-for-byte before exiting.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: a real auto-reply a person would actually set —
// warm, a little dry, and in a specific voice (out clearing my head).
const LINE =
  "Gone for a walk to clear my head — your email's safe in my inbox, and I'll reply as soon as I'm back at my desk.";

// The gate allows 1..120 chars total in entry.txt; we write LINE + "\n",
// so LINE itself must be at most 119 characters.
const MAX_LINE_LENGTH = 119;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  // 1. Output directory must be provided by the runner.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    fail("MAKEFUN_OUTPUT_DIR is not set");
  }

  // 2. The line must be a single line: no embedded newlines or carriage returns.
  if (LINE.includes("\n") || LINE.includes("\r")) {
    fail("line must be a single line");
  }

  // 3. No leading/trailing whitespace, no double spaces, and no tabs
  // (keeps it tidy and readable at a glance on a phone screen).
  if (LINE !== LINE.trim()) {
    fail("line must not have leading or trailing whitespace");
  }
  if (LINE.includes("  ")) {
    fail("line must not contain double spaces");
  }
  if (LINE.includes("\t")) {
    fail("line must not contain tabs");
  }

  // 3b. No control characters: the line is plain text for an inbox.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(LINE)) {
    fail("line must not contain control characters");
  }

  // 4. Length check: 1..119 chars so LINE + "\n" stays within the 120-char gate.
  if (LINE.length < 1 || LINE.length > MAX_LINE_LENGTH) {
    fail(`line must be 1..${MAX_LINE_LENGTH} characters, got ${LINE.length}`);
  }

  // 5. Write LINE + "\n" as UTF-8, then read it back and verify byte-for-byte.
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  const expected = LINE + "\n";
  writeFileSync(outPath, expected, "utf8");
  const actual = readFileSync(outPath, "utf8");
  if (actual !== expected) {
    fail("verification failed: entry.txt does not match the line exactly");
  }

  console.log(`Wrote ${outPath} (${LINE.length} chars):`);
  console.log(LINE);
}

main();
