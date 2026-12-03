# Stuff C.J. Likes

A simple website of links C.J. likes. Links are divided into clickable categories. Inside each category, the newest link is shown first.

Live site (once GitHub Pages is on): https://seejayseabird.github.io/stuffcjlikes/

## How to add a link

You only need to edit one file: `links.json`.

1. Open the repository on github.com: https://github.com/seejayseabird/stuffcjlikes
2. Click `links.json`.
3. Click the pencil icon (Edit this file).
4. Copy an existing block, paste a new one, and change the fields. Put a comma between blocks, and keep the `[` at the top and the `]` at the bottom.
5. Scroll down, add a short commit message like "Add a link", and click **Commit changes**.

The site usually updates in about a minute. Refresh the page if you do not see it yet.

A link looks like this:

```json
{
  "title": "Name of the thing",
  "url": "https://example.com",
  "category": "Clothes",
  "date": "2026-12-03",
  "note": "Optional short comment.",
  "image": "https://example.com/picture.jpg"
}
```

- `title`, `url`, `category`, and `date` (year-month-day, like `2026-12-03`) are required.
- `note` and `image` are optional. If you do not want them, leave those lines out.
- The date is what controls the order. Newer dates appear first. If two links share the same date, the one lower in the file is shown first.

You can delete the example entries (the ones whose titles start with `Example:`) whenever you are ready to post real links.

## How to add a new category

Just use a new category name in `links.json`. You do not need to edit any other file. A new tab will appear automatically.

Category tabs are also links. Ampersands in a name are fine: "Boots & Shoes" becomes `#boots-shoes`. Watches is `#watches`, and everything together is `#all`. You can send someone a category directly, for example:

https://seejayseabird.github.io/stuffcjlikes/#boots-shoes

## Local preview

If you want to look at the site on your computer before it is online:

```bash
cd stuffcjlikes
python3 -m http.server 8080
```

Then open http://127.0.0.1:8080/ in a browser.
