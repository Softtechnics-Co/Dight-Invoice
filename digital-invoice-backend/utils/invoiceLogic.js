import Invoice from "../models/Invoice.js";

// Ye fields FBR par submit hone ke baad lock ho jaati hain (FBR record ke mutabiq).
// Status, payment (receivedAmount) aur remarks/notes badal sakte hain.
export const LOCKED_WHEN_SUBMITTED = [
  "items",
  "business",
  "client",
  "date",
  "taxPct",
  "discountPct",
  "gh236Pct",
  "otherChargesAmount",
  "invoiceType",
];

// Cancelled invoice ka stock hisaab mein nahi aata.
export function isStockActive(status) {
  return status !== "cancelled";
}

// Items ki "signature" (item + qty). Agar yeh same hai to stock dobara adjust nahi hota.
export function itemsKey(items) {
  return JSON.stringify((items || []).map((i) => [String(i.itemId || ""), Number(i.qty) || 0]));
}

// Payment ke hisaab se status:
//  - draft / cancelled: kuch nahi badalta
//  - poori raqam mil gayi (receivedAmount >= total) -> paid
//  - paid tha lekin ab poori raqam nahi -> sent
export function nextPaymentStatus({ status, total, receivedAmount }) {
  if (status === "draft" || status === "cancelled") return status;
  const fullyPaid = Number(total) > 0 && Number(receivedAmount) + 0.005 >= Number(total);
  if (fullyPaid) return "paid";
  if (status === "paid") return "sent";
  return status;
}

// Jin invoices ki due date guzar gayi hai aur poori raqam nahi mili, unhe "overdue" karo.
export async function refreshOverdue(now = new Date()) {
  await Invoice.updateMany({ status: "sent", dueDate: { $lt: now } }, { $set: { status: "overdue" } });
}

// Sirf locked fields ka snapshot (comparison ke liye)
export function pickLocked(obj) {
  const out = {};
  LOCKED_WHEN_SUBMITTED.forEach((k) => (out[k] = obj[k]));
  return out;
}
