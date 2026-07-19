import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCAN_DIRS = ["src", ".next-independent"];
const APPROVED_EMAIL = "majidcamille1698@gmail.com";
const APPROVED_URLS = new Set([
  "https://github.com/chain1698",
  "https://www.linkedin.com/in/majid-chemali-375305257/",
  "https://www.kaggle.com/majidchemali",
]);

const TEXT_EXTENSIONS = new Set([
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".md",
  ".mdx",
  ".json",
  ".html",
]);

const violations = [];

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...walk(full));
      continue;
    }
    if (TEXT_EXTENSIONS.has(path.extname(full))) out.push(full);
  }
  return out;
}

function add(file, line, reason, text) {
  violations.push({
    file: path.relative(ROOT, file),
    line,
    reason,
    text: text.trim(),
  });
}

function stripTrailingPunctuation(url) {
  return url.replace(/[)"'`>,.;]+$/u, "");
}

function validateLine(file, lineNumber, line) {
  if (/lorem ipsum/i.test(line)) {
    add(file, lineNumber, "lorem ipsum placeholder text", line);
  }

  if (/example\.com/i.test(line)) {
    add(file, lineNumber, "example.com placeholder URL", line);
  }

  if (/\b(?:TODO|FIXME)\b/.test(line)) {
    add(file, lineNumber, "TODO/FIXME text in scanned source", line);
  }

  if (/coming soon/i.test(line) && !/honestly reserved|reserved/i.test(line)) {
    add(file, lineNumber, "unapproved coming soon copy", line);
  }

  if (/https:\/\/github\.com\/repos\?q=owner%3A%40me/i.test(line)) {
    add(file, lineNumber, "authenticated GitHub filter URL", line);
  }

  const urls = line.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
  for (const rawUrl of urls) {
    const url = stripTrailingPunctuation(rawUrl);
    if (
      /https?:\/\/(?:www\.)?(?:github|linkedin|kaggle)\.com/i.test(url) &&
      !APPROVED_URLS.has(url)
    ) {
      add(file, lineNumber, `unapproved public profile URL: ${url}`, line);
    }
  }

  const emails = line.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? [];
  for (const email of emails) {
    if (email.toLowerCase() !== APPROVED_EMAIL) {
      add(file, lineNumber, `unapproved email: ${email}`, line);
    }
  }
}

for (const dir of SCAN_DIRS) {
  for (const file of walk(path.join(ROOT, dir))) {
    const content = readFileSync(file, "utf8");
    content.split(/\r?\n/u).forEach((line, index) => {
      validateLine(file, index + 1, line);
    });
  }
}

if (violations.length > 0) {
  for (const violation of violations) {
    console.error(
      `${violation.file}:${violation.line} ${violation.reason}\n  ${violation.text}`,
    );
  }
  process.exit(1);
}

console.log("Content validation passed.");
