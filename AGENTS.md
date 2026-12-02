# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS, inventory, Khata ledger, and GST invoicing app. `server.js` wires the application and `config.js` holds shop, tax, coupon, and inventory settings. HTTP handlers live in `routes/`; business logic is in `lib/` (pricing, tax, orders, inventory, ledger, invoices, reports, dates, and storage). The browser interface and assets are under `public/` (`index.html`, `js/`, and `css/`). `data/db.json` is the local JSON store. `docs/` contains project documentation. There is no separate test directory.

## Build, Test, and Development Commands

- `npm start` — start the Express app on `PORT`, or port 3000 by default.
- `npm test` — currently a placeholder that exits with “no test specified”; it does not run tests.

There is no build, lint, or formatting script configured. For local development, install the dependencies declared in `package.json` before running `npm start`.

## Coding Style & Naming Conventions

Follow the existing CommonJS JavaScript style: two-space indentation, semicolons, single-quoted strings, and small modules exporting named functions. Use descriptive lower camelCase for functions and variables; route files and library files use lowercase names such as `routes/orders.js` and `lib/pricing.js`. Keep request handling in routers and reusable calculations or state changes in `lib/`. No formatter or linter is configured, so match nearby code.

## Testing Guidelines

No test framework, test files, or coverage requirements are configured. If adding tests, introduce a test setup and document its command rather than relying on the current placeholder `npm test`. For changes to order, tax, coupon, inventory, or ledger behavior, manually verify the relevant API flow and persisted data when practical.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive summaries (for example, `support hsn gst slabs and coupon maxDiscount caps`). Keep commit subjects concise and focused. Pull requests should explain the user-visible or data impact, list the affected modules, describe verification performed, and include screenshots for browser UI changes. Call out changes to `data/db.json` handling, tax calculations, coupons, or Khata balances explicitly.

## Security & Data Handling

Do not commit real customer or shop data. `data/db.json` is rewritten as a whole by `lib/store.js`; take care when changing persistence or schema behavior. Keep secrets out of `config.js` and source control; review the existing admin export configuration before changing access behavior.
