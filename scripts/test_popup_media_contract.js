const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(root, "docs", "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "docs", "styles.css"), "utf8");
const data = JSON.parse(fs.readFileSync(path.join(root, "docs", "data", "watchlist.json"), "utf8"));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(
  app.includes('window.matchMedia("(max-width: 640px), (pointer: coarse)")'),
  "JavaScript must treat a coarse pointer as touch-dialog mode",
);
assert(
  /@media \(max-width: 640px\), \(pointer: coarse\)\s*\{[\s\S]*?\.sort-popup\.sort-popup--mobile\s*\{/.test(css),
  "Sort dialog CSS must support a coarse pointer at desktop viewport widths",
);
assert(
  /@media \(max-width: 640px\), \(pointer: coarse\)\s*\{[\s\S]*?\.services-popup\.services-popup--mobile\s*\{/.test(css),
  "Services dialog CSS must support a coarse pointer at desktop viewport widths",
);
assert(
  /@media \(pointer: coarse\)\s*\{[\s\S]*?\.popup-sheet-backdrop:not\(\.hidden\)\s*\{[\s\S]*?display:\s*block\s*!important/.test(css),
  "Touch dialogs must show their backdrop at desktop viewport widths",
);

const providerIds = new Set();
const region = String(data.stream_region || "US").toUpperCase();
for (const movie of data.movies || []) {
  const streaming = movie.streaming && typeof movie.streaming === "object" ? movie.streaming : {};
  const regionProviders = streaming[region] || {};
  for (const bucket of ["flatrate", "rent", "buy"]) {
    for (const provider of regionProviders[bucket] || []) {
      const id = Number(provider.provider_id);
      if (Number.isFinite(id)) providerIds.add(id);
    }
  }
}
assert(providerIds.size > 0, "Watchlist data must contain provider options for the Services dialog");

console.log(JSON.stringify({
  result: "pass",
  providerOptionCount: providerIds.size,
  contract: "desktop-width coarse-pointer dialogs",
}, null, 2));
