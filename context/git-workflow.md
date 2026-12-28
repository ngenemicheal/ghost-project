# Git Workflow

The per-feature delivery flow for this repository. `main` is protected by the
`protect-main` ruleset, so every change reaches it through a Pull Request.

Reference this file instead of restating the steps: *"follow the git workflow in
`context/git-workflow.md`"*.

## Steps

1. **Branch off `dev`.**
   ```bash
   git checkout dev
   git pull
   git checkout -b feat/<name>
   ```

2. **Commit the work** in small, focused commits.

3. **Merge the branch into `dev`** locally, keeping a merge commit:
   ```bash
   git checkout dev
   git merge --no-ff feat/<name> -m "Merge feat/<name> into dev"
   git push origin dev
   ```

4. **Delete the feature branch.**
   ```bash
   git branch -d feat/<name>
   ```

5. **Open a PR from `dev` to `main`.**
   ```bash
   gh pr create --base main --head dev --title "<title>" --body "<body>"
   ```

6. **After the PR is merged, sync `main` back into `dev`** so the branches stay
   aligned:
   ```bash
   git checkout dev
   git merge --ff-only main
   git push origin dev
   ```

## Why

- `main` is protected (`protect-main`): direct pushes are rejected, PRs are
  required. Required approvals are set to 0 so solo development still works while
  keeping the audit trail.
- PRs preserve PR numbers and the review history.
- GitHub PR merges create commits on `main` that `dev` does not have, so merging
  `main` back into `dev` prevents long-term branch drift even when file contents
  match.
