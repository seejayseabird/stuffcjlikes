const assert = require("assert");
const fs = require("fs");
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
assert.strictEqual(lib.categorySlug("Boots & Shoes"), "boots-shoes");
assert.strictEqual(lib.escapeHtml("Boots & Shoes"), "Boots &amp; Shoes");
assert.strictEqual(lib.categoryFromHash("#clothes", ["Clothes", "Outdoors"]), "Clothes");
assert.strictEqual(lib.categoryFromHash("#all", ["Clothes", "Outdoors"]), "All");
assert.strictEqual(lib.categoryFromHash("", ["Clothes", "Outdoors"]), "All");
assert.strictEqual(lib.categoryFromHash("#boots-shoes", ["Watches", "Boots & Shoes"]), "Boots & Shoes");
assert.strictEqual(lib.categoryFromHash("#boots", ["Watches", "Boots & Shoes"]), "Boots & Shoes");
assert.strictEqual(lib.categoryFromHash("#Boots%20%26%20Shoes", ["Watches", "Boots & Shoes"]), "Boots & Shoes");
assert.strictEqual(lib.domainOf("https://www.barbour.com/jackets"), "barbour.com");
assert.strictEqual(lib.formatDate("2026-12-01"), "Dec 1, 2026");

// Single category / one entry should not look empty
const one = [
  { title: "Only watch", url: "https://timex.com/products/example", category: "Watches", date: "2026-12-03" },
];
assert.deepStrictEqual(lib.uniqueCategories(one), ["Watches"]);
const oneSorted = lib.sortLinks(lib.filterByCategory(one, "Watches"));
assert.strictEqual(oneSorted.length, 1);
assert.strictEqual(oneSorted[0].title, "Only watch");
assert.deepStrictEqual(lib.sortLinks(lib.filterByCategory(one, "All")).map((x) => x.title), ["Only watch"]);
assert.strictEqual(lib.categoryFromHash("#watches", ["Watches"]), "Watches");
assert.strictEqual(lib.categoryFromHash("#clothes", ["Watches"]), "All", "unknown hash falls back to All, not an empty category");
assert.strictEqual(lib.filterByCategory(one, "Clothes").length, 0);

const live = JSON.parse(fs.readFileSync("links.json", "utf8"));
assert.ok(live.length >= 1, "links.json should not be empty");
assert.ok(live.every((item) => !String(item.title).startsWith("Example:")), "example entries should be gone");
assert.deepStrictEqual(lib.uniqueCategories(live), ["Watches", "Boots & Shoes", "Clothing"]);
const tabNames = ["All"].concat(lib.uniqueCategories(live));
assert.ok(tabNames.includes("Boots & Shoes"), "Boots & Shoes tab should appear automatically from the data");
assert.ok(tabNames.includes("Clothing"), "Clothing tab should appear automatically from the data");
assert.strictEqual(lib.categorySlug("Clothing"), "clothing");
assert.strictEqual(lib.categoryFromHash("#clothing", ["Watches", "Boots & Shoes", "Clothing"]), "Clothing");
assert.strictEqual(lib.categoryFromHash("#pants", ["Watches", "Boots & Shoes", "Clothing"]), "Clothing");
assert.strictEqual(lib.categoryFromHash("#boots", ["Watches", "Boots & Shoes", "Clothing"]), "Boots & Shoes");
assert.strictEqual(lib.categoryFromHash("#boots-shoes", ["Watches", "Boots & Shoes", "Clothing"]), "Boots & Shoes");
const watches = lib.sortLinks(lib.filterByCategory(live, "Watches"));
assert.deepStrictEqual(watches.map((x) => x.title), [
  "Omega Seamaster Aqua Terra Ryder Cup",
  "Cartier Tank Basculante",
  "Hamilton Khaki Field Quartz 38mm",
  "Peanuts x Q Timex GMT 38mm Stainless Steel Bracelet Watch",
  "Timex Marlin Jet Quartz Chronograph 40mm Leather Strap Watch",
  "Timex Marlin Jet Chronograph 40mm Stainless Steel Bracelet Watch",
]);
assert.ok(watches.every((item) => item.note && item.category === "Watches"));
assert.ok(watches.filter((item) => item.title.includes("Timex")).every((item) => item.image));
assert.ok(watches[0].image, "Omega should have a photo");
assert.strictEqual(watches[0].note, "$5,845 at Chrono24");
assert.ok(watches[1].image, "Cartier should have a photo");
assert.strictEqual(watches[2].note, "$445 at Hamilton");
const boots = lib.sortLinks(lib.filterByCategory(live, "Boots & Shoes"));
assert.deepStrictEqual(boots.map((x) => x.title), [
  "Alden 563 Tassel Loafer in Color 8 Shell Cordovan",
  "Alden Indy Boot D7913HC - Natural, Commando Sole",
  "Rancourt Acadia Chukka - Natural Chromexcel",
  "Lucchese Sunset Roper Boot - Tan Goat",
  "Tecovas The Earl Roper Boot - Brown Ostrich Full Quill",
]);
assert.strictEqual(boots[0].note, "$967 at Alden Madison");
assert.strictEqual(boots[1].note, "$778 at The Shoe Mart");
assert.ok(boots.every((item) => item.image && item.category === "Boots & Shoes"));
const clothing = lib.sortLinks(lib.filterByCategory(live, "Clothing"));
assert.strictEqual(clothing.length, 1);
assert.strictEqual(clothing[0].title, "Men's Organic Cotton Stretch Corduroy 5-Pocket Pants in Light Brown Cambridge");
assert.strictEqual(clothing[0].note, "$60 at Quince");
assert.ok(clothing[0].image);
assert.strictEqual(clothing[0].category, "Clothing");
assert.strictEqual(lib.sortLinks(live)[0].title, "Alden 563 Tassel Loafer in Color 8 Shell Cordovan", "newest/last-in-file should lead All");

console.log("All sort and category tests passed.");
