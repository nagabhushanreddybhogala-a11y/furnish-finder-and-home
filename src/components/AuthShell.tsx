import type { ReactNode } from "react";

import { siteImages } from "@/data/products";

/** Two-column layout shared by the sign-in and registration pages. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div className="hidden overflow-hidden rounded-[2rem] lg:block">
        <img
          src={siteImages.promoBedroom}
          alt="A calm bedroom furnished in oak and linen"
          width={1200}
          height={900}
          className="aspect-4/5 size-full object-cover"
        />
      </div>
    </div>
  );
}
