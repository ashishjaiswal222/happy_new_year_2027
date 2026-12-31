/**
 * SINGLE SOURCE OF TRUTH — edit only this file (and swap photos in public/photos/)
 * to customize this gift website for anyone.
 */
export const config = {
  // People & occasion
  from: 'Ashish',
  to: 'Bhoomi',
  year: 2027,
  targetDate: '2027-01-01T00:00:00+05:30',
  pageTitle: 'For Bhoomi · Happy New Year 2027',
  storageKey: 'ny2027_bhoomi_wishes_v1',

  // Theme palette (Pinterest scrapbook × luxury fashion show)
  theme: {
    bgMidnight: '#0b1020',
    bgSurface: '#131a30',
    bgCard: '#f8f2e8',
    aquaSplash: '#8ED3D0',
    blushPink: '#f3b8c8',
    champagneGold: '#e6c889',
    inkLight: '#f6f2eb',
    inkMuted: '#c5cbd9',
    inkDark: '#231f2e',
    waxCrimson: '#9c2c44',
  },

  // On/off switches per section (Phase 2 & 3 modules can be added here later)
  sections: {
    envelope: true,
    countdown: true,
    celebration: true,
    memories: true,
    wishJar: true,
    wishBook: true,
    finalLetter: true,
  },

  // Audio settings (zero copyrighted music; Tone.js generates an original retro loop)
  music: {
    enabled: true,
    // Optional: drop an MP3 in public/audio/ and set e.g. 'audio/song.mp3' to override Tone.js loop
    mp3Url: '',
    volumeDb: -10,
    sfxVolumeDb: -6,
    bpm: 78,
    vinylCrackle: true,
    labels: {
      soundOn: 'Sound On',
      soundOff: 'Muted',
      toggleAria: 'Toggle background music and sound effects',
    },
  },

  // Navigation dot labels (desktop/tablet quick jump after envelope opens)
  nav: {
    celebration: 'Celebrate',
    memories: 'Runway',
    wishJar: 'Wish Jar',
    wishBook: 'Wish Book',
    finalLetter: 'Letter',
  },

  // Screen 1 — 3D Envelope
  envelope: {
    eyebrow: 'A little midnight gift',
    sealText: 'For Bhoomi',
    stampText: '2027',
    postmark: 'NEW YEAR EDITION · DEC 31',
    letterPreviewTitle: 'My dearest Bhoomi,',
    letterPreviewBody:
      'Before the clock turns to 2027, I made a quiet little corner of the internet just for you.',
    ctaTap: 'Tap the wax seal to open',
    ctaOpening: 'Unsealing your gift…',
    soundHint: 'Best with sound on ✨',
  },

  // Screen 2 — Countdown
  countdown: {
    eyebrow: 'Counting down with you',
    heading: 'Until Your 2027 Begins',
    subtext: 'Every second carries a new stage, a new spotlight, and everything you deserve.',
    previewBadge: 'Preview mode · 10s countdown',
    units: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
    skipToCelebrationLabel: 'Skip ahead to celebration',
  },

  // Screen 3 — Celebration
  celebration: {
    eyebrow: 'Welcome to 2027',
    headline: 'Happy New Year 2027, Bhoomi',
    subheadline:
      'This year is yours — every runway, every late-night study victory, every rangoli colour, and every dream.',
    hint: 'Tap anywhere for fireworks & pop the floating bubbles',
    launchButton: 'Launch a burst',
    scrollCta: 'Walk down memory lane',
    bubbleMessages: [
      'Shine ✨',
      'Dream Big',
      'Iconic',
      'So Proud',
      'Yours 2027',
      'Grace & Fire',
      'Keep Winning',
      'Retro Magic',
    ],
  },

  // Screen 4 — Memories (ramp-walk polaroids from public/photos/)
  memories: {
    eyebrow: 'The Runway of Us',
    heading: 'Moments That Stole the Show',
    subtext:
      'Tap any polaroid to step into the spotlight. Swap or add WebP photos in public/photos/ anytime.',
    runwayLabel: 'SEASON 2026 → 2027',
    placeholderHint: 'Add photo in public/photos/',
    closeLightboxLabel: 'Close photo',
    photos: [
      {
        id: 'mem-1',
        file: 'photos/memory-01.webp',
        caption: 'First spotlight moment of our year',
        date: 'Chapter I',
        tilt: -3,
        tapeColor: 'aqua',
        placeholderNote: 'Ramp Walk Glow',
        placeholderEmoji: '✨',
      },
      {
        id: 'mem-2',
        file: 'photos/memory-02.webp',
        caption: 'Colours, laughter & your magic hands',
        date: 'Chapter II',
        tilt: 2.5,
        tapeColor: 'blush',
        placeholderNote: 'Festive Rangoli',
        placeholderEmoji: '🪷',
      },
      {
        id: 'mem-3',
        file: 'photos/memory-03.webp',
        caption: 'Coffee, books & chasing big goals',
        date: 'Chapter III',
        tilt: -2,
        tapeColor: 'gold',
        placeholderNote: 'Study Late Nights',
        placeholderEmoji: '📚',
      },
      {
        id: 'mem-4',
        file: 'photos/memory-04.webp',
        caption: 'Winning hearts & college stages effortlessly',
        date: 'Chapter IV',
        tilt: 3,
        tapeColor: 'aqua',
        placeholderNote: 'Showstopper Energy',
        placeholderEmoji: '👑',
      },
      {
        id: 'mem-5',
        file: 'photos/memory-05.webp',
        caption: 'Old songs, slow drives & warm smiles',
        date: 'Chapter V',
        tilt: -2.5,
        tapeColor: 'blush',
        placeholderNote: 'Retro Evening',
        placeholderEmoji: '🎶',
      },
      {
        id: 'mem-6',
        file: 'photos/memory-06.webp',
        caption: 'To a thousand more frames together in 2027',
        date: 'Chapter VI',
        tilt: 2,
        tapeColor: 'gold',
        placeholderNote: 'Forever Favourite',
        placeholderEmoji: '💗',
      },
    ],
  },

  // Screen 5 — Wish Jar
  wishJar: {
    eyebrow: 'Fold a paper star',
    heading: 'The 2027 Wish Jar',
    subtext:
      'Write a dream, pick a category, and watch it fold into a glowing paper star inside your jar.',
    jarTitle: 'Bhoomi’s 2027 Stars',
    emptyJarText: 'Your glass jar is waiting for its very first star.',
    form: {
      categoryLabel: 'Choose a chapter',
      wishLabel: 'Your wish for 2027',
      wishPlaceholder: 'Write anything — big dreams, small joys, Hindi or English…',
      emojiLabel: 'Optional sparkle',
      submitButton: 'Fold & Drop into Jar',
      updateButton: 'Save Changes',
      cancelEditButton: 'Cancel',
      validationEmpty: 'Write a wish first before folding your star ✨',
      maxLength: 500,
    },
    quickEmojis: ['✨', '👑', '📚', '👗', '🏆', '✈️', '💗', '🌿', '🪷', '🎶', '🌟', '🕯️'],
    categories: [
      { id: 'career', label: 'Career', color: '#e6c889', icon: '🌟' },
      { id: 'studies', label: 'Studies', color: '#8ED3D0', icon: '📚' },
      { id: 'fashion', label: 'Fashion and Modelling', color: '#f3b8c8', icon: '👗' },
      { id: 'competitions', label: 'Competitions', color: '#f5cb7f', icon: '🏆' },
      { id: 'travel', label: 'Travel', color: '#7fd1c5', icon: '✈️' },
      { id: 'us', label: 'Us', color: '#f4a9bd', icon: '💗' },
      { id: 'selfcare', label: 'Self-care', color: '#c4b8f0', icon: '🌿' },
    ],
    list: {
      heading: 'Saved Stars',
      editLabel: 'Edit',
      deleteLabel: 'Delete',
      confirmDelete: 'Remove this wish from your jar?',
      emptyMessage: 'No wishes folded yet — add your first star above!',
      savedToast: 'Star folded and dropped into your jar ✨',
      updatedToast: 'Your wish star has been updated',
      deletedToast: 'Wish removed from the jar',
    },
  },

  // Screen 6 — Wish Book PDF
  wishBook: {
    eyebrow: 'Keepsake Scrapbook',
    heading: 'Wishes made by Bhoomi · 2027',
    subtext:
      'Turn every star you folded into a printable A4 scrapbook PDF — grouped by chapter, saved forever.',
    buttonLabel: 'Download Wish Book PDF',
    generatingLabel: 'Binding your scrapbook…',
    disabledMessage: 'Fold at least one wish into the jar above to unlock your PDF keepsake ✨',
    inAppBrowserNotice:
      'Looks like you are in an in-app browser. For smooth PDF download, tap the menu and choose "Open in Chrome or Safari".',
    successToast: 'Your 2027 Wish Book is ready!',
    shareTitle: 'Wishes made by Bhoomi · 2027',
    shareText: 'My 2027 wish scrapbook made on New Year’s Eve.',
    errorToast: 'Could not generate PDF. Please try opening in Chrome or Safari.',
    fileName: 'Wishes-made-by-Bhoomi-2027.pdf',
    pdf: {
      coverKicker: 'A Personal Keepsake Scrapbook',
      coverTitle: 'Wishes made by Bhoomi · 2027',
      coverSubtitle: 'Dreams folded under the midnight stars, ready to come true.',
      coverMetaPrefix: 'Collected for',
      coverFromPrefix: 'With love from',
      pageLabel: 'Page',
      closingTitle: 'This Year Is Yours, Bhoomi',
      closingQuote:
        'May every page you wrote here find its way onto your runway, your desk, your passport, and your heart.',
      closingSignOff: 'Always cheering loudest for you,',
      closingNote: 'Printed locally with love — keep dreaming out loud.',
    },
  },

  // Screen 7 — Final Letter
  finalLetter: {
    eyebrow: 'From my heart to yours',
    heading: 'One Last Note Before 2027',
    dateStamp: 'January 1, 2027 · Midnight',
    salutation: 'Dearest Bhoomi,',
    // Placeholder letter text — personalize in config.js anytime
    paragraphs: [
      'Thank you for turning ordinary days into scenes worth replaying. Watching you chase your studies with fierce focus, sketch and dream in fashion, light up a room the second you walk in, and still care so deeply for everyone around you is my favourite privilege.',
      'I know how hard you work behind the scenes — the rehearsals, the late nights, the quiet moments where you push yourself to be better than yesterday. So here is my promise for 2027: I will always be right there in the front row, cheering loudest when you win and holding your hand whenever you just want to rest.',
      'May this year bring you bolder runways, prouder trophies, colourful rangolis, golden retro evenings, and every single wish you tucked into that glass jar tonight.',
    ],
    closing: 'Happy New Year 2027, my love. This year is truly yours.',
    signature: 'Forever yours,\nAshish',
    replayButton: 'Replay From the Envelope',
    footerNote: 'Made with love · 2027 Edition',
  },
};
