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

- Arabic RTL site: `<html lang="ar" dir="rtl">`; shared header/footer live in `src/components/site.tsx` and wrap `<Outlet />` in `__root.tsx`. Why: one layout for every page.
- Public reads and anonymous inserts go through the browser Supabase client under RLS; public aggregates come from security-definer SQL functions, never from table reads. Why: visitor names and ratings stay admin-only.
- The team dashboard lives at an unlinked route and no public component may link to it; staff sign in with a username mapped to an internal address by `usernameToEmail`. Why: the owner wants no visible admin entry.
- Admin rights come only from `user_roles` via `has_role`; the first admin is claimed once through `claim_first_admin`. Why: no client-side or hardcoded role checks.

- Visitor LEGO photos use a private Cloud bucket and visit UUID capability for submission; public RPCs omit visit IDs and expose only approved builds, with signed photo URLs. Why: visitors need no accounts and unpublished photos stay private.
