# Little Paper v1.0 — Starter project

Pastel-blue storefront and admin dashboard starter for Little Paper Stationery & Gifts.

## Included
- Responsive customer storefront with category filters and cart
- Checkout details for KPay / WavePay / COD and MDY / YGN
- Telegram share flow (customer must tap Send in Telegram)
- Admin dashboard layout and integration checklist
- PostgreSQL Prisma schema for products, customers, orders and order items
- Server-side integration helper skeletons for Telegram and Loyverse

## Important status
This is a **starter build**, not a deployed production shop. Sample products and prices are placeholders. Admin screens are currently UI previews, not authenticated CRUD pages. Telegram's current storefront flow opens Telegram's share composer; it does not silently post to the group. For direct automatic group delivery, the server Telegram Bot API must be configured with a bot token and the group's chat ID. Google Sheets append integration and Loyverse stock/order synchronization still require credentials and implementation/testing.

## Run locally
1. Install Node.js 20+.
2. Copy `.env.example` to `.env` and configure a PostgreSQL database.
3. Run `npm install`.
4. Run `npx prisma generate` then `npm run db:push`.
5. Run `npm run dev` and open `http://localhost:3000`.

## Setup integrations
### Telegram group
1. Create a bot with Telegram's @BotFather.
2. Add the bot to the Little Paper admin group and grant permission to send messages.
3. Obtain the numeric group chat ID (commonly starts with `-100`).
4. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in the hosting provider's server environment.
5. Implement server-side order submission to call `sendTelegramOrder`; never expose the bot token in browser code.

### Google Sheets
1. In Google Cloud Console create a project and enable Google Sheets API.
2. Create a service account and private key.
3. Share the target spreadsheet with the service-account email as Editor.
4. Set service-account email, private key and spreadsheet ID in server environment.
5. Add the `googleapis` package and implement `spreadsheets.values.append` in `lib/integrations.ts`.

Suggested sheet tabs: `Orders`, `OrderItems`, `InventoryLog`, `Payments`, `Customers`.

### Loyverse
1. Finish the Loyverse Back Office setup and create locations / inventory tracking.
2. Create an API access token from the Loyverse developer/API settings available to your account.
3. Set `LOYVERSE_ACCESS_TOKEN` in server environment.
4. Implement item and inventory sync using the official Loyverse API. Keep Loyverse as the stock source of truth; do not decrement stock when a customer merely submits an unconfirmed enquiry.
5. Confirm API permissions, location mapping and duplicate-order handling before going live.

## Before production
- Replace placeholder products, prices and stock with actual shop catalogue.
- Add secure admin authentication, role checks, CSRF/rate-limit protections and audit logs.
- Add server-side order validation and atomic stock reservation/decrement on admin confirmation.
- Complete Google Sheets and Loyverse API integration and test failures/retries.
- Add privacy policy, contact details, delivery fees and return policy.
- Deploy over HTTPS and set all secrets only in server environment variables.
