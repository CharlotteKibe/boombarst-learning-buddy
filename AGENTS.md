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

<!-- AGENT-MEMORY:BEGIN -->
- Session state (buddy look, lesson choices, practice result, help events, timer) lives in memory only in `src/lib/boom-store.tsx`, provided in `__root.tsx`; never persist to storage or a server — the product promises "Zero Data Stored".
- Session cap logic lives in `src/lib/session.ts` and is covered by `src/test/session.test.ts`; change both together.
- The buddy avatar is a layered inline SVG (`BuddyFigure`) whose colors come from CSS tokens in `src/styles.css`, so new outfits/extras are added as SVG layers, not images.
- Red shield pathway steps and scripts live in `src/lib/safety-flow.ts` (covered by `src/test/safety-flow.test.ts`) and render in `SafetyModal.tsx`; red shield presses must never reach `helpEvents` or any other state, so Parent View can't show them.
<!-- AGENT-MEMORY:END -->

- Fraction addition rules live in `src/lib/addition.ts`; a single same-sized whole stays visible during splitting and combining so piece counts retain their meaning.
- Offline activity content is shared from `src/lib/offline.ts` by the child recap and Parent View to keep both guides consistent.
- Learning milestones and addition scores use the existing in-memory provider; Parent View reports only completed learning, never safety pathway state.
- Recap narration is sequenced through `src/lib/recap.ts` using speech completion callbacks; cancel the sequence on navigation or safety help to prevent late speech/reveals, and never narrate offline activity instructions.
