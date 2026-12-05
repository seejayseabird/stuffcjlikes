(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.StuffCjLikes = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function sortLinks(links) {
    return links
      .map(function (item, index) {
        return { item: item, index: index };
      })
      .sort(function (a, b) {
        var da = a.item.date || "";
        var db = b.item.date || "";
        if (da !== db) return db < da ? -1 : 1;
        return b.index - a.index;
      })
      .map(function (entry) {
        return entry.item;
      });
  }

  function uniqueCategories(links) {
    var seen = [];
    var set = {};
    for (var i = 0; i < links.length; i++) {
      var cat = String((links[i] && links[i].category) || "").trim();
      if (cat && !set[cat]) {
        set[cat] = true;
        seen.push(cat);
      }
    }
    return seen;
  }

  function filterByCategory(links, category) {
    if (!category || category === "All") return links.slice();
    return links.filter(function (item) {
      return item.category === category;
    });
  }

  function categorySlug(name) {
    return String(name)
      .trim()
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function categoryFromHash(hash, categories) {
    var raw = String(hash || "").replace(/^#/, "");
    if (!raw || raw === "all") return "All";
    var decoded = raw;
    try {
      decoded = decodeURIComponent(raw);
    } catch (err) {
      decoded = raw;
    }
    for (var i = 0; i < categories.length; i++) {
      var cat = categories[i];
      var slug = categorySlug(cat);
      if (cat === decoded || slug === decoded || slug === raw || slug === categorySlug(decoded)) {
        return cat;
      }
    }
    // Unique prefix: #boots still opens "Boots & Shoes" (#boots-shoes)
    var needle = categorySlug(decoded) || raw;
    var prefixMatches = [];
    for (var j = 0; j < categories.length; j++) {
      var s = categorySlug(categories[j]);
      if (needle && s.indexOf(needle + "-") === 0) {
        prefixMatches.push(categories[j]);
      }
    }
    if (prefixMatches.length === 1) return prefixMatches[0];
    // Retired slugs: #pants still opens Clothing
    var aliases = { pants: "clothing" };
    var aliasSlug = aliases[needle];
    if (aliasSlug) {
      for (var k = 0; k < categories.length; k++) {
        if (categorySlug(categories[k]) === aliasSlug) return categories[k];
      }
    }
    return "All";
  }

  function formatDate(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!match) return iso || "";
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function domainOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (err) {
      return "";
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function render(links, selected) {
    var tabs = document.getElementById("tabs");
    var cards = document.getElementById("cards");
    var status = document.getElementById("status");
    var categories = uniqueCategories(links);
    var sorted = sortLinks(filterByCategory(links, selected));
    var tabNames = ["All"].concat(categories);

    tabs.innerHTML = tabNames
      .map(function (name) {
        var slug = name === "All" ? "all" : categorySlug(name);
        var active = name === selected ? " active" : "";
        var aria = name === selected ? ' aria-current="page"' : "";
        return (
          '<a class="tab' +
          active +
          '" href="#' +
          slug +
          '"' +
          aria +
          ">" +
          escapeHtml(name) +
          "</a>"
        );
      })
      .join("");

    if (!sorted.length) {
      cards.innerHTML = '<p class="empty">No links in this category yet.</p>';
    } else {
      cards.innerHTML = sorted
        .map(function (item) {
          var title = escapeHtml(item.title || item.url || "Untitled");
          var url = escapeHtml(item.url || "#");
          var note = item.note ? '<p class="note">' + escapeHtml(item.note) + "</p>" : "";
          var image = item.image
            ? '<img src="' + escapeHtml(item.image) + '" alt="" loading="lazy">'
            : "";
          var domain = escapeHtml(domainOf(item.url));
          var date = escapeHtml(formatDate(item.date));
          var cls = item.image ? "card has-image" : "card";
          return (
            '<article class="' +
            cls +
            '">' +
            image +
            '<h2 class="card-title"><a href="' +
            url +
            '" target="_blank" rel="noopener noreferrer">' +
            title +
            "</a></h2>" +
            note +
            '<p class="meta"><span class="date">' +
            date +
            '</span><span class="domain">' +
            domain +
            "</span></p>" +
            "</article>"
          );
        })
        .join("");
    }

    var label = selected === "All" ? "All links" : selected;
    status.hidden = false;
    status.textContent = label + " · " + sorted.length + (sorted.length === 1 ? " link" : " links");
  }

  function start(options) {
    var dataUrl = (options && options.dataUrl) || "links.json?v=202612050937";
    var status = document.getElementById("status");
    var cards = document.getElementById("cards");

    function paint(links) {
      var categories = uniqueCategories(links);
      var selected = categoryFromHash(window.location.hash, categories);
      render(links, selected);
    }

    fetch(dataUrl, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("Could not load links.json");
        return res.json();
      })
      .then(function (data) {
        var links = Array.isArray(data) ? data : [];
        paint(links);
        window.addEventListener("hashchange", function () {
          paint(links);
        });
      })
      .catch(function (err) {
        if (status) {
          status.hidden = false;
          status.textContent = "Could not load the links list. Check links.json and try again.";
        }
        if (cards) {
          cards.innerHTML = "";
        }
        console.error(err);
      });
  }

  return {
    sortLinks: sortLinks,
    uniqueCategories: uniqueCategories,
    filterByCategory: filterByCategory,
    categorySlug: categorySlug,
    categoryFromHash: categoryFromHash,
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    domainOf: domainOf,
    start: start,
  };
});
