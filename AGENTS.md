# Repository Guidelines

## Project Structure

- `server.js` configures Express, serves the browser UI, mounts the API under `/api`, and handles printable invoices. `config.js` holds shop settings, GST slabs, and coupon rules.
- `routes/` contains the product, order, customer, and report HTTP handlers. Keep business logic in `lib/`, where pricing, inventory, Khata, invoices, and JSON persistence are implemented.
- `public/index.html`, `public/js/app.js`, and `public/css/style.css` make up the browser UI. `data/db.json` holds mutable shop data, including orders, stock, balances, and audit entries.

## Local Development

- `npm install` installs Express and body-parser.
- `npm start` runs `node server.js`. Open `http://localhost:3000` unless `PORT` is set.
- There is no build step. `npm test` is a placeholder that always exits with an error.

## Coding Style

Use two-space indentation, single quotes, and semicolons. Follow the surrounding CommonJS style with `require()` and `module.exports` or `exports`. Use lowercase module filenames such as `pricing.js` and descriptive camelCase function names such as `computeTotals()`. The project has no configured formatter or linter.

## Testing and Data Handling

There is no automated test framework, coverage target, or test naming convention. Verify affected flows locally with disposable data because placing orders, cancelling orders, and recording settlements rewrite `data/db.json`. Keep real customer data and incidental database changes out of pull requests.

For pricing changes, check the cart preview and saved order totals with mixed GST slabs, capped percentage coupons, and flat coupons. Compare the saved GST and total with the printable invoice and reconciliation report. For Khata changes, verify the resulting customer balance.

## Commits and Pull Requests

Git history uses short, lowercase, descriptive subjects such as `customer khata credit ledger and order cancellation`. In pull requests, describe the behavior change, list the checks you ran and their results, link the related issue if available, and include screenshots for visible POS or invoice changes.
