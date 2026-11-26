# Experiment 12: MyShop e-commerce demo

## Run

From this folder, run `npm install` once and then `npm start`. Open the shop at `http://localhost:3000` and the seller master panel at `http://localhost:3000/seller.html`.

The app supports browsing products, a browser-local cart with quantity controls, simulated checkout, an orders view, and seller-side add/edit/delete product management. Products, stock changes, and orders are held in memory and reset when the server restarts.

## Demo checkout

Checkout is simulated; no payment is processed. Do not enter real card details. For the demo, use card number `1234 5678 9012 3456`, an unexpired date such as `12/30`, and CVV `123`. The server validates the values, calculates the total from its product data, updates stock, and stores only the card's last four digits with the order.

The seller page has no authentication and is intended only for local demonstration.
