<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **No backend yet.** Frontend only, on mock data; do not add Supabase, Lovable Cloud or Shopify. Why: the owner will connect their own Flask backend and AWS services.
- **Data goes through `src/services/`.** Pages and components never import `src/data/products.ts` rows or touch `localStorage` for accounts/orders directly; they call `services/catalog.ts`, `services/auth.ts`, `services/orders.ts`. Why: swapping in the real API should only change those files.
- **Routes load data with a plain loader + `Route.useLoaderData()`** (no React Query hydration is set up). Why: keeps SSR and client output identical.
- **Pure rules live in `src/lib/`** (`cart.ts` totals and delivery fee, `catalog.ts` filters/sort and `/shop` URL params, `validation.ts` zod schemas) with tests in `src/test/`. Why: business rules stay testable and reusable by forms and pages.
- **Browser-saved state (cart, session) is read in `useEffect` inside `src/context/` providers**, which expose `hydrated`. Why: avoids hydration mismatches.
- **Shared UI in `src/components/`** (`ProductCard`, `Price`, `QuantityStepper`, `OrderSummary`, `TextField`, `RouteStates`); colours and fonts only via tokens in `src/styles.css`.
