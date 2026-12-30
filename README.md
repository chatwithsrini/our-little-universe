# Wishly birthday cards

The home page and `/#happy-birthday` open the birthday card. The original nine-chapter experience is at `/#story`.

### Make a card in your browser

1. Choose **Personalize** (the pencil on smaller screens). Enter a name, choose **Replace all** to select up to eight photos, and edit the message revealed after the candles go out.
2. Choose **Save changes** to preview your card. Your draft stays in this browser. **Reset card** restores the published greeting. Use **Undo** to reverse the last photo edit or to recover the saved draft within 10 seconds of a reset.
3. Use the download arrow to save an interactive HTML file. Send the file and open it in a browser with JavaScript enabled. It includes the photos, greeting, surprise and available birthday music. It works offline and omits the editor, story and wish wall.

### Change the card everyone sees

Put your pictures in `public/images/birthday/`. Edit `name`, `photos` and optionally `message` in [src/config/birthday.ts](src/config/birthday.ts), then rebuild and redeploy. The first photo is the cover. In the browser editor you can tap a thumbnail to move it to the front. Each entry needs a `src` such as `'/images/birthday/portrait.jpg'`. The optional `focus` sets how the square crop is positioned. Tapping a photo opens the whole image.

The wall loads when it comes into view. It refreshes every 30 seconds while visible on shared deployments. The published wish wall uses the recipient name to group messages in Vercel Blob. Reusing a name reuses its wall. See [shared birthday wishes](#shared-birthday-wishes-vercel) for setup. On static hosts, in Vite and for browser drafts, wishes stay in that browser.

Sharing the site address always shares the published version. Review all content in `public/`, including story media, before hosting the site.

## You & Me — Our Little Universe

A cinematic, interactive birthday surprise that runs in any phone browser. It plays as nine chapters in a fixed order:

1. Cupid's archery game
2. Secret PIN lock screen
3. Cosmic "two stars" sequence
4. Birthday celebration with an interactive cake
5. "Pieces of Us" photo puzzle and the golden cinema ticket
6. Private cinema with your movie
7. Love letter
8. The Forever Challenge
9. The hidden family finale

Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Canvas, canvas-confetti and Lucide icons. There is no database, no login, no paid API and no analytics. It is a static site that deploys to Vercel or Netlify for free.

> **The story settings live in `src/config/personalization.ts`.** Names, dates, the PIN, every story message, the letter, photos, the movie, music and gameplay settings are all there.

---

## 1. Install

You need **Node.js 20 or newer** (22 LTS recommended) and npm.

```bash
npm install
```

## 2. Run locally

```bash
npm run dev          # start at http://localhost:5173 (add --host to open it on your phone over Wi-Fi)
npm run build        # type-check and build the production site into dist/
npm run preview      # serve the production build locally
npm test             # run the logic tests (lifetime counter, YES-escape rules, puzzle, collisions)
npm run check-assets # list which photos, videos and songs from the config are uploaded
```

The cover lets you choose sound and begin or resume the story. A refresh keeps the current chapter in this tab via `sessionStorage`. Use the circular **restart** button at the top left to start over. The chapter name and progress appear between restart and music settings.

Tip for testing a single chapter: open the browser console and run the snippet below, then reload. Chapter numbers start at 0 (Cupid) and end at 8 (finale).

```js
sessionStorage.setItem('our-little-universe:progress:v2', JSON.stringify({ stageIndex: 4, furthest: 4, foreverAnswer: null, run: 0 }))
```

## 3. Change names and dates

Edit the `person` block at the top of `src/config/personalization.ts`:

```ts
const person = {
  lovedOneFullName: 'Her Beautiful Name', // shown in the ticket and movie credits
  lovedOneNickname: 'Sweetheart',         // used in greetings ("HAPPY BIRTHDAY, SWEETHEART!")
  yourName: 'Your Name',                  // "YOUR NAME PRODUCTIONS", letter signature
  lovedOneDateOfBirth: '1997-11-28T08:30', // drives the live lifetime counters (time is optional)
  anniversaryDate: '2021-02-14',
  birthdayYear: 2026,
  nextBirthdayYear: 2027,
};
```

Dates are read in the viewer's local time zone. Every message on every screen is a plain string in the same file, grouped by chapter, so you can rewrite any of them.

## 4. Change the PIN

```ts
pin: {
  code: '2811',  // any 4 digits
  hint: 'The day and month the world got a little more beautiful (DDMM) 🎂',
  ...
}
```

After 4 wrong attempts a small "It's really me, let me in" link appears, so she can never get stuck. You can turn that off with `gameplay.allowSkip: false`.

> ⚠️ **The PIN is a playful surprise, not security.** It is checked in the browser, and the code is inside the downloaded JavaScript. Anyone with the link can read it or skip it. See section 15 for real privacy.

## 5. Replace the photos

The puzzle photo is `public/images/puzzles/memory-01.jpg`. It is used for the "Where It All Began" puzzle, as the poster on the cinema ticket (`ticket.poster`), and as slide 2 of the backup slideshow.

To play more rounds, add photos such as `memory-02.jpg` and `memory-03.jpg` and add matching entries to `puzzles.items` (up to 3). You can use other names or formats (`.png`, `.webp`) by changing the `image` paths. Until a photo exists, a built-in illustration is shown, so nothing ever looks broken.

Recommendations:
- Use **square photos** of about 1200 × 1200 px for the puzzles; other shapes are centre-cropped.
- Keep each file **under ~500 KB**. Export as JPEG at about 80% quality, or use [Squoosh](https://squoosh.app).
- Run `npm run check-assets` to confirm the files are picked up.

## 6. Change puzzle difficulty

- `puzzles.defaultSize` sets the grid: `2` (easy), `3` (romantic, the current setting) or `4` (challenge).
- `puzzles.allowSizeChoice` is `false`, so the puzzle is always `defaultSize`. Set it to `true` to show the Easy / Romantic / Challenge picker on the intro screen.
- Each puzzle can be switched off with `enabled: false`. Titles and captions are editable. Up to 3 puzzles are played; with only one, the "Memory 1 of 1" label is hidden.
- Pieces can be dragged and dropped, or tapped (tap one piece, then tap where it should go). Peek, Hint, Restart and Skip buttons are always available.

## 7. Upload the AI-generated movie

1. Export your movie as **MP4 (H.264 video + AAC audio)**. Optionally also export a **WebM** version. Portrait (9:16) and landscape (16:9) both work.
2. Save it as `public/videos/our-love-story.mp4`, or change `cinema.video.mp4` to match your file name.
3. Optional extras in the same `cinema.video` block:
   - `webm`: e.g. `'/videos/our-love-story.webm'`. The browser picks the best format.
   - `poster`: a still image shown before playback. `'/images/movie-poster.jpg'` is the opening frame of your movie. To make a new one: `ffmpeg -ss 0.3 -i public/videos/our-love-story.mp4 -frames:v 1 -q:v 3 public/images/movie-poster.jpg`.
   - `subtitles`: a WebVTT file, e.g. `'/videos/our-love-story.vtt'`.

The cinema screen is a portrait (9:16) golden frame sized for a vertical phone video. A landscape movie still plays inside it, letterboxed. The player has play/pause, fullscreen, subtitles and skip controls, and detects when the movie ends. Site music pauses while the movie plays and fades back afterwards.

**No movie yet?** A built-in slideshow plays instead. It uses your puzzle photo and built-in illustrations, the story captions in `cinema.fallbackSlides`, and a "TO BE CONTINUED..." card. To always use the slideshow, set `cinema.video.enabled: false`.

**Size:** keep the file under ~50 MB if you can (1080p at about 4–6 Mbps is plenty). Vercel and Netlify serve static files from their CDN, and very large files load slowly on mobile data.

## 8. Change the cinema ticket

The golden ticket appears after the puzzle and again at the cinema entrance. Everything on it is in the `ticket` block:

```ts
ticket: {
  admit: 'ADMIT ONE',
  badge: 'Private Premiere',
  movieTitle: 'Our Story',
  tagline: 'A love story written in the stars',
  poster: '/images/puzzles/memory-01.jpg', // null = a film-clapper graphic
  date: null,                              // null = her birthday, e.g. "Sun · 29 Nov 2026"
  showtime: 'Tonight · Just for you',
  screen: 'Our Little Universe',
  row: 'Forever',
  seat: 'Right Beside Me',
  genre: 'Romance, Comedy & Forever',
  duration: 'A Lifetime',
  ticketNumber: '0001',
  ...
}
```

"Starring" is filled in from `lovedOneFullName` and `yourName`. The smaller entrance ticket leaves out genre and duration so everything fits on a phone screen.

## 9. Edit the love letter

Edit `letter.body`. It is a normal multi-line string, and blank lines become paragraphs. You can also change:
- `envelopeTo` and `envelopeFrom`
- `signatureLead` and `signature`
- `postscript` lines
- `typewriterCharsPerSecond`, the typing speed. A "Show the whole letter" button lets her skip the typing.

## 10. Replace the music

Put MP3 files (M4A/AAC also work) in `public/audio/music/` with these names, or change the paths in `audio.music`:

| Track | File | Plays during |
| --- | --- | --- |
| `opening` | `opening-music.mp3` | Cupid and PIN |
| `cosmic` | `cosmic-music.mp3` | Two-stars sequence |
| `birthday` | `birthday-music.mp3` | Birthday celebration |
| `cinema` | `cinema-music.mp3` | Cinema entrance (pauses during the movie) |
| `letter` | `love-letter-music.mp3` | Love letter |
| `suspense` | `suspense-music.mp3` | Forever Challenge |
| `romantic` | `romantic-music.mp3` | After she says yes |
| `finale` | `finale-lullaby.mp3` | Family finale (a soft lullaby works best) |

How the audio behaves:
- Playback starts after the reader begins the story. The sound control at the top right adjusts music and movie playback.
- Tracks crossfade between chapters.
- **Missing files are fine.** Each mood then gets a gentle, built-in generated soundtrack; the finale uses a music-box "Twinkle Twinkle Little Star", which is public domain. Set `audio.generatedFallbackMusic: false` for silence instead.
- Sound effects are synthesized in the browser. To use your own, add files to `public/audio/effects/` and map them in `audio.effects`, e.g. `heartbeat: '/audio/effects/heartbeat.mp3'`. Available names: `click`, `bowDraw`, `bowRelease`, `pop`, `fail`, `keypad`, `error`, `unlock`, `heartbeat`, `impact`, `whoosh`, `sparkle`, `celebrate`, `puzzlePlace`, `puzzleComplete`, `scratch`, `envelope`, `seal`, `recordScratch`, `boing`, `firework`.

Only use music you made, licensed, or that is royalty-free. Many streaming-service songs cannot be legally re-hosted.

## 11. Add voice-overs (optional)

Record short voice notes, e.g. on your phone, and save them in `public/audio/voiceovers/`. Then set the paths:

```ts
voiceovers: {
  opening: '/audio/voiceovers/opening.mp3',   // plays as the Cupid story begins
  birthday: '/audio/voiceovers/birthday.mp3', // plays with "Happy Birthday"
  letter: '/audio/voiceovers/letter.mp3',     // plays when the letter opens
  finale: '/audio/voiceovers/finale.mp3',     // plays in the final family scene
}
```

Music is automatically lowered while a voice-over speaks. Leave a value as `null` to skip it.

## 12. Replace the family illustration

By default the finale draws a gender-neutral family silhouette under the moon: two adults holding a tiny baby, with soft stars and baby footprints. To use your own artwork, such as a commissioned illustration or a real photo:

1. Save it in `public/images/family/`. A transparent PNG or a square image looks best; the edges are softly faded into the night sky.
2. Set `finale.illustration` to its path. It is currently `'/images/family/our-little-family.jpg'`; set it to `null` for the built-in silhouette.

Cupid can be replaced the same way with `cupid.image`. The app never generates photos of you, her or the baby.

## 13. Change the baby arrival period

```ts
finale: {
  arrivalStart: '2027-05', // year-month
  arrivalEnd: '2027-06',   // shown as "Coming Soon · May / June 2027"
  babyNickname: 'Little Cutie',
  signature: 'Daddy & Little Cutie ❤️',
  ...
}
```

The finale lines (`thisYearLine`, `nextYearLine`, `line2026`, `line2027`, etc.) are all editable, and `durationSeconds` controls how long the reveal takes. The family secret is never shown before the last chapter, including in the movie, the chapter indicator and page titles.

## 14. Deploy to the cloud (Vercel or Netlify)

Both hosts are free for a site like this and give you an HTTPS link. HTTPS is required for the microphone candle-blowing on phones. Both config files are already included.

### Vercel (recommended)

**Option A, from GitHub (no command line):**
1. Push this folder to a **private** GitHub, GitLab or Bitbucket repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository. Vercel detects Vite automatically: build command `npm run build`, output `dist`.
3. Click **Deploy** and you'll get a link like `https://our-little-universe-xyz.vercel.app`.

**Option B, from your computer:**
```bash
npm i -g vercel
vercel          # first time: log in, accept the defaults
vercel --prod   # publish
```

### Netlify

**Option A, from Git:** go to [app.netlify.com](https://app.netlify.com), choose "Add new site", then "Import an existing project", and pick the repo. `netlify.toml` already sets the build command `npm run build` and the publish folder `dist`.

**Option B, drag and drop:** run `npm run build`, then drag the `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop). Note that the optional password protection in section 15 needs a Git or CLI deploy, because drag-and-drop does not run Edge Functions.

**Option C, CLI:**
```bash
npm i -g netlify-cli
netlify deploy --build          # preview link
netlify deploy --build --prod   # publish
```

After changing photos, the movie or the config, push or redeploy and the site updates in about a minute.

### Shared birthday wishes (Vercel)

The birthday guestbook uses a private Vercel Blob store so submitted wishes can be read by every visitor without exposing the storage token. After importing the project into Vercel:

1. Open the project's **Storage** tab and create a **Blob** store with **Private** access.
2. Connect the store to this Vercel project for Production and Preview. Vercel supplies the function's OIDC connection automatically.
3. Redeploy the site. The guestbook API is in `api/wishes.ts`.

The regular Vite dev server does not run Vercel Functions. Use `vercel dev` with a linked project and the store connected to Development to exercise shared wishes locally.

## 15. Share it privately

Please read this before uploading personal photos or videos.

**What the PIN does and does not do.** The 4-digit PIN is part of the fun. It runs entirely in her browser, the code is visible in the site's JavaScript, and it can be bypassed. **It provides no real security.**

**Public files are public.** Everything in `public/` (photos, the movie, music) is published as a normal web file. Anyone who has, or guesses, the site link can open `/videos/our-love-story.mp4` or `/images/puzzles/memory-01.jpg` directly, even without passing the PIN.

**What's already in place.** The site sends `noindex` headers and ships a `robots.txt` that blocks search engines. It uses no analytics or trackers and loads no third-party scripts; fonts are bundled. It sends no referrer to other sites. Microphone audio is analysed live in the browser to detect a blow, is never recorded or uploaded, and the microphone is released immediately.

**For genuinely private sharing, pick one of these:**

1. **Password-protect the whole site (built in, free).** Every page, photo and video then requires a username and password, entered once in the browser's sign-in box.
   - **Vercel:** Project → Settings → Environment Variables → add `BASIC_AUTH_USER` and `BASIC_AUTH_PASSWORD`, then redeploy. This activates `middleware.ts`.
   - **Netlify:** Site configuration → Environment variables → add the same two variables, then redeploy from Git or the CLI. This activates `netlify/edge-functions/basic-auth.ts`.
   - Give her the password in person, or put it on the card that comes with the link. If the variables are not set, the site is open, which is handy for previewing.
2. **Host-level protection (paid on some plans).** Vercel offers *Password Protection / Vercel Authentication* (Settings → Deployment Protection), and Netlify offers *Password protection* (Site configuration → Access & security).
3. **Cloudflare Pages + Cloudflare Access (free for small teams).** Deploy `dist/` to Cloudflare Pages, then add an Access policy that allows only her email address. She signs in with a one-time code sent to her inbox. This is the strongest option, and the media can't be opened by anyone else.
4. **Keep it local.** Run `npm run build && npm run preview -- --host` and open it on her phone over your home Wi-Fi. Nothing is uploaded anywhere.

Extra common sense: use an unguessable project name (e.g. `ourlittleuniverse-7f3k2`), don't post the link publicly, and delete the deployment, or remove the media and redeploy, after the celebration if you prefer.

---

## Project structure

```
src/
  config/birthday.ts          published birthday card name, message and photos
  pages/birthday/             greeting, editor, download and wish wall
  config/personalization.ts   story settings and media
  stages/                     the nine chapters (CupidArcheryGame, SecretPinScreen, CosmicDestinySequence, …)
  components/                 shared UI, characters, cake, ticket, movie player, particles, fireworks
  audio/                      autoplay-safe audio engine, crossfades, generated music and effects
  state/StageManager.tsx      chapter order, resume, restart, transitions
  lib/                        pure logic (time, puzzle, escape positions, heart geometry) + tests
public/
  images/birthday/  images/puzzles/  images/family/  images/characters/
  videos/  audio/music/  audio/effects/  audio/voiceovers/
middleware.ts                 optional Vercel password protection
netlify/edge-functions/       optional Netlify password protection
```

## Fonts

The card bundles Fraunces, DM Sans, Caveat and Satisfy. The story also loads Cormorant Garamond, Great Vibes and Yeseva One. The Cupid artwork uses Baligle for its lettering. Review its personal-use licence in `public/fonts/Baligle-License.txt` before commercial use.

## Accessibility and comfort

- With `gameplay.allowSkip` enabled, readers can skip games and use **Show all** or **Next line** during story reveals. Reduced motion shows grouped text together and waits at explicit continue prompts.
- Use Space or Enter for Cupid’s magic aim, number keys for the PIN, and select two tiles to swap them in the puzzle. Escape closes dialogs.
- The phone's **Reduce Motion** setting is respected: shorter, calmer animations, fewer particles and no flashes. You can force it with `gameplay.reducedMotion: 'always' | 'never'`. `gameplay.particleDensity` (`'auto'`, `'low'`, `'medium'` or `'high'`) and `gameplay.animationIntensity` (`'low'`, `'medium'` or `'high'`) reduce the particle effects on older phones.
- The microphone is optional. **Blow out the candles** works with a tap.

See [the UX review](UX-REVIEW.md) for the issues addressed and browser checks.

## Known limitations

- **The PIN is not security** (see section 15).
- **Microphone blowing** needs HTTPS (any Vercel or Netlify link) or `localhost`. Some in-app browsers, such as those inside Instagram or WhatsApp, block the microphone; the tap button still works. Open the link in Safari or Chrome for the best experience.
- **iPhone video with sound:** iOS may require one tap on the play button before a video plays with sound. The player shows a big play button if autoplay is refused.
- **The generated fallback music** is intentionally simple and gentle. Real music files sound much better.
- **Password protection** via `middleware.ts` / the Netlify Edge Function is included but was not tested on a live Vercel or Netlify account while building this. Check it once after setting the variables by opening the site in a private window.
- Best experienced in portrait on a phone, with sound on. It also works on tablets and desktops.
