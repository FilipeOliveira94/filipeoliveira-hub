# Epics migration: FilipeOliveira94/filipeoliveira-hub

<!-- The audit thread's proposal and, once Filipe approves it, the mapping file that `change-ledger migrate --plan` applies.
     Keep every section, in this order, with these headings and columns, so the five proposals read side by side.
     Rules: ~/.agents/claude/frameworks/epics-migration.md. migrate reads only the header list and the tables of sections 3–6. -->

- **Repo:** FilipeOliveira94/filipeoliveira-hub
- **Prefix:** HUB
- **Hi areas:** deploy, personal-data, agent-ci, content-claims, client-confidentiality

## 1. Summary

| Measure | Count |
| --- | --- |
| Issues, open | 11 |
| Issues, closed | 0 |
| Epics proposed (new / from existing issues) | 7 / 0 |
| Milestones open / closed | 2 / 0 |
| keep | 7 |
| later | 6 |
| merge | 0 |
| not-planned | 0 |
| completed (commit found) | 0 |
| flag | 0 |
| Labels renamed / deleted / kept | 2 / 12 / 0 |

A static Astro portfolio site, PT/EN. The repo got GitHub issues only on 2026-11-30, for the 11 roadmap rows not yet started (#29 to #39). The 18 delivered rows (I-01 to I-17, I-23, I-29 to I-31) were built through merged PRs #6 to #27 and #41 that close no issue, so there is nothing closed to relabel. By decision 1 of round 2 there are no historical milestones: past work stays in `docs/history/ROADMAP-phases.md` and in `CHANGELOG.md` entries `v0.1.0` (phase 0) and `v0.2.0` (phase 1). The open milestones continue that numbering: `v0.3.0` for the MVP release and `v0.4.0` for post-release reach. Seven epics: five for the open work, plus `projects-gallery` and `profile` for the two later issues Filipe asked for (question 5). Four content issues move to later.

## 2. Project block

The lines this migration adds to the `AGENTS.md` "Agent workflow" block. The header list above is authoritative; this table repeats it with the reasons.

| Line | Value | Why |
| --- | --- | --- |
| Framework | epics | Filipe's decision of 2026-12-01 |
| ID prefix | HUB | Fixed in `epics.md` |
| Hi areas | deploy, personal-data, agent-ci, content-claims, client-confidentiality | Shared names (round 2, decision 5) plus two areas specific to this project. They split today's single "Hi risk here" line in `AGENTS.md` §3. `deploy`: `deploy.yml` and its schedule, the assets deploy key and the release token (D-021), DNS and Pages settings, and removing `noindex`. The keys stay under `deploy` because they exist only for the build. `personal-data`: anything that could publish a photo, a phone number or a CV file. `agent-ci`: `AGENTS.md`, `.claude/`, the PR checks and the photo guard (`scripts/check-no-photos.mjs`). `content-claims`: content claims or numbers without a source (§6). `client-confidentiality`: employer or client detail in cases, sheets or issue text, which matters because the repo is public. No `legal`: the site has no legal text (no privacy policy or terms; GoatCounter in #36 sets no cookie). `secrets` is not split out of `deploy` |
| Release notes | CHANGELOG.md, English | The default. The site has visitors but no in-site changelog |
| Extra labels | - | No label outside the scheme is kept |

## 3. Labels

| Action | Label | New name | Issues |
| --- | --- | --- | --- |
| rename | bug | type:fix | 0 |
| rename | documentation | type:maintenance | 0 |
| delete | accessibility | | 0 |
| delete | duplicate | | 0 |
| delete | enhancement | | 0 |
| delete | good first issue | | 0 |
| delete | help wanted | | 0 |
| delete | invalid | | 0 |
| delete | question | | 0 |
| delete | wontfix | | 0 |
| delete | phase-2 | | 3 |
| delete | phase-3 | | 4 |
| delete | phase-4 | | 2 |
| delete | phase-5 | | 2 |

`phase-2` to `phase-5` use a hyphen, not the `phase:` form that `migrate` deletes unlisted, so they are listed. `risk:*` and `size:*` already exist as scheme labels.

## 4. Milestones

The repo has no milestones.

| Action | Title | New title | State | Due | Value delivered |
| --- | --- | --- | --- | --- | --- |
| create | v0.3.0 Portfolio ready to share | | open | | A visitor can read the open-data-platform case, the professional cases and the projects in PT and EN, on a site that is indexed and reviewed |
| create | v0.4.0 Found and measured | | open | | The site shows up in search and in link previews, visits and outbound clicks are measured, and the old portfolio no longer competes with it |

## 5. Epics

| Slug | Issue | Title | Definition |
| --- | --- | --- | --- |
| project-cases | new | Project case studies | Case studies of Filipe's own projects, where every claim cites a file in a public repository |
| professional-cases | new | Professional case studies | Cases and sheets of employer and client work, written only from Filipe's answers and without confidential detail |
| site-quality | new | Site quality gates | The checks that a page must pass on accessibility, performance, links and PT/EN pairs before it is public |
| public-presence | new | Public presence | How people outside the site find it, preview it and reach it, and how those visits are counted |
| blog | new | Blog | A blog with posts, tags and an RSS feed |
| projects-gallery | new | Projects gallery | The projects page, whose cards show each project with a sourced description, an image and working links |
| profile | new | Profile | Filipe's CV-derived profile on the home page: experience, skills, education, certifications and languages |

## 6. Issues

Sorted by Action (keep, later, merge, not-planned, completed, flag), then Epic, then issue number.

| Issue | Action | Title | Epic | Type | Risk | Size | Hi | Milestone | Blocked by | Commit | Into | Body | Comment | Labels |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| #30 | keep | | professional-cases | planned | Hi | Md | content-claims, client-confidentiality | v0.3.0 Portfolio ready to share | | | | docs/history/issue-bodies/30.md | | needs:filipe |
| #29 | keep | | project-cases | planned | Hi | Lg | content-claims | v0.3.0 Portfolio ready to share | | | | roadmap | | |
| #36 | keep | | public-presence | visibility | Med | Sm | | v0.4.0 Found and measured | #31 | | | roadmap | | |
| #37 | keep | | public-presence | visibility | Lo | Sm | | v0.4.0 Found and measured | #31 | | | roadmap | | |
| #38 | keep | | public-presence | visibility | Lo | Md | | v0.4.0 Found and measured | | | | docs/history/issue-bodies/38.md | | |
| #39 | keep | | public-presence | visibility | Med | Sm | | v0.4.0 Found and measured | #31 | | | roadmap | | |
| #31 | keep | | site-quality | visibility | Hi | Sm | deploy, content-claims | v0.3.0 Portfolio ready to share | #30 | | | roadmap | | |
| #35 | later | | blog | planned | Lo | Md | | - | #31 | | | roadmap | | |
| #32 | later | | professional-cases | planned | Hi | Lg | content-claims, client-confidentiality | - | #30, #31 | | | roadmap | | |
| #33 | later | | professional-cases | planned | Hi | Md | client-confidentiality | - | #32 | | | roadmap | | |
| #34 | later | | project-cases | planned | Hi | Lg | content-claims | - | | | | docs/history/issue-bodies/34.md | | needs:filipe |
| #51 | later | | projects-gallery | user-requested | Lo | Sm | | - | | | | keep | | needs:filipe |
| #52 | later | | profile | planned | Lo | Sm | | - | | | | keep | | |

Per-row reasons:

- **#31 (I-18), type `visibility`:** the issue's purpose is to make the site public: it removes `noindex`, which comes before infrastructure and planned in the type order. It is blocked by #30, the milestone's open content issue. #29 closed with PR #42, and its old dependencies (I-04, I-11, I-15, I-16, I-17, I-23, I-31) are all merged.
- **#37 (I-25), blocked by #31:** the old roadmap gave I-17 and I-23 as its dependencies. But submitting a sitemap is pointless while `BaseHead.astro` serves `noindex`, which stays until I-18.
- **#36, #39, blocked by #31:** the old roadmap already said "depends on I-18".
- **#35 (I-22), later:** its acceptance says to publish only once there are two or three posts, and none exist.
- **#32, #33, #34, later:** these are the roadmap's "Outside the MVP" items (I-19 to I-21). They are outside the two-milestone horizon.
- **#51, #52:** created right after the apply with `change-ledger issues --new` (question 5); their rows were added afterwards, so the post-apply dry run covers them.
- **#29:** closed as completed by PR #42 (merged 2026-12-02). `keep` gives it its labels, its milestone and its epic; its body stays as it is.
- **Bodies (round 2, decision 8):** the old roadmap has no Scope column, so each Scope is the issue's title and each Acceptance is the roadmap row's. The current bodies hold two stale lines that must not survive into `## Notes`: `_\`ROADMAP.md\` is the source of truth; this issue tracks the work and holds Filipe's answers._` and the `**Depends on:**` line, which the Blocked by column replaces. The round-2 `migrate` drops both lines: `--show-body` on #36 prints only Scope, Acceptance and the "Scope moved" note.
- **Body files #30, #34, #38 (W7):** their old `Depends on` lines named only met dependencies (I-12 in PR #22, I-13 in PR #25, I-17 in PR #23) or Filipe's answers. Each body file keeps them in a `## Dependencies` section that says which ones are met. #30 and #34 also get `needs:filipe` while his answers or material are pending.

## 7. Questions for Filipe

Answered by Filipe on 2026-12-02 (round 2). No `flag` rows remain.

1. **Historical milestones:** (a), none. Past work stays in `docs/history/ROADMAP-phases.md`. `CHANGELOG.md` (English) gets history entries `v0.1.0 Site live on its own domain` (phase 0) and `v0.2.0 Branded bilingual home page` (phase 1); the open milestones continue at `v0.3.0`.
2. **Epics for past areas:** (a), each is created when work appears in it. `projects-gallery` and `profile` appear now because of question 5.
3. **PR #41:** merged 2026-12-02 (`50ce728`). It added all ten consulting images, not five, and it kept the dashboards' old Data Studio links. It is pre-migration work, left unlinked, and `docs/history/ROADMAP-phases.md` was copied after the merge.
4. **PR #26:** (a). Filipe closes it unmerged, and the docs PR records its evidence (validator.schema.org: 0 errors and 0 warnings on `/` and `/en/`) in the frozen `docs/history/status-log.md`.
5. **New later issues**, both opened after the apply with `change-ledger issues --new`:
   - (a) reconnecting the Data Studio source of the Course Sales and IT Management dashboards, whose cards link to dashboards that show a credentials error. This is `projects-gallery`, `user-requested`, Lo/Sm, `needs:filipe`, later. The consulting-images half of the item is done (#41).
   - (b) adding the Microsoft Fabric Data Engineer certification once it is issued: `profile`, `planned`, Lo/Sm, later.
6. **Type of #31:** `visibility` (decision 12: a launch).

## 8. Validation

`change-ledger migrate --plan docs/history/epics-migration.md`, dry run of 2026-12-02, with the round-2 `migrate` (agent-config PR #32):

```text
warning: W7 #30: its old body says Depends on I-12, I-13 and Filipe's answers, which the new body drops; Blocked by is empty (keep it in a Body file if it is not an issue)
warning: W7 #38: its old body says Depends on I-17, which the new body drops; Blocked by is empty (keep it in a Body file if it is not an issue)
warning: W7 #34: its old body says Depends on I-12, I-13 and Filipe's inputs, which the new body drops; Blocked by is empty (keep it in a Body file if it is not an issue)
warning: W1 epic site-quality has 1 issues (1 open)
warning: W1 epic blog has 1 issues (1 open)
warning: W1 epic projects-gallery has 0 issues (0 open)
warning: W1 epic profile has 0 issues (0 open)
FilipeOliveira94/filipeoliveira-hub: 118 changes to make, 7 warnings, 0 errors; run again with --yes to apply
```

Why each warning stays:

- **W7 (#30, #34, #38):** resolved by body files, which keep the dependencies under `## Dependencies` (section 6). The warning still prints because `migrate` checks only that Blocked by is empty and does not read Body files, so this is a tool gap. The met dependencies have no open issue to point at. Filipe's pending answers are `needs:filipe`.
- **W1 site-quality, blog:** one issue each, accepted in round 2 (decision 13).
- **W1 projects-gallery, profile:** these epics start empty. Each gets its first issue right after the apply (`change-ledger issues --new`, question 5): the Data Studio reconnect and the Fabric certification. If those issues are not created right after the apply, these two rows come out of the Epics table.

The apply prints no close commands: there are no `merge` or `not-planned` rows and no closed milestones. PR #26 is still Filipe's to close (question 4).

## 9. Docs

| File | Action | Target |
| --- | --- | --- |
| ROADMAP.md | copy, frozen (before the rewrite) | docs/history/ROADMAP-phases.md |
| ROADMAP.md | rewrite from template | ROADMAP.md |
| PROJECT_STATUS.md | copy, frozen (it carries a phase log), then rewrite from template | docs/history/PROJECT_STATUS-phases.md, PROJECT_STATUS.md |
| docs/status-log.md | move, frozen | docs/history/status-log.md |
| docs/agent-workflow.md | rewrite for epics (plan, implement, close prompts read scope from the issue body, milestone rules) | docs/agent-workflow.md |
| AGENTS.md | add the block lines of section 2; §1, §4, §4.1 and §10 drop phases and the status log for milestones | AGENTS.md |
| README.md | replace "Current phase" and the status-log link with the milestones and `docs/history/` | README.md |
| — | new, from template: definition, decisions and risks from the old "Plan risks". project-cases: D-024 and `docs/case-template.md`. professional-cases: D-028. site-quality: D-014 and D-015. public-presence: D-016, D-017 and D-026. projects-gallery: D-013, D-029 and the I-15 project table and results. profile: D-006, D-007, D-009, D-011, D-012 and D-022 | docs/epics/<slug>.md (seven) |
| — | new: history entries `v0.1.0` (phase 0) and `v0.2.0` (phase 1), named by value, in English | CHANGELOG.md |
| docs/status-log.md | add PR #26's validator evidence before freezing it (question 4) | docs/history/status-log.md |
| DECISIONS.md, docs/decisions/, docs/case-template.md | stay | — |

## 10. Risks and notes

- **Order:**
  1. PR #43, the prerequisite: the shared PR-text check. No repo script reads old IDs, labels, milestones or the roadmap.
  2. Filipe merges #43.
  3. `migrate --yes` on Filipe's yes.
  4. The Q5 issues are created.
  5. The docs PR, which needs the epic issue numbers that `--yes` creates: the roadmap's Epics table and each epic doc's link.

  #41 and #42 merged on 2026-12-02, and this branch was fast-forwarded to `main` with `ROADMAP.md` copied again. #26 stays open until Filipe closes it.
- **Stale facts the docs PR must not carry into the new `PROJECT_STATUS.md`:**
  - the old file still says the current phase is 1, and its Program table says phase 2 is "Not started";
  - next-work item 1 is done: the scheduled `deploy.yml` run of 2026-11-30 succeeded and logged "fetch-activity: 938 commits and 261 PRs";
  - next-work item 4 is done, in PR #26;
  - the "favicon.ico 404" risk is gone: I-05 added the favicons, and Lighthouse went from 96 to 100;
  - "until Filipe sets `ASSETS_RELEASE_TOKEN`" is obsolete, since I-30 shipped with the token; only its expiry risk remains.
- **Stale roadmap rows:** I-07 to I-17, I-30 and I-31 still read "Delivered" although their PRs merged, and phase 1 still reads "In progress". They stay as they are in the frozen copy.
- **Legacy IDs:** I-xx IDs appear in code comments, tests and `DECISIONS.md` (for example `src/components/BaseHead.astro` cites I-18). Those stay; `docs/history/ROADMAP-phases.md` resolves them. The retitle posts `Formerly I-18: …` on each issue.
- **No script reads labels, milestones or roadmap rows:** a search of `scripts/` and `.github/` for `phase-` and `milestone` returned nothing, so the relabel breaks no tooling.
- **W1 warnings stay:**
  - `site-quality` and `blog` hold one issue each; round 2, decision 13 accepted them.
  - `projects-gallery` and `profile` start empty. They get their issues right after the apply (question 5).
  - `site-quality` is where future CI, accessibility and Lighthouse fixes land. It cannot fold into `public-presence`, whose definition is reach, not correctness.
  - `blog` is a separate content type with its own cadence.
- **Comparison note for the other proposals:** this is the only repo with zero closed issues, so its delivered history lives entirely in the frozen docs (question 1).
