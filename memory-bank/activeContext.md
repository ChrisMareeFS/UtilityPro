# Active context

## Current focus
Planning. Brief saved; milestone plan and M1 blocking questions sent to the user. Waiting for go-ahead before M1.

## Recent changes
- 8 Dec 2026: created `docs/BRIEF.md`, `docs/DECISIONS.md`, memory bank. Workspace was empty (no git, no /legacy).

- 8 Dec 2026: user answered M1 questions (install Flutter: done; keep folder in OneDrive under git: done; create new GitHub repo: owner TBC; one Firebase project; bundle ID za.co.fantoflame.utilityauditpro).

- 8 Dec 2026: Mongo = Atlas cluster utilitypro1; URI in git-ignored api/.env (MONGODB_DB=uap_dev). Remote origin = github.com/ChrisMareeFS/UtilityPro; push denied for ChrisAFN (needs collaborator access or `gh auth login` as ChrisMareeFS).

- 8 Dec 2026: pushed to origin/main. Repo-local credential helper in .git/config fetches `gh auth token -u ChrisMareeFS`, so this repo always pushes as ChrisMareeFS while gh's global active account stays ChrisAFN. (gh's own git-credential helper ignores the username and uses the active account.)

## Next steps
- Receive Firebase service account JSON + app registration (see instructions given to user).
- Still waiting for go-ahead on M1.
- Receive MongoDB and Firebase details from the user (they said these are coming).
- On go-ahead: M1 scaffold (monorepo, Flutter shell, Express API, Mongo, Firebase token verify, Sentry, env, health, README).
