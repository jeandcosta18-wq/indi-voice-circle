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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- All app data lives in browser localStorage via src/lib/store.ts (useSyncExternalStore); hackathon brief forbids backends and paid APIs.
- Every UI string goes through src/lib/i18n.ts (en/hi/kok); new languages = new dictionary entry.
- Voice uses only the browser Web Speech APIs (src/lib/speech.ts); Konkani recognition falls back to hi-IN and must tell the user.
- Signed-in pages live under the pathless src/routes/_authenticated layout, which guards client-side after hydration.
- Emergency/family notifications are simulated; never claim a message was delivered.

- Doctor appointments share the activity planner and doctor-type activity records so both screens stay in sync.
- Spending stores integer paise per user with optional fields for older local profiles; this avoids rounding errors and preserves existing data.
