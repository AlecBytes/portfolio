# 0009 · Sell chatbot downloads through a hosted checkout

**Proposed · December 2026**

## Context

Alec wants visitors to buy and download ready-made chatbots without his involvement, and to request customization or implementation help. The site has no backend, database or API routes. `/chatbots` is a prototype. Its purchase is simulated, and there are no products or checkout accounts yet. The prices shown are drafts.

## Proposal

- **Checkout** — Link each product to a checkout page run by a payment provider. The provider takes the payment, handles sales tax, delivers the file and emails the receipt. The portfolio stores no customer or payment data.
- **Products** — Start with the guided and FAQ chatbots. They run in the visitor's browser and need no AI account. Knowledge and agent chatbots need a customer's documents, systems and API keys, so they start with a request.
- **Requests** — Use the existing EmailJS delivery.

## Rationale

This keeps the site static. Taking payments or protecting files here would need a backend, which the project avoids.

## Before accepting

- Build and test the two downloads.
- Alec sets the final prices, license, refund policy and support terms.
- Compare providers on fees, sales tax, file delivery and refunds.
- Never put a paid file in `public`, because anyone could download it.

## Consequences

Going live replaces [PurchasePreview](../../src/components/chatbots/PurchasePreview.jsx) with a link per product, and removes the prototype notice and `robots` setting from the [page](../../src/app/%28home%29/%28site%29/%28pages%29/chatbots/page.js).
