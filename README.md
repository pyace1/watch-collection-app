# Watch Collection

A free, private app for watch collectors. Keep track of the watches you own, the ones you are hunting for, and what they cost on the market. Works on phone and desktop.

**Open the app:** https://pyace1.github.io/watch-collection-app/

## What it does

- **Collection and Wishlist**: two lists, with up to 6 photos per watch and a main photo.
- **Details**: brand, model, reference, caliber, movement, year, case diameter, thickness, lug width, water resistance, material, condition, service history, price paid, estimated value.
- **Price tracking**: log the prices you find (with the site, date and link). The app shows lowest, average and highest, converts currencies, draws a trend line and tells you when a price is at or under your target.
- **Market search**: one tap opens a search for the watch on eBay (including *sold* listings, the real market value), Chrono24, Catawiki, Vinted, Kleinanzeigen, Yahoo Auctions Japan, Mercari, Rakuma and more. You choose which sites to use.
- **Search** across all fields, **sort**, **compare** up to 4 watches side by side, **statistics**.
- **Backup**: export everything (with photos) as JSON, restore it later, or export a CSV for a spreadsheet.
- English and Serbian, dark and light theme, works offline once opened.

## Install it

- **Android / desktop Chrome or Edge**: open the link, then use "Install app" (Settings tab) or the install icon in the address bar.
- **iPhone**: open the link in Safari, tap Share, then "Add to Home Screen".

## Privacy

Everything is stored **only on your device**, in the browser (IndexedDB). There is no account, no server, no tracking and no ads. Clearing your browser data deletes your collection, so make a backup from Settings from time to time.

## About price search

The app is serverless, so it cannot read other websites by itself (browsers block that). It opens the searches for you and you log the prices you find. Fully automatic price fetching would need a small server and API keys, which is outside the "nothing leaves your device" idea of this app.

## Tech

Plain HTML, CSS and JavaScript, no build step and no dependencies. Files: index.html, styles.css, app.js, i18n.js, sw.js (offline), manifest.webmanifest. To add a language, copy the "en" block in i18n.js.
