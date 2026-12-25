# Sunday — Smart Grocery List & Inventory Manager

A responsive, installable grocery planning app for a shared household. It keeps a working inventory, tracks lot expiry dates and prices, organizes a shared shop by aisle, recommends pantry top-ups, and connects simple recipes to the grocery list.

## Run it

Requires Node.js 20 or newer. The application uses Node's built-in modules and requires no package installation.

```sh
npm start
```

Then visit [http://localhost:3001](http://localhost:3001). `npm run dev` restarts the server after API changes. The first run seeds a demo household; later changes are saved to `.data/grocery.json`.

## Try it out

- Add and search pantry items, track quantities and use-by dates, and record optional shop prices.
- Check items off a shared grocery list, grouped by aisle; add custom items and household members.
- Find recipes inspired by current stock and add their missing ingredients to the list.
- Review restock and expiry suggestions, consume lots, look up a sample barcode, and import a sample receipt.
- Install the PWA from a supporting browser. Its app shell can open offline; API changes require a connection.

## API

The built-in Node HTTP server exposes JSON endpoints under `/api`: household session and invitations; inventory items, lots, consumption and overview; shopping lists, check-offs and suggestions; recipe lookup and list additions; five-entry price histories; receipt and barcode demos; and `/api/health`.

## Tests

```sh
npm test
```

Tests use `node:test` and `node:assert`; the HTTP integration test launches a disposable server and data directory.

## Project layout

```text
apps/api/domain.js            Inventory and suggestion rules
apps/api/server.js            HTTP API, static server and JSON persistence
apps/api/test/                Domain and HTTP integration tests
apps/web/index.html           Responsive PWA and application screens
apps/web/styles.css           Responsive visual design
apps/web/app.js               Browser interactions and API client
apps/web/service-worker.js    Cached offline application shell
apps/web/manifest.webmanifest Installable app metadata
```

### Demo limitations

This is a self-contained local demo. It does not include production user authentication, PostgreSQL/Prisma or Redis job workers, hardware camera-based scanning, or OCR; household invitations, receipt import, and barcode resolution are demo stubs. The JSON store suits local exploration rather than concurrent or production use.
