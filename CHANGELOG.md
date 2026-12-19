# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Merge template updates from upstream

- **Did:** Created the working branch `routing_AzizShik` from `origin/routing`, then pulled the latest template changes from `upstream/routing` (`--allow-unrelated-histories`): YAML frontmatter fixes in the coaching skills and the coverage `include` fix in `vite.config.ts` (15 files). Resolved add/add conflicts by taking the template versions. Verified: harness check, lint, tests, build — all green.
- **Options considered:** Workflow step, not a task decision point.
- **Decision & justification:** Merge instead of working from the stale snapshot the template copy was created from.
- **Concepts explained:** Template-created repositories have unrelated histories, so syncing needs `--allow-unrelated-histories`.
- **TODO:** Read `docs/TASK.md` and `docs/router.md`; decide router choice and log it before implementing.
