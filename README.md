# Dog Breed Explorer

React Native app for the Tripare take-home: browse [Dog API v2](https://dogapi.dog/api/v2) breeds with offline cache, search, and filters.

## Setup

```bash
npm install
cp .env.example .env
cd ios && pod install && cd ..
npm run ios   # or npm run android
npm test
```

Node 18+, Xcode or Android SDK. iOS uses `scripts/run-ios.sh` if you point `DEVELOPER_DIR` at your Xcode install.

## Stack

SQLite local cache, TanStack Query for reads/sync, Zustand for filter state, FlashList for the breed list, FastImage for thumbs.

## Repo layout

- `src/api` — HTTP + JSON:API parsing  
- `src/db` — schema and repositories  
- `src/services` — catalog sync  
- `src/features` — list and detail screens  
- `docs/` — notes on architecture and perf  

## License

MIT