# Changes (v1.2)

## Security
- Master-data writes admin-only, sab writes audit log mein.
- JWT_SECRET >= 32 chars mandatory (backend + frontend), koi fallback secret nahi. HS256 only.
- Har request par DB se user check: disabled user ka token bhi kaam nahi karta, role change foran lagta hai.
- Login rate limit (15 min mein 10), helmet, generic error messages.
- Password minimum 8 characters.

## Invoices
- Stock: create par ghatta hai; edit (items/qty), cancel, delete par purana stock wapas aata hai.
- Bulk FBR submit bhi stock adjust karta hai; FBR par submit invoice dobara submit/delete nahi hoti.
- FBR-submitted invoice ke items/party/tax lock; sirf status, payment, remarks badal sakte hain.
- Payment status: poori raqam mili to `paid`; due date guzar gayi to `overdue` (auto).
- Credit note (FBR `Debit Note`) with `refInvoiceNo` = original IRN; stock wapas.
- Cancel invoice (reason ke saath).

## Users
- Admin: list, role, enable/disable, reset password, delete (apna account / last admin protected).
- Har user: apna password change.

## Audit
- Invoice, user aur master-data ke har change ka log; admin `/audit` page par dekh sakta hai.

## Reports / FBR
- Dashboard aggregation se (memory mein saari invoices load nahi hotin), Pakistan timezone ke hisaab se monthly totals.
- FBR date Pakistan time (UTC+5) ke hisaab se.

## Setup
- `.env.example` (backend) aur `.env.local.example` (frontend) add kiye.
- Tests: `cd digital-invoice-backend && npm install && npm test`.

## Not verified here
- Real MongoDB integration tests (sandbox mein MongoDB binary download nahi hui).
- FBR live API (sandbox token ke bagair). Debit Note ka `refInvoiceNo` field FBR DI doc v1.12 se verify karein.
