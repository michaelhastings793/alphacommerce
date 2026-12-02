# Security and compliance notes

## Current application scope

AlphaCommerce is a static front-end demo. The inventory and returns page (`inventory.html`) uses sample records and browser `localStorage` so the interface can be tried without a server. It does **not** provide user accounts, authentication, authorization, a database, live inventory synchronization, payment processing, or a secure returns workflow. Browser storage is controlled by the user and is not suitable for confidential, regulated, or production business data.

Do not enter real customer information, credentials, payment-card data, or sensitive business records. Do not treat this demo as compliant with PCI DSS, GDPR, CCPA, or any other regulatory framework.

## Before production use

- Put all inventory, customer, and return operations behind a maintained server-side API and database. Enforce authorization and tenant boundaries on every request; never rely on front-end checks.
- Require strong authentication for staff and use least-privilege roles, session expiration, secure password recovery, and audit logs for product and return decisions.
- Use HTTPS throughout. Configure restrictive Content Security Policy, `frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, and an appropriate `Permissions-Policy` at the hosting layer. Review third-party scripts and assets before allowing them.
- Validate and authorize all submitted data on the server, protect state-changing requests against CSRF, rate-limit sensitive endpoints, and avoid exposing secrets in client-side code.
- Define retention, deletion, backup, incident-response, and data-subject request procedures. Collect only the personal data needed and obtain qualified legal/security review for the jurisdictions and payment flows involved.
- Add dependency and deployment scanning, security tests, and an incident contact before accepting production data.

## Reporting a security issue

Please do not include sensitive data in a public issue. Contact the repository owner privately through GitHub to coordinate a report. This project has no formal security response SLA yet.
