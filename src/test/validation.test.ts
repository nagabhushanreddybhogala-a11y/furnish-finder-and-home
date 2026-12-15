import { describe, expect, it } from "vitest";

import { checkoutSchema, loginSchema, registerSchema } from "@/lib/validation";

const validCheckout = {
  fullName: "Ananya Rao",
  email: "ananya@example.com",
  phone: "9876543210",
  addressLine1: "14, Lake View Road",
  addressLine2: "",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560001",
  paymentMethod: "upi",
  notes: "",
};

describe("form validation", () => {
  it("accepts a complete checkout form", () => {
    expect(checkoutSchema.safeParse(validCheckout).success).toBe(true);
  });

  it("rejects a bad mobile number, PIN code or missing state at checkout", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, phone: "12345" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...validCheckout, pincode: "0123" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...validCheckout, state: "" }).success).toBe(false);
  });

  it("requires a valid email and a password to sign in", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "secret123" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });

  it("requires matching, strong enough passwords to register", () => {
    const base = { name: "Ananya Rao", email: "ananya@example.com", phone: "9876543210" };
    expect(
      registerSchema.safeParse({ ...base, password: "warmoak12", confirmPassword: "warmoak12" }).success,
    ).toBe(true);
    expect(
      registerSchema.safeParse({ ...base, password: "warmoak12", confirmPassword: "different1" }).success,
    ).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "short1", confirmPassword: "short1" }).success).toBe(
      false,
    );
  });
});
