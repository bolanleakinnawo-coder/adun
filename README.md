# ÀDÙN Kitchen — Website

Episode 01 of *If I Designed Your Website, This Is What It Would Look Like.*
A concept website for a contemporary Yoruba restaurant in Lagos.

Plain HTML, CSS and JavaScript. No build step, no framework, no dependencies.

## Files

```
index.html              Homepage
menu.html               Full menu + ordering
assets/css/styles.css   All styles (responsive)
assets/js/config.js     WhatsApp number, delivery fee, areas  ← edit this first
assets/js/menu-data.js  Dishes, prices, photos, tags           ← edit the menu here
assets/js/app.js        Cart, drawer, checkout, mobile nav, animations
assets/images/          Optimised photos
```

## Deploy (Vercel)

1. Unzip the folder.
2. Go to vercel.com → Add New → Project, and drag the `adun-kitchen` folder in
   (or push it to a GitHub repo and import it).
3. Framework preset: **Other**. No build command. Output directory: leave as root.

It also works on Netlify (drag and drop the folder) or any static host. You can open
`index.html` straight from your computer to preview it.

## Before going live

- `assets/js/config.js` → set `whatsappNumber` (e.g. `"2348012345678"`).
  Until it's set, WhatsApp opens with the order text and the customer picks a chat.
- Replace the placeholder contact details in both HTML files (top bar and footer):
  address "Admiralty Way, Lekki Phase 1", phone "+234 800 000 0000",
  email "hello@adunkitchen.com", the Google Maps link, and the Instagram / TikTok links.
- Prices and dishes in `menu-data.js` are concept values.

## What works now

- Add to order from the homepage and the menu page, with quantity steppers.
- Cart shared across pages and saved in the browser (survives a refresh).
- Delivery or pickup, delivery fee, subtotal and total.
- Checkout form with validation (name, Nigerian phone number, address for delivery).
- Order sent to WhatsApp as a ready-to-send message with items, totals and customer details.
- Responsive layouts, full-screen mobile navigation, sticky mobile order bar,
  keyboard support (Esc closes panels), reduced-motion support.

## Not included yet (production features)

- **Online card payment.** Checkout currently hands the order to WhatsApp.
  To take payments, add a provider such as Korapay or Paystack inside
  `submitCheckout()` in `app.js` (their inline checkout script), and verify each
  payment on a small server or serverless function before confirming the order.
- **Order storage / admin dashboard.** Orders aren't saved anywhere except the
  WhatsApp chat. A serverless function plus a database would be the next step.
- **Real dish photography.** Every dish has a photo, but some are the closest free
  stock match rather than the exact dish (Abula, Àmàlà & Ewédú, Pounded Yam & Efo Riro,
  Ofada & Ayamase, Moin Moin, Assorted Meat). Swap in the restaurant's own photos in
  `assets/images/` using the same file names.

## Credits

Photography from Pexels (free to use under the Pexels licence).
Fonts: Instrument Serif and Poppins (Google Fonts).
