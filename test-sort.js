const assert = require("assert");
const lib = require("./app.js");

const sample = [
  { title: "Older clothes", url: "https://www.patagonia.com", category: "Clothes", date: "2026-11-18" },
  { title: "Newer clothes", url: "https://www.barbour.com", category: "Clothes", date: "2026-12-01" },
  { title: "Same day A", url: "https://www.rei.com", category: "Outdoors", date: "2026-11-20" },
  { title: "Same day B", url: "https://www.llbean.com", category: "Outdoors", date: "2026-11-20" },
];

const byDate = lib.sortLinks(sample);
assert.deepStrictEqual(
  byDate.map((x) => x.title),
  ["Newer clothes", "Same day B", "Same day A", "Older clothes"],
  "sort by date descending, later file entry first on ties"
);

const outdoor = lib.sortLinks(lib.filterByCategory(sample, "Outdoors"));
assert.deepStrictEqual(
  outdoor.map((x) => x.title),
  ["Same day B", "Same day A"],
  "Outdoors should list the later file entry first when dates match"
);

assert.deepStrictEqual(lib.uniqueCategories(sample), ["Clothes", "Outdoors"]);
assert.strictEqual(lib.filterByCategory(sample, "All").length, 4);
assert.strictEqual(lib.categorySlug("Outdoor Gear"), "outdoor-gear");
assert.strictEqual(lib.categoryFromHash("#clothes", ["Clothes", "Outdoors"]), "Clothes");
assert.strictEqual(lib.categoryFromHash("#all", ["Clothes", "Outdoors"]), "All");
assert.strictEqual(lib.categoryFromHash("", ["Clothes", "Outdoors"]), "All");
assert.strictEqual(lib.domainOf("https://www.barbour.com/jackets"), "barbour.com");
assert.strictEqual(lib.formatDate("2026-12-01"), "Dec 1, 2026");

const fs = require("fs");
const seeded = JSON.parse(fs.readFileSync("links.json", "utf8"));
assert.ok(seeded.every((item) => String(item.title).startsWith("Example:")));
const clothes = lib.sortLinks(lib.filterByCategory(seeded, "Clothes"));
assert.strictEqual(clothes[0].title, "Example: Barbour", "Barbour is newer and should lead Clothes");
const outdoors = lib.sortLinks(lib.filterByCategory(seeded, "Outdoors"));
assert.strictEqual(outdoors[0].title, "Example: L.L.Bean", "L.L.Bean is later in the file on the same date");
const all = lib.sortLinks(seeded);
assert.deepStrictEqual(
  all.map((x) => x.title),
  ["Example: Barbour", "Example: L.L.Bean", "Example: REI", "Example: Patagonia"]
);

console.log("All sort and category tests passed.");
