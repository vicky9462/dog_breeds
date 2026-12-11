# Performance

List targets: smooth scroll on a full catalog, quick first paint when cache is warm.

- FlashList + fixed `estimatedItemSize`  
- Memoized row renderer, thumb-only URLs on the list  
- 300ms debounce on search; filter runs on slim rows  
- Background sync after cached list is shown  

**Bundle size (release)**

```bash
npx react-native bundle --platform ios --dev false --entry-file index.js \
  --bundle-output /tmp/ios.jsbundle --assets-dest /tmp/ios-assets
ls -lh /tmp/ios.jsbundle
```

**Quick checks:** RN perf monitor while scrolling; Xcode Instruments on iOS if you want allocation numbers for the write-up.