<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Treat completed database-backed assistant conversations as archived reports; surface them before uploads and keep empty drafts separate, because subscribers must be able to retrieve prior answers and their export/email actions.
- Open completed assistant conversations on a read-only report route; keep uploads and new questions in the live chat workspace so the two tasks never share one screen.
- Offer account upload and account-free municipal questions as separate primary actions; general chat requires a municipality but never requires an attachment.
- Group saved monthly statements into account dashboards by normalized account number plus municipality; use upload date only as an explicitly labelled fallback when a statement date is unavailable.
- Treat a subscriber profile's municipality as a convenience default only; each saved property and conversation keeps its own municipality because one subscriber may own properties across several metros.
- Keep every page-level container within the device width at 402px; only data tables may scroll horizontally inside their own bounded wrapper, because iPhone users must never scroll the page sideways.
