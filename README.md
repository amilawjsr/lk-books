# LK Books — Sri Lanka's Architectural Book Marketplace

A monochrome editorial book-selling marketplace built for Sri Lanka where the UI is stark black & white and every book cover pops in full color.

## Features
- **Monochrome Architectural UI + Full-Color Books**: Gallery Paper White & toggleable Obsidian Dark Mode with `Instrument Serif`, `Space Grotesk`, `Manrope`, and `JetBrains Mono`.
- **Mobile-Native Experience**: PWA manifest, safe-area mobile bottom navigation bar, horizontal snap-scroll shelves, and bottom-sheet drawers.
- **Sri Lanka Location & Courier Engine**: All 25 districts and major cities of Sri Lanka with automatic courier pricing (Same District LKR 350, Western Province LKR 400, Islandwide LKR 500, North/East LKR 600).
- **Authentication**: Google, Apple, and Microsoft Outlook sign-in support (plus 1-click Demo Sandbox profiles for testing Buyer, Seller, and Admin flows immediately).
- **Seller Studio (`/sell`)**: Photo upload with live full-color cover preview, Sri Lanka district/city tagging, and real-time 10% platform margin & 90% seller payout calculator.
- **PayPal Checkout & Admin Settlement Ledger (`/admin`)**: Buyers pay Book Price + Courier Fee via PayPal into the LK Books PayPal account; the Admin Panel tracks every order's 10% platform margin, courier pool, and 90% net seller payout with 1-click settlement tracking.

## Quick Start
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Going Live (PayPal & OAuth)
Copy `.env.example` to `.env.local` and fill in your credentials:
- **PayPal**: Set `PAYPAL_ENV=live`, `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, and `PAYPAL_MERCHANT_EMAIL`.
- **Google / Apple / Microsoft Outlook OAuth**: Set the respective client IDs and secrets in `.env.local`.
