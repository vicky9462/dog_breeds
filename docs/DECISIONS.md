# Decisions

**CLI, not Expo** — needed SQLite, FastImage, and NetInfo without fighting prebuild.

**Query + Zustand** — server/cache via TanStack Query; filters stay in Zustand so SQLite stays the source of truth for breeds.

**SQLite** — ~300 breeds with nested traits/images; indexed `group_id`, slim columns for list rows, full JSON blob for detail.

**Sync** — `GET /groups` plus paginated `GET /breeds` until `links.next` is gone. Detail screen triggers `GET /breeds/:id` for a refresh of one row.

**List shape** — persist full API payload once, return a small projection for the list (id, name, group, thumb, filter fields) so scroll stays light.

**Size bands** from max male/female weight (kg): &lt;10 small, &lt;25 medium, &lt;45 large, else giant.

**Images** — thumb on list (FastImage disk cache); medium in gallery tab.