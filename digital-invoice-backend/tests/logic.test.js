import { test } from "node:test";
import assert from "node:assert/strict";
import { isStockActive, itemsKey, nextPaymentStatus, pickLocked } from "../utils/invoiceLogic.js";
import { sanitizeBody } from "../utils/crud.js";
import { buildPayload, findMissingFields } from "../services/fbrService.js";

test("cancelled invoice ka stock active nahi", () => {
  assert.equal(isStockActive("cancelled"), false);
  assert.equal(isStockActive("draft"), true);
  assert.equal(isStockActive("paid"), true);
});

test("itemsKey same items par same, qty badle to different", () => {
  const a = [{ itemId: "abc", qty: 2 }];
  const b = [{ itemId: "abc", qty: 2, rate: 99 }]; // rate change se stock nahi badalta
  const c = [{ itemId: "abc", qty: 3 }];
  assert.equal(itemsKey(a), itemsKey(b));
  assert.notEqual(itemsKey(a), itemsKey(c));
});

test("payment status: poori raqam mili to paid, phir kam hui to sent", () => {
  assert.equal(nextPaymentStatus({ status: "sent", total: 1000, receivedAmount: 1000 }), "paid");
  assert.equal(nextPaymentStatus({ status: "overdue", total: 1000, receivedAmount: 1200 }), "paid");
  assert.equal(nextPaymentStatus({ status: "paid", total: 1000, receivedAmount: 400 }), "sent");
  assert.equal(nextPaymentStatus({ status: "sent", total: 1000, receivedAmount: 400 }), "sent");
});

test("draft aur cancelled status payment se nahi badalta", () => {
  assert.equal(nextPaymentStatus({ status: "draft", total: 100, receivedAmount: 100 }), "draft");
  assert.equal(nextPaymentStatus({ status: "cancelled", total: 100, receivedAmount: 100 }), "cancelled");
});

test("total 0 invoice paid mark nahi hoti", () => {
  assert.equal(nextPaymentStatus({ status: "sent", total: 0, receivedAmount: 0 }), "sent");
});

test("pickLocked sirf FBR-locked fields lata hai", () => {
  const locked = pickLocked({ items: [1], status: "paid", remarks: "x", date: "d" });
  assert.deepEqual(Object.keys(locked).sort(), ["client", "business", "date", "discountPct", "gh236Pct", "invoiceType", "items", "otherChargesAmount", "taxPct"].sort());
  assert.equal("status" in locked, false);
});

test("sanitizeBody protected fields hata deta hai", () => {
  const out = sanitizeBody({ name: "A", _id: "x", createdBy: "u", __v: 3 });
  assert.deepEqual(out, { name: "A" });
});

const sampleInvoice = (over = {}) => ({
  number: "INV-0001",
  invoiceType: "Sale Invoice",
  date: new Date("2026-11-19T20:00:00Z"), // Karachi mein 20 Nov, 01:00
  business: { name: "Seller", ntn: "1234567", province: "Sindh", address: "Karachi" },
  client: { name: "Buyer", ntn: "7654321", province: "Punjab", address: "Lahore", registrationType: "Registered" },
  items: [{ hsCode: "1234.5678", desc: "Item", qty: 2, rate: 100, amount: 200, grossAmount: 200, taxAmount: 0, taxRatePct: 18 }],
  taxPct: 18,
  ...over,
});

test("FBR date Pakistan time ke hisaab se (UTC par 19 Nov, PKT par 20 Nov)", () => {
  const payload = buildPayload(sampleInvoice());
  assert.equal(payload.invoiceDate, "2026-11-20");
  assert.equal(payload.invoiceType, "Sale Invoice");
  assert.equal("refInvoiceNo" in payload, false);
});

test("credit note payload mein Debit Note aur refInvoiceNo jata hai", () => {
  const payload = buildPayload(sampleInvoice({ invoiceType: "Debit Note", refInvoiceNo: "IRN-ABC-123" }));
  assert.equal(payload.invoiceType, "Debit Note");
  assert.equal(payload.refInvoiceNo, "IRN-ABC-123");
});

test("credit note bina original IRN ke submit nahi hota", () => {
  const problems = findMissingFields(sampleInvoice({ invoiceType: "Debit Note", refInvoiceNo: "" }));
  assert.ok(problems.some((p) => p.includes("IRN")));
});
