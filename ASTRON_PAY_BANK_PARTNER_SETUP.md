# ASTRON Pay — UPI QR mode (₹599)

## Current website behaviour
The checkout displays a UPI QR code and a UPI payment intent with a fixed amount of ₹599 (INR). The QR was generated from the UPI address encoded in the QR image supplied for this project. UPI apps may show the amount prefilled when they support the standard UPI payment intent parameters.

## Important limitations
- This is a static UPI QR / payment-intent flow, not a payment gateway.
- The static website cannot detect whether a UPI transfer succeeded.
- The page must not unlock Astro Prime based on a screenshot, customer-entered UTR, or return from a UPI app.
- A responsible authorised account holder must independently verify the payment in the official bank/merchant records and activate the order using a secure fulfilment process.
- A static QR does not provide unique order matching or automated reconciliation. For automated verification, use a supported merchant UPI integration or an authorised payment provider with signed server-side notifications.

## Account and compliance
The account holder must confirm that the account and QR are permitted for receiving commercial payments, and complete any required merchant onboarding. A personal UPI QR may not be suitable for business collections. Do not publish it until this is confirmed.

## Safety
Never collect or store customers' UPI PINs, OTPs, card details or banking passwords. Never treat a payment screenshot as proof. Keep paid product files private and only deliver them after independently verified payment.
