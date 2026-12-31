/**
 * SINGLE SOURCE OF TRUTH — edit only this file (and swap photos in public/photos/)
 * to customize this gift website for anyone.
 */
import { applyPersonal } from './personal.js';

export const config = {
  // People & occasion
  from: 'Ashish',
  to: 'Bhoomi',
  year: 2027,
  unlockAt: '2026-12-31T23:55:00+05:30',
  targetDate: '2027-01-01T00:00:00+05:30',
  pageTitle: 'For Bhoomi · Happy New Year 2027',
  storageKey: 'ny2027_bhoomi_wishes_v1',
  storageKeys: {
    wishes: 'ny2027_bhoomi_wishes_v1',
    trophyWish: 'ny2027_bhoomi_trophy_2027_v1',
    bubblesFound: 'ny2027_bhoomi_bubbles_v1',
    rangoliArt: 'ny2027_bhoomi_rangoli_art_v1',
    rangoliPdfCover: 'ny2027_bhoomi_rangoli_pdf_v1',
    oracleCards: 'ny2027_bhoomi_oracle_v1',
    designLook: 'ny2027_bhoomi_design_look_v1',
  },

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

  // On/off switches per section (Phases 1, 2 & 3)
  sections: {
    envelope: true,
    countdown: true,
    celebration: true,
    rampWalk: true,
    trophyShelf: true,
    memoryBubbles: true,
    rangoli: true,
    cassette: true,
    oracle: true,
    memories: true, // Fallback polaroid grid used when WebGL/reduced-motion is active
    wishJar: true,
    wishBook: true,
    finalLetter: true,
    voiceNote: true,
    candleWish: true,
    openWhen: true,
    storyQuiz: true,
    designStudio: true,
  },

  // Loading screen & section menu copy
  loader: {
    title: 'Preparing your 2027 gift…',
    subtitle: 'Tuning the retro tape & lighting the lanterns',
  },
  menu: {
    openLabel: 'Menu',
    closeLabel: 'Close',
    heading: 'Jump to a chapter',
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

  // Navigation labels (desktop dots + mobile/desktop section menu)
  nav: {
    celebration: 'Celebrate',
    rampWalk: 'Ramp Walk',
    trophyShelf: 'Trophies',
    memoryBubbles: 'Bubbles',
    rangoli: 'Rangoli',
    candleWish: 'Candle Wish',
    openWhen: 'Open When…',
    storyQuiz: 'Story Quiz',
    designStudio: 'Design Studio',
    cassette: 'Cassette',
    oracle: 'Oracle',
    wishJar: 'Wish Jar',
    wishBook: 'Wish Book',
    finalLetter: 'Finale',
  },

  // Patience Gate — locks the full site until unlockAt (5 min before midnight)
  patienceGate: {
    enabled: true,
    eyebrow: 'A Midnight Surprise Awaits',
    heading: 'Just a Little Patience ✨',
    message:
      'I made something really special for you — full of lights, memories, music, and wishes for 2027. Come back at 11:55 PM tonight (just 5 minutes before midnight) and this door will open automatically.',
    subNote: 'Stay excited, don’t peek early! Keep this page open or return when the timer hits zero.',
    unlockBadge: 'Unlocks tonight at 11:55 PM IST',
    unlockingText: 'It’s time… unlocking your surprise ✨',
    units: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
  },

  // Screen 1 — 3D Envelope
  envelope: {
    eyebrow: 'A little midnight gift',
    heading: 'Something Special Awaits You',
    sealText: 'For Bhoomi',
    stampText: '2027',
    postmark: 'NEW YEAR · DEC 31',
    letterPreviewTitle: 'My dearest Bhoomi,',
    letterPreviewBody:
      'Before the clock turns to 2027, I made a quiet little corner of the internet just for you — full of lights, memories, music, and wishes.',
    letterSignOff: 'Take your time reading this, then step inside ✨',
    ctaTap: 'Tap the wax seal to unseal',
    ctaOpening: 'Breaking the seal…',
    ctaContinue: 'Step into 2027 →',
    soundHint: 'Turn up your volume for music & fireworks ✨',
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
    shareButtonLabel: 'Share PDF',
    generatingLabel: 'Binding your scrapbook…',
    disabledMessage: 'Fold at least one wish into the jar above to unlock your PDF keepsake ✨',
    inAppBrowserNotice:
      'Looks like you are in an in-app browser. For smooth PDF download, tap the menu and choose "Open in Chrome or Safari".',
    successToast: 'PDF downloaded to your Downloads folder!',
    shareSuccessToast: 'Ready to share your 2027 Wish Book!',
    shareUnsupportedToast: 'Direct share is not available on this browser — PDF downloaded instead!',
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
      coverRangoliCaption: 'Rangoli drawn by Bhoomi',
      trophySectionHeading: 'My 2027 Trophy Engraving',
      trophyBadgeLabel: '2027 Championship Goal',
      oracleSectionHeading: 'My 2027 Oracle Cards',
      oracleDisclaimer: 'Just for fun, written with love',
      designSectionHeading: 'My 2027 Design Studio Look',
      pageLabel: 'Page',
      closingTitle: 'This Year Is Yours, Bhoomi',
      closingQuote:
        'May every page you wrote here find its way onto your runway, your desk, your passport, and your heart.',
      closingSignOff: 'Always cheering loudest for you,',
      closingNote: 'Printed locally with love — keep dreaming out loud.',
    },
  },

  // PHASE 2 — 3D Ramp Walk (replaces Phase 1 polaroid grid when WebGL + motion allowed)
  rampWalk: {
    eyebrow: 'Season 2026 → 2027',
    heading: 'Walk the Runway',
    subtext: 'Scroll gently down the aisle to step through every glowing frame.',
    scrollHint: 'Scroll to walk forward ↓',
    skipLabel: 'Skip runway →',
    finaleKicker: 'Grand Finale',
    finaleTitle: 'Showstopper of 2027',
    finaleSub: 'Every spotlight, every stage, every dream is waiting for your walk.',
    // Reuses memories.photos automatically so you only update photo files in one place!
  },

  // PHASE 2 — Trophy Shelf (edit these trophies and stories anytime)
  trophyShelf: {
    eyebrow: 'Hall of Grace & Wins',
    heading: 'The Trophy Shelf',
    subtext: 'Tap any trophy to watch it spin and read its story. The glowing 2027 trophy is waiting for your next big win.',
    closeModalLabel: 'Close trophy story',
    emptyTrophyTitle: '2027',
    emptyTrophyLabel: 'Your Next Win',
    emptyTrophyPrompt: 'What do you want to win in 2027?',
    engravePlaceholder: 'e.g., National Fashion Walk Winner, Top Rank in Finals…',
    engraveButton: 'Engrave on 2027 Trophy',
    engraveUpdateButton: 'Update Engraving',
    engraveToast: 'Your 2027 trophy has been engraved ✨',
    engraveValidation: 'Write the win you want to engrave first ✨',
    engravedPdfNote: 'Saved locally and added straight to your 2027 Wish Book PDF.',
    trophies: [
      {
        id: 'trophy-fashion',
        year: '2026',
        title: 'College Fashion Show, 1st place',
        subtitle: 'Runway Icon',
        color: '#e6c889',
        story:
          'The moment you stepped into the spotlight and owned the entire hall with confidence and elegance.',
      },
      {
        id: 'trophy-freshers',
        year: '2026',
        title: 'Freshers title',
        subtitle: 'Crowd Favourite',
        color: '#f3b8c8',
        story:
          'Grace, warmth, and an unforgettable smile — winning hearts effortlessly from day one.',
      },
      {
        id: 'trophy-rangoli',
        year: '2026',
        title: 'Festival Rangoli Star',
        subtitle: 'Creative Magic',
        color: '#8ED3D0',
        story:
          'Turning colours and patience into something everyone stopped to admire and photograph.',
      },
      {
        id: 'trophy-studies',
        year: '2026',
        title: 'Dedicated Scholar',
        subtitle: 'Quiet Strength',
        color: '#c4b8f0',
        story:
          'Late-night study sessions, big ambitions, and showing up even on the hardest days.',
      },
    ],
  },

  // PHASE 2 — Memory Bubbles (overridden by src/personal.js)
  memoryBubbles: {
    eyebrow: 'Pop to remember',
    heading: 'Memory Bubbles',
    subtext: 'Pop each floating bubble (or use Enter/Space) to unlock a little note. Find them all to reveal a secret message.',
    progressTemplate: '{found} of {total} found',
    showAllLabel: 'Show all notes',
    hideAllLabel: 'Back to bubbles',
    closeNoteLabel: 'Close note',
    secretUnlockedBadge: 'Secret Note Unlocked',
    secretLockedHint: 'Pop all bubbles to unlock the secret note ✨',
    secretTitle: 'You Found Every Single One',
    secretBody:
      'Every little café laugh, festive evening, and quiet smile made my year brighter. Here is to making 2027 our favourite chapter yet.',
    secretSignOff: 'Always yours, Ashish',
    items: [],
  },

  // PHASE 2 — Interactive Rangoli Canvas
  rangoli: {
    eyebrow: '8-Fold Mirror Canvas',
    heading: 'Draw Your 2027 Rangoli',
    subtext: 'Watch the base mandala draw itself line by line — then tap petals to fill or free-draw in 8-fold symmetry.',
    scrollNote: 'Scroll outside the frame on mobile — drawing locks scroll only inside the canvas.',
    modes: {
      fill: 'Tap to Fill',
      draw: 'Free Draw (8× Mirror)',
    },
    buttons: {
      undo: 'Undo',
      clear: 'Clear',
      saveImage: 'Save as image',
      addToPdf: 'Add to my wish book',
    },
    addedToPdfBadge: 'Added to your 2027 Wish Book cover ✓',
    savedToast: 'Rangoli saved to your device ✨',
    addedToPdfToast: 'Your rangoli will shine on the PDF cover ✨',
    clearedToast: 'Canvas reset with a fresh mandala',
    palette: [
      { name: 'Aqua Splash', hex: '#8ED3D0' },
      { name: 'Blush Pink', hex: '#f3b8c8' },
      { name: 'Champagne Gold', hex: '#e6c889' },
      { name: 'Marigold', hex: '#f4a246' },
      { name: 'Crimson Rose', hex: '#c84b6b' },
      { name: 'Lotus Violet', hex: '#b39ddb' },
      { name: 'Emerald Leaf', hex: '#58b38b' },
      { name: 'Ivory Chalk', hex: '#f8f2e8' },
    ],
  },

  // PHASE 3 — Retro Cassette Player (3 original Tone.js retro loops, zero copyrighted songs)
  cassette: {
    eyebrow: 'Side A · Original Mixtape',
    heading: 'The Retro Cassette Deck',
    subtext: 'Three original warm retro instrumentals composed right in your browser — never overlapping, always calm.',
    deckTitle: 'BHOOMI · 2027 TAPE',
    labels: {
      play: 'Play',
      pause: 'Pause',
      next: 'Next Track',
      mute: 'Mute',
      unmute: 'Unmute',
      volume: 'Volume',
      nowPlaying: 'Now Spinning',
      paused: 'Tape Paused',
    },
    tracks: [
      {
        id: 'midnight-cassette',
        title: 'Midnight Cassette',
        mood: 'Warm electric piano · vinyl crackle',
        bpm: 78,
        accent: '#e6c889',
        // Optional MP3 path in public/audio/ to replace Tone.js loop for this track
        mp3Url: '',
      },
      {
        id: 'aqua-splash-lounge',
        title: 'Aqua Splash Lounge',
        mood: 'Breezy retro lounge · soft marimba glow',
        bpm: 86,
        accent: '#8ED3D0',
        mp3Url: '',
      },
      {
        id: 'golden-hour-waltz',
        title: 'Golden Hour Slowdance',
        mood: 'Dreamy music-box waltz · velvet chords',
        bpm: 70,
        accent: '#f3b8c8',
        mp3Url: '',
      },
    ],
  },

  // PHASE 3 — 2027 Oracle Cards (encouraging notes only — no real/health/money predictions)
  oracle: {
    eyebrow: 'Draw 3 Keepsake Cards',
    heading: '2027 Oracle Cards',
    subtext: 'Shuffle the deck and flip up to three cards to tuck into your Wish Book PDF.',
    disclaimer: 'Just for fun, written with love — not real predictions.',
    drawLimit: 3,
    progressTemplate: '{count} of {limit} drawn',
    buttons: {
      shuffle: 'Shuffle Deck',
      reset: 'Draw Again',
    },
    addedToPdfNote: 'Your drawn cards are automatically tucked inside your 2027 Wish Book PDF.',
    cards: [
      {
        id: 'oracle-career',
        category: 'Career',
        title: 'Aqua Splash',
        badge: 'Pantone 2027 Colour',
        icon: '🌊',
        accent: '#8ED3D0',
        message:
          'Inspired by Aqua Splash, Pantone’s 2027 colour: bring calm confidence into every room, trust your creative voice, and let your ideas shine effortlessly.',
      },
      {
        id: 'oracle-competitions',
        category: 'Competitions',
        title: 'Fire Goat Year',
        badge: 'From 6 Feb 2027',
        icon: '🔥',
        accent: '#f4a246',
        message:
          'The Fire Goat year begins on 6 February 2027 — a symbol of creativity and harmony. Pair your bold imagination with steady grace when you step onto any stage.',
      },
      {
        id: 'oracle-fashion',
        category: 'Fashion',
        title: 'New chapter, new crown',
        badge: 'Showstopper Energy',
        icon: '👑',
        accent: '#e6c889',
        message:
          'New chapter, new crown. Sketch fearlessly, drape with joy, and remember that your signature style starts with the confidence you carry inside.',
      },
      {
        id: 'oracle-studies',
        category: 'Studies',
        title: 'Steady Lantern',
        badge: 'Focus & Curiosity',
        icon: '📚',
        accent: '#9adbd8',
        message:
          'One calm page at a time builds brighter mornings. Give your curiosity room to breathe and celebrate every small milestone along the way.',
      },
      {
        id: 'oracle-love',
        category: 'Love',
        title: 'Warm Vinyl Heart',
        badge: 'Joy & Togetherness',
        icon: '💗',
        accent: '#f3b8c8',
        message:
          'Keep space for slow songs, honest laughter, and the people who make ordinary evenings feel like favourite movies worth replaying.',
      },
      {
        id: 'oracle-selfcare',
        category: 'Self-care',
        title: 'Soft Pause',
        badge: 'Rest & Glow',
        icon: '🌿',
        accent: '#c4b8f0',
        message:
          'You never have to rush every bloom. Guard your quiet evenings, hydrate, stretch, smile at yourself in the mirror, and rest without guilt.',
      },
    ],
  },

  // BONUS 5 — Design Studio (original SVG outfits, runway walk, save image & PDF)
  designStudio: {
    eyebrow: 'Atelier 2027',
    heading: 'The Design Studio',
    subtext: 'Mix an original silhouette, colour palette, and crown — then send your look down the spotlight runway and save it to your Wish Book PDF.',
    labels: {
      outfit: 'Silhouette',
      color: 'Fabric Colour',
      accent: 'Trim & Glow',
      accessory: 'Crown & Accessory',
      walk: 'Walk the Runway ✨',
      saveImage: 'Save Look PNG',
      addToPdf: 'Add to Wish Book PDF',
    },
    savedBadge: 'Saved to your 2027 Wish Book PDF ✓',
    savedToast: 'Design look saved as PNG ✨',
    addedToast: 'Your 2027 couture look is added to the Wish Book PDF ✨',
    outfits: [
      { id: 'saree', name: 'Royal Saree Drape' },
      { id: 'gown', name: 'Runway Gown' },
      { id: 'blazer', name: 'Editorial Co-ord' },
      { id: 'cape', name: 'Festive Cape Set' },
    ],
    colors: [
      { name: 'Aqua Splash', hex: '#8ED3D0' },
      { name: 'Blush Pink', hex: '#f3b8c8' },
      { name: 'Champagne Gold', hex: '#e6c889' },
      { name: 'Crimson Rose', hex: '#9c2c44' },
      { name: 'Midnight Silk', hex: '#1c2541' },
      { name: 'Emerald', hex: '#3e8e7e' },
      { name: 'Ivory Pearl', hex: '#f5efe3' },
    ],
    accents: [
      { name: 'Gold', hex: '#e6c889' },
      { name: 'Aqua', hex: '#8ED3D0' },
      { name: 'Rose', hex: '#f3b8c8' },
      { name: 'Silver', hex: '#dde5f2' },
    ],
    accessories: [
      { id: 'tiara', name: 'Silver Tiara' },
      { id: 'halo', name: 'Star Halo Crown' },
      { id: 'pearl', name: 'Pearl Band' },
      { id: 'none', name: 'Minimalist' },
    ],
  },

  // BONUS 4 — Our Story Quiz (4 sweet questions, gentle wrong replies, reward note)
  storyQuiz: {
    eyebrow: 'How Well Do You Remember?',
    heading: 'Our Story Quiz',
    subtext: 'Four tiny questions about how our story began — unlock a little reward note at the end.',
    progressTemplate: 'Question {current} of {total}',
    replayLabel: 'Play Quiz Again',
    rewardBadge: 'Surprise Unlocked',
    rewardTitle: 'You Remember Every Little Thing',
    rewardBody:
      'From a simple "Heyy" on 9 September and a lecture question to Kittu, Sinu, cafés, snow, crowns, and Christmas candles — thank you for turning a few months into my favourite chapter.',
    rewardSignOff: 'Yours always, Sinu',
    questions: [
      {
        id: 'q1',
        prompt: 'What date did our very first chat start?',
        options: ['14 August', '9 September', '1 October', '14 November'],
        correctIndex: 1,
        rightReply: 'Spot on! 9 September — the day everything quietly began ✨',
        wrongReply: 'Almost! It was in early September — try guessing again softly 💗',
      },
      {
        id: 'q2',
        prompt: 'What was our very first conversation about?',
        options: ['A movie recommendation', 'A question about a lecture', 'A favourite café', 'A retro playlist'],
        correctIndex: 1,
        rightReply: 'Yes! One innocent lecture question changed the whole year 📚',
        wrongReply: 'So close — think back to college and notebooks!',
      },
      {
        id: 'q3',
        prompt: 'What sweet nickname do I call you?',
        options: ['Bubu', 'Kittu', 'Mishu', 'Chintu'],
        correctIndex: 1,
        rightReply: 'Always my Kittu! 🤍',
        wrongReply: 'Hehe nope — try the one that starts with K!',
      },
      {
        id: 'q4',
        prompt: 'And what nickname do you call me?',
        options: ['Sinu', 'Aru', 'Ashu', 'Bunny'],
        correctIndex: 0,
        rightReply: '100%! Your Sinu, cheering loudest in the front row 👑',
        wrongReply: 'Oops, try the one that rhymes with hearing my heart smile!',
      },
    ],
  },

  // BONUS 3 — "Open when..." Envelopes (short warm drafts — easy to personalize)
  openWhen: {
    eyebrow: 'Little Letters for Any Day',
    heading: 'Open When…',
    subtext: 'Save this page and open one whenever you need a soft reminder.',
    closeLabel: 'Close letter',
    envelopes: [
      {
        id: 'ow-stressed',
        title: 'Open when you’re stressed',
        tag: 'Breathe & Reset',
        emoji: '🌿',
        color: '#8ED3D0',
        body:
          'Put your phone down for five quiet minutes after reading this. Drink a sip of water, drop your shoulders, and remember: you do not have to solve the entire month tonight. Take just the next small step. I believe in you.',
        signOff: 'Always cheering for you, Sinu',
      },
      {
        id: 'ow-competition',
        title: 'Open on competition day',
        tag: 'Own the Stage',
        emoji: '👑',
        color: '#e6c889',
        body:
          'Chin up, slow breath, walk in like the spotlight was switched on just for you. You have already put in the hard work — today you just get to enjoy every second of it. Win or learn, I am already proud of you.',
        signOff: 'Front row always, Sinu',
      },
      {
        id: 'ow-missing',
        title: 'Open when you miss me',
        tag: 'Close at Heart',
        emoji: '💗',
        color: '#f3b8c8',
        body:
          'Close your eyes and think of our favourite café table, the snow, or that tiny Christmas candle house. Send me a tiny message — even a single emoji — and I will show up for you as soon as I can.',
        signOff: 'Thinking of you, Sinu',
      },
      {
        id: 'ow-smile',
        title: 'Open when you need a smile',
        tag: 'Instant Warmth',
        emoji: '✨',
        color: '#c4b8f0',
        body:
          'Reminder: you turned a random lecture question on 9 September into my favourite story of the year. Also — drink water, water your plant, and smile at the prettiest girl in the mirror right now.',
        signOff: 'Your biggest fan, Sinu',
      },
    ],
  },

  // BONUS 2 — Christmas Candle Wish (blow via mic locally or tap flame; never records/uploads)
  candleWish: {
    eyebrow: 'Make a Warm Wish',
    heading: 'The Little Candle House',
    subtext: 'Blow gently into your microphone (nothing is recorded or uploaded) or tap the flame to make your wish.',
    photo: 'photos/christmas-candle.webp',
    blowButton: 'Enable Mic & Blow',
    listeningLabel: 'Listening… blow softly toward your mic 💨',
    tapButton: 'Tap to Blow Out',
    relightButton: 'Relight Candle',
    micDeniedNote: 'Mic unavailable — just tap the flame to blow it out ✨',
    wishKicker: 'Wish Carried by the Smoke',
    wishTitle: 'May Our Little House Always Stay Warm',
    wishBody:
      'Kittu, my wish for 2027 is simple: may every room you walk into feel this cozy, every dream you whisper find its light, and may we keep building something gentle and warm together.',
    wishSignOff: 'Always, Sinu',
  },

  // BONUS 1 — Read Aloud (built-in browser Text-to-Speech, no MP3 file needed)
  voiceNote: {
    mode: 'tts',
    label: 'Listen to My Letter',
    playingLabel: 'Stop Reading',
    hint: 'Reads your letter aloud while gently lowering the music',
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
    skipTypingLabel: 'Skip typing',
    finaleBadge: 'Grand Finale · Rangoli, Lanterns & Sky Tribute',
    replayButton: 'Replay From the Envelope',
    footerNote: 'Made with love · 2027 Edition',
  },
};

// Apply personal story, memories, trophies, bubbles & letter from src/personal.js
applyPersonal(config);
