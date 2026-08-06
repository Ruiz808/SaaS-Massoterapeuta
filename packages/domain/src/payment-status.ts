export const paymentStatuses = [
  "CREATED",
  "PENDING",
  "PAID",
  "FAILED",
  "CANCELED",
  "REFUND_PENDING",
  "REFUNDED",
  "CHARGEBACK"
] as const;

export type PaymentStatus = (typeof paymentStatuses)[number];

export const paymentStatusTransitions: Record<PaymentStatus, readonly PaymentStatus[]> = {
  CREATED: ["PENDING", "CANCELED"],
  PENDING: ["PAID", "FAILED", "CANCELED"],
  PAID: ["REFUND_PENDING", "CHARGEBACK"],
  FAILED: ["PENDING", "CANCELED"],
  CANCELED: [],
  REFUND_PENDING: ["REFUNDED"],
  REFUNDED: [],
  CHARGEBACK: []
};

export function canTransitionPayment(from: PaymentStatus, to: PaymentStatus): boolean {
  return paymentStatusTransitions[from].includes(to);
}
