import { describe, expect, it } from "vitest";
import { canTransitionOrder } from "./order-status";

describe("order state machine", () => {
  it("allows the expected checkout path", () => {
    expect(canTransitionOrder("DRAFT", "ANAMNESIS_PENDING")).toBe(true);
    expect(canTransitionOrder("ANAMNESIS_PENDING", "CHECKOUT_PENDING")).toBe(true);
    expect(canTransitionOrder("CHECKOUT_PENDING", "PAYMENT_PENDING")).toBe(true);
    expect(canTransitionOrder("PAYMENT_PENDING", "PAID")).toBe(true);
  });

  it("does not allow service execution before payment is confirmed", () => {
    expect(canTransitionOrder("PAYMENT_PENDING", "IN_SERVICE")).toBe(false);
    expect(canTransitionOrder("CHECKOUT_PENDING", "WAITING_THERAPIST")).toBe(false);
  });

  it("keeps final states terminal", () => {
    expect(canTransitionOrder("COMPLETED", "REFUND_PENDING")).toBe(false);
    expect(canTransitionOrder("CANCELED", "PAYMENT_PENDING")).toBe(false);
    expect(canTransitionOrder("REFUNDED", "PAID")).toBe(false);
  });
});
