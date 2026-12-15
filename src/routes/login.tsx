import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthShell } from "@/components/AuthShell";
import { TextField } from "@/components/TextField";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { loginSchema, type LoginValues } from "@/lib/validation";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — FurnishFusion" },
      { name: "description", content: "Sign in to your FurnishFusion account to view orders and check out faster." },
      { property: "og:title", content: "Sign in — FurnishFusion" },
      { property: "og:description", content: "Sign in to your FurnishFusion account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      await login(values);
      await navigate({ to: "/account" });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "We could not sign you in. Please try again.");
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to see your orders and check out faster.">
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="space-y-5">
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        {formError ? (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {formError}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={isSubmitting} className="h-13 w-full rounded-full text-base">
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        New to FurnishFusion?{" "}
        <Link to="/register" className="font-medium text-foreground underline underline-offset-4 hover:text-wood">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
