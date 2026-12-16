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

- Auth state for UI comes from `useAuth` (`src/hooks/use-auth.ts`, query key `["auth-user"]`); the only `onAuthStateChange` listener is in `__root.tsx`. Why: one source of truth, no competing subscribers.
- Signed-in-only pages go under `src/routes/_authenticated/`; `/` stays public. Why: the session is browser-only, so the gate runs client-side.
- A user counts as fully registered when `user_metadata.password_set` is true and a `profiles` row exists; `/auth` routes them to the missing step. Why: sign-up is code-first, password second.
- Profile validation lives in `src/lib/profile.ts` (zod) and mirrors the `profiles` table checks. Why: keep form and database rules in step.
- Parent-created child forms use `ChildDetailsForm` and `src/lib/child-profile.ts`; saved details have no editable fields and must also be protected server-side. Why: keep the new family flow separate from legacy child profiles.
- Age group is always derived from `profiles.date_of_birth` with `ageGroupFromDob`, never stored. Why: a stored group goes stale on birthdays.
- Editing an existing profile sends only the columns `authenticated` has column-level UPDATE on (`profileUpdateSchema`); locked fields are enforced by those grants and shown as read-only text, so use `update`, not `upsert`. Why: the database, not the form, guarantees locked fields.
- Debate topics and their age filter live in `src/lib/debates.ts`; state/city options in `src/lib/india-locations.ts`. Why: routes stay presentational and rules are testable.
- Page chrome comes from `PageShell`; simple text pages use `ContentPage`. Why: consistent header/footer.
- Brand colors, gradients and fonts are tokens/utilities in `src/styles.css` (`bg-brand-gradient`, `bg-navy`, `font-display`). Why: no hard-coded colors in components.
- Debate turns: queries and posting live in `src/lib/debate-entries.ts`, recording UI in `DebateRecorder`; the turn-taking rule and recording limit are in `src/lib/debates.ts` and re-enforced by the `debate_entries` insert trigger and checks. Why: the browser rule is only a hint; the database is the guard.
- Debate audio is stored privately under `<user id>/…` and played through signed URLs; speaker name and age group on a turn are set by the database, never sent by the browser. Why: kids hear only their own age group and names cannot be faked.
- Coins are rows in `coin_awards`, inserted only by database triggers (profile created, debate turn, story posted) with a unique (user, reason, topic) key; the balance is their sum. `src/lib/coins.ts` mirrors the rules for display only; `src/lib/coin-awards.ts` reads them; the wording of each award's reason is `coinReasonLabel`. Why: kids cannot grant themselves coins and a bonus cannot be paid twice.
- Recording UI is `AudioRecorder`; `DebateRecorder` wraps it with the side choice. Upload and signed-URL helpers are in `src/lib/recordings.ts`. Why: debates and stories share one recorder.
- Story topics and the comment rule live in `src/lib/stories.ts`; story, like and comment queries in `src/lib/story-entries.ts`. Stories are readable by every signed-in user (no age filter); names on stories and comments are set by the database. `story_likes` rows are readable only by their owner; totals come from `story_entries.like_count`, kept by a trigger. Why: same guard pattern as debates.
- `.github/workflows/supabase-migrations.yml` pushes the schema to an external Supabase project: `scripts/mirror-migrations.mjs` builds `supabase/migrations` at run time from `drizzle/migrations` (versions from the journal's `when`); never commit `supabase/migrations`. Setup Lovable Cloud does outside migrations (storage buckets) goes in `supabase/external-setup/<14-digit version>_<name>.sql`, one new file per change. Why: one source of truth, and applied versions must never change.
- Cloudflare Workers config: the Nitro build writes the full Worker config to `<output>/server/wrangler.json` (`main`, static `assets`, `nodejs_compat`) and `.wrangler/deploy/config.json` points Wrangler at it; the root `wrangler.jsonc` holds only what Nitro cannot know (name, compatibility date, observability) and never `main` or `assets`. Output is `.output/` outside Lovable and `dist/` inside it, so run Wrangler only through `cf:preview` / `cf:check` after a build. Why: one generated source of truth for paths, no duplicated config.
