# Assets

Missing files are fine: a placeholder card shows and the music just stays silent.

```
client/public/assets/
  audio/
    bgm.mp3                  the one background song, loops through the whole game
  photos/
    day01.webp ... day10.webp   photo for each house (center-cropped to 3:2, landscape)
  ui/
    bear.svg, deer.svg       loading-screen friends
```

- Names must match exactly: lowercase, two digits (`day01`, not `day1` or `Day01`).
- Photos: `.webp`, about 1800 x 1200 px, under ~400 KB each. Music: `.mp3`, 1-3 min seamless loop.
- Everything is preloaded behind the loading screen, then she taps "Tap to start" (that tap
  is also what lets the browser start the music).

Daily letters are not here: edit `server/src/content/letters.js`, then run
`npm run seed -w server -- --force` from the project root.
