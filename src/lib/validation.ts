import { z } from "zod";

const name = z
  .string()
  .trim()
  .min(2, "Please enter your full name")
  .max(80, "Name must be under 80 characters");
const email = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .max(255, "Email is too long");
const phone = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(72, "Password is too long"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name,
    email,
    phone,
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(72, "Password is too long")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const profileSchema = z.object({ name, phone });
export type ProfileValues = z.infer<typeof profileSchema>;

export const paymentMethods = [
  { value: "upi", label: "UPI", hint: "Pay with any UPI app" },
  { value: "card", label: "Credit / debit card", hint: "Visa, Mastercard, RuPay" },
  { value: "cod", label: "Pay on delivery", hint: "Cash or UPI at your door" },
] as const;

export const checkoutSchema = z.object({
  fullName: name,
  email,
  phone,
  addressLine1: z
    .string()
    .trim()
    .min(5, "Enter your house number and street")
    .max(120, "Address must be under 120 characters"),
  addressLine2: z.string().trim().max(120, "Must be under 120 characters"),
  city: z.string().trim().min(2, "Enter your city").max(60, "City name is too long"),
  state: z.string().min(1, "Select your state"),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
  paymentMethod: z.enum(["upi", "card", "cod"], { message: "Choose a payment method" }),
  notes: z.string().trim().max(300, "Notes must be under 300 characters"),
});
export type CheckoutValues = z.infer<typeof checkoutSchema>;
