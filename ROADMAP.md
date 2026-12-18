# Roadmap

Attributes only. Scope and acceptance live in each GitHub issue; order lives in milestones and issue dependencies (within a milestone: dependencies first, then issue number). Rules: `~/.agents/claude/frameworks/epics.md`. The phase-era roadmap with its `I-NN` IDs is frozen in [`docs/history/ROADMAP-phases.md`](docs/history/ROADMAP-phases.md); each migrated issue has a "Formerly I-NN" comment.

## Epics

| Epic | Issue | Doc |
| --- | --- | --- |
| project-cases | [HUB-44](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/44) | [docs/epics/project-cases.md](docs/epics/project-cases.md) |
| professional-cases | [HUB-45](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/45) | [docs/epics/professional-cases.md](docs/epics/professional-cases.md) |
| site-quality | [HUB-46](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/46) | [docs/epics/site-quality.md](docs/epics/site-quality.md) |
| public-presence | [HUB-47](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/47) | [docs/epics/public-presence.md](docs/epics/public-presence.md) |
| blog | [HUB-48](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/48) | [docs/epics/blog.md](docs/epics/blog.md) |
| projects-gallery | [HUB-49](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/49) | [docs/epics/projects-gallery.md](docs/epics/projects-gallery.md) |
| profile | [HUB-50](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/50) | [docs/epics/profile.md](docs/epics/profile.md) |

## Later

Unscheduled work, no milestone, by type.

### User Requested Features

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [HUB-51](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/51) | Reconnect the Data Studio dashboards on the projects page | projects-gallery | user-requested | - | Lo/Lo | Sm/Sm | Delivered |

### Planned Features

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [HUB-32](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/32) | Detailed professional experience page | professional-cases | planned | - | Hi/- | Lg/- | Withdrawn |
| [HUB-33](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/33) | Professional and client project sheets | professional-cases | planned | - | Hi/- | Md/- | Withdrawn |
| [HUB-34](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/34) | Case studies of A Conta and PedsLetter | project-cases | planned | - | Hi/- | Lg/- | Planned |
| [HUB-35](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/35) | Blog with RSS | blog | planned | - | Lo/- | Md/- | Withdrawn |
| [HUB-52](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/52) | Add the Microsoft Fabric certification once issued | profile | planned | - | Lo/- | Sm/- | Planned |
| [HUB-69](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/69) | Add the AWS Data Engineer Associate certification once issued | profile | planned | - | Lo/- | Sm/- | Planned |
| [HUB-71](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/71) | Link the certifications to their public credentials | profile | user-requested | - | Lo/- | Sm/- | Planned |

## Delivered

### v0.4.0 Found and measured

Value: the site shows up in search and in link previews, Search Console measures how search finds it, and the old portfolio no longer competes with it. Visitor analytics was withdrawn (HUB-36, D-016 rejected), so visits and outbound clicks are not counted. Release notes in [`CHANGELOG.md`](CHANGELOG.md).

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [HUB-36](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/36) | Analytics with GoatCounter | public-presence | visibility | v0.4.0 Found and measured | Med/Lo | Sm/Sm | Withdrawn |
| [HUB-37](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/37) | Search Console | public-presence | visibility | v0.4.0 Found and measured | Lo/Hi | Sm/Sm | Delivered |
| [HUB-38](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/38) | Per-page Open Graph image | public-presence | visibility | v0.4.0 Found and measured | Lo/Lo | Md/Sm | Delivered |
| [HUB-39](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/39) | Archive the old portfolio | public-presence | visibility | v0.4.0 Found and measured | Med/Med | Sm/Sm | Delivered |
| [HUB-61](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/61) | Font-swap layout shift on the cases index | site-quality | optimization | v0.4.0 Found and measured | Lo/Lo | Sm/Sm | Delivered |

### v0.3.0 Portfolio ready to share

Value: a visitor can read the open-data-platform case, the professional cases and the projects in PT and EN, on a site that is indexed and reviewed. Release notes in [`CHANGELOG.md`](CHANGELOG.md). HUB-29 predates the change ledger, so its seen halves stay empty.

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [HUB-29](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/29) | open-data-platform case study | project-cases | planned | v0.3.0 Portfolio ready to share | Hi/- | Lg/- | Delivered |
| [HUB-30](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/30) | Short professional case studies | professional-cases | planned | v0.3.0 Portfolio ready to share | Hi/Hi | Md/Md | Delivered |
| [HUB-31](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/31) | MVP release | site-quality | visibility | v0.3.0 Portfolio ready to share | Hi/Hi | Sm/Sm | Delivered |
| [HUB-54](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/54) | Home storytelling: experience impact, career years, case first, skills by relevance | profile | user-requested | v0.3.0 Portfolio ready to share | Hi/Hi | Md/Md | Delivered |
| [HUB-55](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/55) | CV PDF on the site | profile | user-requested | v0.3.0 Portfolio ready to share | Hi/Hi | Sm/Sm | Delivered |
| [HUB-56](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/56) | Hero language switcher overlap and footer slogan on mobile | site-quality | fix | v0.3.0 Portfolio ready to share | Lo/Lo | Sm/Sm | Delivered |

### Before the migration

The work delivered before the migration (phases 0 to 2, `I-01` to `I-31`) was built through PRs with no GitHub issue. It is in [`docs/history/ROADMAP-phases.md`](docs/history/ROADMAP-phases.md) and in [`CHANGELOG.md`](CHANGELOG.md) (`v0.1.0`, `v0.2.0`).
