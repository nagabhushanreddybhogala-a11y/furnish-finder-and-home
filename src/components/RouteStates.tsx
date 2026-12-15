import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-3xl">This page didn't load</h1>
      <p className="mt-3 text-sm text-muted-foreground">Something went wrong. Please try again.</p>
      <Button
        className="mt-6 rounded-full px-6"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-3xl">We couldn't find that</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        The piece you're looking for may have moved or sold out.
      </p>
      <Button asChild className="mt-6 rounded-full px-6">
        <Link to="/shop">Browse the collection</Link>
      </Button>
    </div>
  );
}
