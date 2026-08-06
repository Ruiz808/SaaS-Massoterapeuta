export type Currency = "BRL";

export type Money = {
  amountInCents: number;
  currency: Currency;
};

export function makeMoney(amountInCents: number, currency: Currency = "BRL"): Money {
  if (!Number.isInteger(amountInCents) || amountInCents < 0) {
    throw new Error("Money amount must be a non-negative integer in cents.");
  }

  return {
    amountInCents,
    currency
  };
}
