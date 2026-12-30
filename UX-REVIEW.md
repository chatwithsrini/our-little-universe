# UX audit of Wishly and Our Little Universe

**Baseline score 37/60 · Grade C**

This is a heuristic assessment of the card and nine chapters at the start of the optimization pass, using the [Laws of UX review](https://github.com/keysjoao/laws-of-ux-skills). It measures design decisions, without user research or conversion data. The 28 applicable laws earned 37 of 56 possible points. The grade uses the skill’s fixed 60-point scale. Links point to the implemented fixes.

## Critical issues (2)

### Fitts’s Law · 0/2

On mobile, music covered part of **Skip intro**. Skip had a 36px minimum height and restart was 40px. The [chapter header](src/App.tsx#L104) now reserves separate space above the game. [Shared sizing](src/story.css#L23) also replaces the old height override in SkipButton.

```tsx
// Before, SkipButton.tsx line 18
className={`btn-ghost !min-h-9 !px-3 !py-1.5 text-xs ${className}`}
// After
className="btn-ghost"
```

```css
.story :is(button, input[type=range]) {
  min-height: 44px;
  min-width: 44px;
}
```

### Doherty Threshold · 0/2

The story imposed a 2.2-second wait even with cached assets. The [cover](src/components/common/LoadingScreen.tsx#L49) now offers an immediate action. [Chapter loading](src/App.tsx#L68) provides a status while the next screen is fetched. Photo preparation reports each file.

```tsx
// Before, LoadingScreen.tsx line 19
const minimum = new Promise((r) => setTimeout(r, 2200));
// After, the button renders on the first pass
<button type="button" className="btn-glow" onClick={onBegin}>
  {hasProgress ? loading.resumeButton : loading.beginButton}<ArrowRight size={19}/>
</button>
```

## Warnings (10)

Each of these scored 1/2 before the changes.

| Law | Friction | Implemented change |
| --- | --- | --- |
| Von Restorff | Main and secondary actions competed visually | [Give the main action a filled, high-contrast treatment](src/story.css#L30) |
| Similarity | Skip and secondary actions varied across chapters | [Reuse one skip button](src/components/common/SkipButton.tsx#L9) |
| Proximity | The PIN hint was separated from input | [Keep guidance beside the code](src/stages/SecretPinScreen.tsx#L189) |
| Cognitive Load | Puzzle gestures and the current selection were unclear | [Change instructions with selection and preview](src/stages/PhotoPuzzleGame.tsx#L290) |
| Goal-Gradient | Stars gave little sense of remaining chapters | [Show title, count and progress](src/components/common/ProgressStars.tsx#L12) |
| Zeigarnik | Returning readers could not see where they left off on the cover | [Name the saved chapter](src/components/common/LoadingScreen.tsx#L46) |
| Working Memory | Readers had to remember timed lines | [Reveal grouped text and hold continue prompts in reduced motion](src/components/common/SequencedText.tsx#L39) |
| Jakob’s Law | Restart and sound overlays needed predictable keyboard behavior | [Use a native dialog with Escape handling](src/components/common/StoryDialog.tsx#L12) |
| Postel’s Law | A vertical scroll could trigger a photo change | [Compare horizontal and vertical travel](src/pages/birthday/Greeting.tsx#L107) |
| Mental Model | Muting the story could still leave the movie audible | [Use shared sound settings for the video](src/components/RomanticMoviePlayer.tsx#L72) |

## Suggestions (5)

Each scored 1/2 before the changes.

| Law | Implemented improvement |
| --- | --- |
| Aesthetic-Usability | [Separate reading and display fonts](src/index.css#L11) and remove missing font references |
| Flow | [Prefetch the next chapter](src/App.tsx#L81) and [pause wall polling offscreen](src/pages/birthday/Wall.tsx#L58) |
| Peak-End | [Keep the finale and replay in the same reading flow](src/stages/FamilyCinematicFinale.tsx#L199) without forced scrolling |
| Selective Attention | [Keep save actions in view on long forms](src/pages/BirthdayWish.css#L372) |
| Paradox of the Active User | [Undo photo changes](src/pages/birthday/Editor.tsx#L131) and [recover a reset draft](src/pages/BirthdayWish.tsx#L67) |

## Compliant (11)

Each scored 2/2. The single greeting and focused chapter tasks support Prägnanz, Hick’s Law, Choice Overload, Occam’s Razor and the Pareto Principle. The photo controls and editor fields use Common Region and Uniform Connectedness. Short sections and a fixed chapter order support Miller’s Law, Chunking and Serial Position. Automatic photo preparation and single-file export support Tesler’s Law.

## N/A (2)

There is no timed productivity task for Parkinson’s Law or ranking and recommendation flow for the Cognitive Bias check.

## Action plan and verification

1. **Remove blocked interactions.** Separate navigation from gameplay and remove the startup timer. Check the cover, touch targets, dialogs and keyboard controls.
2. **Make progress legible.** Keep instructions, audio settings and continue actions consistent across chapters. Check both motion preferences.
3. **Protect edits.** Provide photo feedback, undo and reset recovery. Check persistence on refresh and open the downloaded card offline.
4. **Reduce background work.** Defer the wish wall, release audio on route changes and avoid idle fireworks. Check initial requests and both routes.

Chromium walkthroughs covered the card at ten viewport sizes from 320 × 568 to 1920 × 1080, including landscape. Story runs traversed all nine chapters with animations and with reduced motion, using the tap alternative to microphone input, puzzle reveal and movie skip. The shared wall was tested with simulated API responses including a failed request and retry. Physical microphone input, live cloud storage and device-specific media policies still need on-device verification.
