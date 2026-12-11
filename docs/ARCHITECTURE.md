# Architecture

Offline-first: sync breeds from the API into SQLite, read from the DB in the UI.

**Flow:** Dog API → `syncCatalogFromNetwork` → SQLite → repository helpers → React Query hooks → list/detail screens.

**Layers**

- `api` — fetch, pagination, parse JSON:API payloads  
- `db` — tables for breeds, groups, images, sync metadata  
- `services` — full catalog sync + single-breed refresh on detail  
- `hooks` — queries, mutations, debounced search, NetInfo resync  
- `store` — filter chips and search text (not persisted)  

**Offline**

1. App opens → DB init → list loads from cache.  
2. Online + empty cache (or pull-to-refresh) → paginated breed sync.  
3. Back online after offline → background sync once.  
4. Sync errors stored in metadata; UI still shows cached data.

**Navigation:** native stack list → detail; detail uses top tabs (overview, traits, gallery).