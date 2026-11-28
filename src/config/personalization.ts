/**
 * ✨ YOU & ME — OUR LITTLE UNIVERSE ✨
 *
 * Everything personal lives in this one file: names, dates, the secret PIN,
 * every message, the love letter, photos, the movie, music and gameplay.
 * Edit the values below; no component needs to change.
 *
 * Media paths point into /public. A missing photo, video or sound never
 * breaks the experience — a built-in illustration or generated sound is used.
 */
import type { PersonalizationConfig, PersonDetails } from '../types/config';

const person: PersonDetails = {
  lovedOneFullName: 'Sowmiya',
  lovedOneNickname: 'Wifey',
  yourName: 'Balaji',
  lovedOneDateOfBirth: '1998-11-29T00:00',
  anniversaryDate: '2026-01-28',
  birthdayYear: 2026,
  nextBirthdayYear: 2027,
};

export const personalization: PersonalizationConfig = {
  person,

  loading: {
    line: 'Preparing a little magic for you...',
    beginButton: 'Touch to begin',
    resumeButton: 'Continue our story',
  },

  // ─────────────────────────────── Chapter 1 ───────────────────────────────
  cupid: {
    openingLines: [
      'Somewhere in this universe...',
      'Among billions of people...',
      'One little Cupid had a very special mission.',
    ],
    title: "LET'S BEGIN!! THE GAME SHOT",
    instructions: ['Help Cupid find his perfect target.', 'Drag, aim and release the arrow.'],
    failureMessages: [
      'Oops! Cupid needs more practice.',
      'Even love needs a little aim!',
      "Come on, Cupid. She's waiting!",
      'Cupid, are you even qualified for this job?',
    ],
    successLines: [
      'Mission Accomplished!',
      'That’s exactly how Cupid attacked me when I first saw you.',
      'Nobody warned me about the side effects...',
      'Now I have to love and annoy you forever! 😂',
    ],
    beginButton: 'Lets Move On!',
    difficulty: 'normal',
    image: null, // e.g. '/images/characters/cupid.png'
  },

  // ─────────────────────────────── Chapter 2 ───────────────────────────────
  pin: {
    code: '2801', // ← 4 digits: her birthday (DDMM), your anniversary, etc.
    hint: 'The day we upgraded from காதல் to கல்யாணம்.',
    introLines: [
      // 'This little universe belongs to only one person.',
      "Prove that you're my favorite human.",
      'Enter our secret code.',
    ],
    failureMessages: [
      'Hmm... Are you really my sweetheart?',
      'Think of a date that means something to us.',
      'Access denied by the Department of Love.',
      'Cupid is suspicious of you!',
      'Nice try, mysterious stranger!',
    ],
    successLines: [
      'Identity confirmed.',
      'Officially the owner of my heart.',
      `Welcome, ${person.lovedOneNickname}.`,
    ],
  },

  // ─────────────────────────────── Chapter 3 ───────────────────────────────
  cosmic: {
    universeLines: [
      '13.8 billion years of the universe.',
      'Billions of stars.',
      'Millions of possibilities.',
      'And somehow...',
      'I found you.',
    ],
    soulsLines: ['Two different lives.', 'Two different journeys.', 'One unexpected destiny.'],
    meetingLines: ['Out of all the people in all the places...'],
    portalPrompt: 'Touch the heart to enter our little universe.',
  },

  // ─────────────────────────────── Chapter 4 ───────────────────────────────
  birthday: {
    heading: `HAPPY BIRTHDAY, ${person.lovedOneNickname.toUpperCase()}!`,
    introLines: [
      "Today isn't just your birthday.",
      "It's the anniversary of the day the world became a little more beautiful.",
    ],
    counterLabels: {
      years: 'Years of being extraordinary',
      months: 'Months of spreading happiness',
      days: 'Days of making the world brighter',
      hours: 'Hours of being absolutely adorable',
      minutes: 'Minutes of being wonderful',
      seconds: 'Seconds of being my favorite human',
    },
    makeWishButton: 'Time for your cake 🎂',
    cakeLines: ['Close your eyes.', 'Make a wish.', 'And let the universe take care of the rest.'],
    candleCount: 5,
    wishLines: [
      'I hope every little dream of yours finds its way into reality.',
      'And I hope I get to celebrate every one of them with you.',
    ],
    nextButton: 'Your Next Surprise Awaits',
  },

  // ─────────────────────────────── Chapter 5 ───────────────────────────────
  puzzles: {
    title: 'PIECES OF US',
    introLines: [
      'Some beautiful memories are worth putting together.',
      'Every little piece tells a part of our story.',
    ],
    defaultSize: 3,
    allowSizeChoice: false,
    // Add more photos here (up to 3) to play more rounds.
    items: [
      {
        id: 'began',
        enabled: true,
        title: 'Where It All Began',
        image: '/images/puzzles/memory-01.jpg',
        fallback: '/images/puzzles/placeholder-01.svg',
        caption: 'The day my world became brighter.',
      },
    ],
    finaleLines: ['Just like these little pieces...', 'Every moment with you completes a part of my story.'],
  },

  ticket: {
    admit: 'ADMIT ONE',
    badge: 'Private Premiere',
    movieTitle: 'Our Story',
    tagline: 'A love story written in the stars',
    poster: '/images/puzzles/memory-01.jpg',
    date: null, // null = her birthday; or write your own, e.g. 'Sun · 29 Nov 2026'
    showtime: 'Tonight · Just for you',
    screen: 'Our Little Universe',
    row: 'Forever',
    seat: 'Right Beside Me',
    genre: 'Romance, Comedy & Forever',
    duration: 'A Lifetime',
    ticketNumber: '0001',
    readyLine: 'Your private movie premiere is ready.',
    button: 'Enter Our Cinema',
  },

  // ─────────────────────────────── Chapter 6 ───────────────────────────────
  cinema: {
    entranceLines: ["Tonight's exclusive premiere.", 'A film inspired by real feelings.', 'Made for an audience of one.'],
    takeSeatButton: 'Take your seat',
    productionName: `${person.yourName.toUpperCase()} PRODUCTIONS`,
    presents: 'Presents',
    title: 'YOU & ME',
    tagline: 'A story written in the stars.',
    video: {
      enabled: true,
      mp4: '/videos/our-love-story.mp4',
      webm: null, // e.g. '/videos/our-love-story.webm'
      poster: '/images/movie-poster.jpg',
      subtitles: null, // e.g. '/videos/our-love-story.vtt'
      subtitlesLabel: 'English',
    },
    // Used when no movie file is uploaded. Replace `image` with your photos.
    fallbackSlides: [
      { image: null, scene: 'city', lines: ['Life was beautiful.', 'But something was missing.'] },
      { image: '/images/puzzles/memory-01.jpg', scene: 'meet', lines: ['And then, unexpectedly,', 'you happened.'] },
      { image: null, scene: 'love', lines: ['Ordinary moments became', 'extraordinary memories.'] },
      { image: null, scene: 'adventure', lines: ['With you, even the smallest moments', 'feel like magic.'] },
      {
        image: null,
        scene: 'sunrise',
        lines: ['I thought I already knew what happiness meant.', 'But life has something even more beautiful waiting for us.'],
      },
      {
        image: null,
        scene: 'fireworks',
        lines: ['Happy Birthday to the most beautiful', 'chapter of my life.'],
      },
    ],
    toBeContinued: 'TO BE CONTINUED...',
    toBeContinuedLine: 'Because the best part of our story is still waiting to happen.',
    afterLines: ['If our life were a movie...', 'You would always be my favorite scene.'],
    button: 'Continue Our Story',
  },

  // ─────────────────────────────── Chapter 7 ───────────────────────────────
  letter: {
    introLines: ['Some things are difficult to say out loud.', 'So I wrote them down for you.'],
    envelopeTo: 'To: My Favorite Person',
    envelopeFrom: 'From: Someone Who Loves You More Than You Know',
    body: `My Love,

Out of all the unexpected things that have happened in my life, you are my favorite.

Somewhere between our endless conversations, silly arguments, laughter, and beautiful memories, you became someone I never wanted to lose.

I love your smile.

I love the way you get excited about little things.

I love the way you sometimes annoy me and somehow make me miss you even more.

I love the ordinary version of you just as much as the extraordinary version.

Thank you for being my happiness, my comfort, my favorite person, and my home.

On your birthday, I hope life gives you everything your heart deserves.

I hope you laugh a little louder, dream a little bigger, worry a little less, and always remember how special you are.

We've already created so many beautiful memories together.

But somehow, I feel that the most beautiful chapter of our lives is still waiting for us.

A chapter that will change our little world forever.

And there is nobody else I would rather experience it with.

If I had the chance to start my life all over again, I would still hope to find you.

Happy Birthday, my love.

Thank you for being you.

Thank you for becoming the most beautiful part of my story.`,
    signatureLead: 'With all my love,',
    signature: person.yourName,
    postscript: [
      'P.S. Before you leave, I have one VERY important question for you.',
      'Actually... a VERY important question.',
    ],
    typewriterCharsPerSecond: 48,
    button: 'Ready for Your Final Challenge?',
  },

  // ─────────────────────────────── Chapter 8 ───────────────────────────────
  forever: {
    introLines: [
      "After everything you've experienced today...",
      "After completing Cupid's mission...",
      'After unlocking our little universe...',
      'After putting our memories together...',
      'After watching our love story...',
      'There is only one question left.',
    ],
    question: 'Will you spend this lifetime, the next lifetime, and every lifetime after that with me?',
    subtitle: 'Think carefully. This is a very serious international relationship examination.',
    yesLabel: 'YES ❤️',
    noLabel: 'NO 🙄',
    yesEscapeMessages: [
      'Ohhh! Someone is eager. 😏',
      'Wait, wait... Are you really sure?',
      'Even when I steal your food?',
      "Even when I'm unbelievably annoying?",
      'Okay, okay! Cupid approves!',
    ],
    finalLines: ['Okay, my love.', 'One last time...', 'Will you choose me in this lifetime and every lifetime after?'],
    finalYesLabel: 'YES, IN EVERY LIFETIME ❤️',
    continueWithoutLabel: 'Continue without answering',
    noReactions: [
      'Excuse me?!',
      "Don't even try to hit that button! 😂",
      '404: Romantic answer not found.',
      'Hello, Relationship Customer Support? We have a situation.',
      'Cupid needs a moment to process this.',
      'Wait... let me restart the universe.',
    ],
    tryAgainLabel: 'Let me answer again 😅',
    skipToCelebrationLabel: 'Continue to the celebration',
    celebrationLines: ['You caught it!', 'And somehow, you caught my heart too.'],
    transitionLines: ['But wait...', 'There is one more beautiful reason to celebrate.'],
  },

  // ─────────────────────────────── Chapter 9 ───────────────────────────────
  finale: {
    durationSeconds: 10,
    thisYearLine: "This year, it's just you and me...",
    nextYearLine: "But next year, we'll be three. ❤️",
    heading: 'HAPPY BIRTHDAY, MY LOVE!',
    line2026: '2026 — You & Me. ❤️',
    line2027: '2027 — You, Me & Our Little Cutie. ❤️',
    nextBirthdayLine: "Next year, we'll celebrate your birthday with our little cutie.",
    comingSoonPrefix: 'Coming Soon',
    adventureLine: 'Our greatest adventure is about to begin.',
    signatureLead: 'With love,',
    signature: 'Daddy & Little Cutie ❤️',
    promiseAcceptedLine: 'And yes — in every lifetime.',
    babyNickname: 'Little Cutie',
    arrivalStart: '2027-05',
    arrivalEnd: '2027-06',
    illustration: '/images/family/our-little-family.jpg', // null = built-in silhouette
  },

  // ─────────────────────────────── Audio ───────────────────────────────────
  audio: {
    generatedFallbackMusic: true,
    defaultVolume: 0.7,
    music: {
      opening: '/audio/music/opening-music.mp3',
      cosmic: '/audio/music/cosmic-music.mp3',
      birthday: '/audio/music/birthday-music.mp3',
      cinema: '/audio/music/cinema-music.mp3',
      letter: '/audio/music/love-letter-music.mp3',
      suspense: '/audio/music/suspense-music.mp3',
      romantic: '/audio/music/romantic-music.mp3',
      finale: '/audio/music/finale-lullaby.mp3',
    },
    // Leave null to use the built-in synthesized effects, or point to a file
    // in /public/audio/effects, e.g. heartbeat: '/audio/effects/heartbeat.mp3'.
    effects: {},
    voiceovers: {
      opening: null, // e.g. '/audio/voiceovers/opening.mp3'
      birthday: null,
      letter: null,
      finale: null,
    },
  },

  // ─────────────────────────────── Gameplay ────────────────────────────────
  gameplay: {
    yesEscapeCount: 5,
    particleDensity: 'auto',
    animationIntensity: 'high',
    reducedMotion: 'auto',
    allowSkip: true,
    enableMicrophone: true,
    showProgressStars: true,
    transitionPhrases: {
      cupid: 'Every story has a beginning.',
      cosmic: 'Some moments change everything.',
      puzzle: 'Memories make us who we are.',
      letter: 'Some words belong only to you.',
      forever: 'The best chapters are still unwritten.',
    },
  },
};

export default personalization;
