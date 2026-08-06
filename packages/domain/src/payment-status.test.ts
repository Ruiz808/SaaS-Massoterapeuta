import { describe, expect, it } from "vitest";
import { canTransitionPayment } from "./payment-status";

describe("payment state machine", () => {
  it("allows the normal payment confirmation path", () => {
    expect(canTransitionPayment("CREATED", "PENDING")).toBe(true);
    expect(canTransitionPayment("PENDING", "PAID")).toBe(true);
  });

  it("allows retrying a failed payment before canceling it", () => {
    expect(canTransitionPayment("FAILED", "PENDING")).toBe(true);
    expect(canTransitionPayment("FAILED", "CANCELED")).toBe(true);
  });

  it("does not allow refunding before payment is paid", () => {
    expect(canTransitionPayment("CREATED", "REFUND_PENDING")).toBe(false);
    expect(canTransitionPayment("PENDING", "REFUND_PENDING")).toBe(false);
  });

  it("keeps terminal payment states terminal", () => {
    expect(canTransitionPayment("REFUNDED", "PAID")).toBe(false);
    expect(canTransitionPayment("CHARGEBACK", "REFUND_PENDING")).toBe(false);
    expect(canTransitionPayment("CANCELED", "PENDING")).toBe(false);
  });
});
