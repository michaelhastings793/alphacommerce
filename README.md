# AlphaCommerce

A static marketplace and operations dashboard demo built with HTML, CSS, and vanilla JavaScript. The customer discovery page offers optional, browser-local product recommendations and an in-page demo support assistant. Inventory and return examples are also demos, not connected to a live commerce backend.

## Pages

- `index.html` — marketplace operations overview.
- `customer-home.html` — customer discovery, optional personalized picks, and support chat demo.
- `inventory.html` — sample inventory management and return request workflow.
- `profile.html` — sample customer profile.

## Run locally

Open `customer-home.html` or `index.html` in a browser. No build step or dependencies are required. A local static server is recommended for consistent browser behavior:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000/customer-home.html`.

## Personalization and support limitations

Personalization is off until the visitor opts in. If enabled, viewed and demo-purchased product IDs are stored in that browser's `localStorage`; they are not sent to a server. The support panel gives canned demo answers, does not save conversations, and cannot access real orders or contact a human. No checkout or actual purchase is performed. Do not enter real customer, payment, or confidential data. Review `SECURITY.md` before adapting this prototype for production.
