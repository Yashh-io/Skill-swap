// Centralized State Engine & Demo Seed for SkillSwap
// All mutations (bookSession, cancelSession, completeSession, rateSession, createOffer)
// are pure transitions so wallet balances and ledger entries can never drift out of sync.

export const STORAGE_KEY = 'skillswap_state_v1';
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const STARTING_CREDITS = 10;

export const CATEGORIES = ['Programming', 'Design', 'Music', 'Languages', 'Academics'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const MEMBERS = [
  {
    id: 'm1',
    name: 'Aarav Sharma',
    initials: 'AS',
    department: 'Computer Science · Sem 6',
    tagline: 'Full-stack React & DSA mentor',
  },
  {
    id: 'm2',
    name: 'Diya Patel',
    initials: 'DP',
    department: 'Product Design · Sem 5',
    tagline: 'Figma Systems & Motion UI',
  },
  {
    id: 'm3',
    name: 'Rohan Verma',
    initials: 'RV',
    department: 'Audio & Tech · Sem 4',
    tagline: 'Fingerstyle Guitar & Ableton',
  },
  {
    id: 'm4',
    name: 'Meera Nair',
    initials: 'MN',
    department: 'Linguistics & AI · Sem 7',
    tagline: 'Japanese N4 & Academic Writing',
  },
  {
    id: 'm5',
    name: 'Kabir Das',
    initials: 'KD',
    department: 'Applied Math · Sem 6',
    tagline: 'Linear Algebra, ML & Python',
  },
];

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function roundToQuarterHour(ts) {
  const step = 15 * MINUTE;
  return Math.round(ts / step) * step;
}

export function buildDemoState(now = Date.now()) {
  const baseTime = now;

  // Initial +10 Welcome Starting Balance ledger entries for every member
  const ledger = MEMBERS.map((m, idx) => ({
    id: `led-init-${m.id}`,
    memberId: m.id,
    type: 'Initial',
    amount: STARTING_CREDITS,
    sessionId: null,
    description: 'Welcome Starting Balance',
    createdAt: baseTime - 5 * DAY + idx * 1000,
  }));

  // 15 diverse skill offers across all 5 categories, levels, 30/60 min durations, 1-5 credits
  const offers = [
    // Programming (3)
    {
      id: 'off-1',
      mentorId: 'm1',
      title: 'React Hooks & State Architecture',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      description: 'Master custom hooks, reducer patterns, and clean state synchronization without prop-drilling.',
      slots: [
        { id: 'slot-1-1', startTime: baseTime - 25 * MINUTE, bookedBySessionId: 'SWP-1003' }, // Past-start! Ready for Mentor "Mark Completed"
        { id: 'slot-1-2', startTime: roundToQuarterHour(baseTime + 6 * HOUR), bookedBySessionId: null },
        { id: 'slot-1-3', startTime: roundToQuarterHour(baseTime + 1 * DAY + 4 * HOUR), bookedBySessionId: null },
        { id: 'slot-1-4', startTime: roundToQuarterHour(baseTime + 3 * DAY + 2 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-1000', learnerId: 'm5', stars: 5, createdAt: baseTime - 1 * DAY },
      ],
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'off-2',
      mentorId: 'm5',
      title: 'Python Data Pipelines with Pandas',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      description: 'Clean, reshape, and aggregate messy CSV datasets with vectorized Python workflows.',
      slots: [
        { id: 'slot-2-1', startTime: baseTime - 2 * DAY, bookedBySessionId: 'SWP-1001' }, // Completed historical
        { id: 'slot-2-2', startTime: roundToQuarterHour(baseTime + 4 * HOUR), bookedBySessionId: null },
        { id: 'slot-2-3', startTime: roundToQuarterHour(baseTime + 2 * DAY + 3 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-990', learnerId: 'm2', stars: 5, createdAt: baseTime - 3 * DAY },
      ],
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'off-3',
      mentorId: 'm1',
      title: 'Graph Algorithms & DP Sprint',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      description: 'Crack shortest-path, topological sort, and bitmask DP problems for coding interviews.',
      slots: [
        { id: 'slot-3-1', startTime: roundToQuarterHour(baseTime + 1 * DAY + 6 * HOUR), bookedBySessionId: null },
        { id: 'slot-3-2', startTime: roundToQuarterHour(baseTime + 4 * DAY + 5 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-991', learnerId: 'm4', stars: 5, createdAt: baseTime - 2 * DAY },
        { sessionId: 'SWP-992', learnerId: 'm3', stars: 4, createdAt: baseTime - 2 * DAY },
      ],
      createdAt: baseTime - 3 * DAY,
    },

    // Design (3)
    {
      id: 'off-4',
      mentorId: 'm2',
      title: 'Figma Auto-Layout & Design Tokens',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 2,
      description: 'Build responsive component libraries and multi-brand variable token systems in Figma.',
      slots: [
        { id: 'slot-4-1', startTime: baseTime + 50 * MINUTE, bookedBySessionId: 'SWP-1002' }, // < 2 hours away (tests 50% refund!)
        { id: 'slot-4-2', startTime: roundToQuarterHour(baseTime + 1 * DAY + 1 * HOUR), bookedBySessionId: null },
        { id: 'slot-4-3', startTime: roundToQuarterHour(baseTime + 5 * DAY + 2 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-993', learnerId: 'm1', stars: 5, createdAt: baseTime - 3 * DAY },
      ],
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'off-5',
      mentorId: 'm2',
      title: 'Editorial Typography & Brutalist Grids',
      category: 'Design',
      level: 'Advanced',
      duration: 30,
      creditCost: 3,
      description: 'Create bold poster-style web layouts with condensed display type and sharp visual hierarchy.',
      slots: [
        { id: 'slot-5-1', startTime: roundToQuarterHour(baseTime + 8 * HOUR), bookedBySessionId: 'SWP-1005' },
        { id: 'slot-5-2', startTime: roundToQuarterHour(baseTime + 2 * DAY + 6 * HOUR), bookedBySessionId: 'SWP-1006' },
      ], // Intentionally 0 open slots -> "Fully Booked" badge!
      ratings: [
        { sessionId: 'SWP-994', learnerId: 'm4', stars: 5, createdAt: baseTime - 2 * DAY },
        { sessionId: 'SWP-995', learnerId: 'm5', stars: 5, createdAt: baseTime - 1 * DAY },
      ],
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'off-6',
      mentorId: 'm4',
      title: 'Portfolio Case Study Storytelling',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description: 'Turn rough wireframes into crisp, scannable product narratives for internship reviews.',
      slots: [
        { id: 'slot-6-1', startTime: roundToQuarterHour(baseTime + 5 * HOUR), bookedBySessionId: null },
        { id: 'slot-6-2', startTime: roundToQuarterHour(baseTime + 3 * DAY + 4 * HOUR), bookedBySessionId: null },
      ],
      ratings: [],
      createdAt: baseTime - 2 * DAY,
    },

    // Music (3)
    {
      id: 'off-7',
      mentorId: 'm3',
      title: 'Fingerstyle Acoustic Guitar Foundations',
      category: 'Music',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      description: 'Learn thumb-independence, Travis picking patterns, and smooth chord transitions.',
      slots: [
        { id: 'slot-7-1', startTime: roundToQuarterHour(baseTime + 28 * HOUR), bookedBySessionId: 'SWP-1004' }, // >= 2h away (tests 100% refund!)
        { id: 'slot-7-2', startTime: roundToQuarterHour(baseTime + 2 * DAY + 7 * HOUR), bookedBySessionId: null },
        { id: 'slot-7-3', startTime: roundToQuarterHour(baseTime + 6 * DAY + 3 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-996', learnerId: 'm2', stars: 4, createdAt: baseTime - 2 * DAY },
      ],
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'off-8',
      mentorId: 'm3',
      title: 'Lo-Fi Beat Production in Ableton Live',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      description: 'Sample chopping, dusty drum swing, sidechain compression, and warm tape saturation.',
      slots: [
        { id: 'slot-8-1', startTime: roundToQuarterHour(baseTime + 7 * HOUR), bookedBySessionId: null },
        { id: 'slot-8-2', startTime: roundToQuarterHour(baseTime + 4 * DAY + 1 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-997', learnerId: 'm5', stars: 5, createdAt: baseTime - 1 * DAY },
      ],
      createdAt: baseTime - 3 * DAY,
    },
    {
      id: 'off-9',
      mentorId: 'm2',
      title: 'Vocal Harmony & Ear Training Lab',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description: 'Interval recognition, pitch accuracy drills, and building two-part vocal harmonies.',
      slots: [
        { id: 'slot-9-1', startTime: roundToQuarterHour(baseTime + 9 * HOUR), bookedBySessionId: null },
        { id: 'slot-9-2', startTime: roundToQuarterHour(baseTime + 5 * DAY + 5 * HOUR), bookedBySessionId: null },
      ],
      ratings: [],
      createdAt: baseTime - 2 * DAY,
    },

    // Languages (3)
    {
      id: 'off-10',
      mentorId: 'm4',
      title: 'Conversational Japanese (JLPT N5/N4)',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description: 'Everyday survival phrases, polite keigo basics, and natural pitch-accent drills.',
      slots: [
        { id: 'slot-10-1', startTime: baseTime - 40 * MINUTE, bookedBySessionId: 'SWP-1007' }, // Past-start! Ready for Meera's Mentor Desk
        { id: 'slot-10-2', startTime: roundToQuarterHour(baseTime + 12 * HOUR), bookedBySessionId: null },
        { id: 'slot-10-3', startTime: roundToQuarterHour(baseTime + 3 * DAY + 6 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-998', learnerId: 'm1', stars: 5, createdAt: baseTime - 2 * DAY },
      ],
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'off-11',
      mentorId: 'm4',
      title: 'Technical Presentation & Pitch English',
      category: 'Languages',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      description: 'Sharpen pacing, vocal emphasis, and Q&A clarity for hackathon demos and thesis defenses.',
      slots: [
        { id: 'slot-11-1', startTime: roundToQuarterHour(baseTime + 10 * HOUR), bookedBySessionId: null },
        { id: 'slot-11-2', startTime: roundToQuarterHour(baseTime + 4 * DAY + 4 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-999', learnerId: 'm3', stars: 4, createdAt: baseTime - 1 * DAY },
      ],
      createdAt: baseTime - 3 * DAY,
    },
    {
      id: 'off-12',
      mentorId: 'm3',
      title: 'Spanish Travel & Campus Dialogues',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      description: 'Fast-paced roleplay dialogues covering introductions, cafes, and study-abroad essentials.',
      slots: [
        { id: 'slot-12-1', startTime: roundToQuarterHour(baseTime + 1 * DAY + 8 * HOUR), bookedBySessionId: null },
        { id: 'slot-12-2', startTime: roundToQuarterHour(baseTime + 6 * DAY + 2 * HOUR), bookedBySessionId: null },
      ],
      ratings: [],
      createdAt: baseTime - 2 * DAY,
    },

    // Academics (3)
    {
      id: 'off-13',
      mentorId: 'm5',
      title: 'Linear Algebra: Eigenvalues & SVD Intuition',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      description: 'Visual geometric intuition behind projections, PCA, and singular value decomposition.',
      slots: [
        { id: 'slot-13-1', startTime: roundToQuarterHour(baseTime + 15 * HOUR), bookedBySessionId: null },
        { id: 'slot-13-2', startTime: roundToQuarterHour(baseTime + 3 * DAY + 1 * HOUR), bookedBySessionId: null },
        { id: 'slot-13-3', startTime: roundToQuarterHour(baseTime + 5 * DAY + 6 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-989', learnerId: 'm1', stars: 5, createdAt: baseTime - 2 * DAY },
      ],
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'off-14',
      mentorId: 'm5',
      title: 'Probability & Bayes Theorem Crash Course',
      category: 'Academics',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      description: 'Solve conditional probability, distributions, and exam problems with clean mental models.',
      slots: [
        { id: 'slot-14-1', startTime: roundToQuarterHour(baseTime + 18 * HOUR), bookedBySessionId: null },
        { id: 'slot-14-2', startTime: roundToQuarterHour(baseTime + 2 * DAY + 5 * HOUR), bookedBySessionId: null },
      ],
      ratings: [],
      createdAt: baseTime - 2 * DAY,
    },
    {
      id: 'off-15',
      mentorId: 'm1',
      title: 'Operating Systems: Threads & Deadlocks',
      category: 'Academics',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      description: 'Mutexes, semaphores, CPU scheduling, and virtual memory page tables demystified.',
      slots: [
        { id: 'slot-15-1', startTime: roundToQuarterHour(baseTime + 20 * HOUR), bookedBySessionId: null },
        { id: 'slot-15-2', startTime: roundToQuarterHour(baseTime + 6 * DAY + 4 * HOUR), bookedBySessionId: null },
      ],
      ratings: [
        { sessionId: 'SWP-988', learnerId: 'm2', stars: 5, createdAt: baseTime - 1 * DAY },
      ],
      createdAt: baseTime - 3 * DAY,
    },
  ];

  // Pre-loaded sessions with matching ledger entries so every wallet balance & ledger is 100% consistent:
  // - SWP-1000: Kabir (m5) booked & completed Aarav's (m1) off-1 (+3 to Aarav, -3 to Kabir)
  // - SWP-1001: Aarav (m1) booked & completed Kabir's (m5) off-2 (-2 to Aarav, +2 to Kabir) -> unrated so Aarav can test 1-5 star rating immediately!
  // - SWP-1002: Aarav (m1) booked Diya's (m2) off-4 starting in +50 mins -> tests <2h 50% refund rule immediately!
  // - SWP-1003: Diya (m2) booked Aarav's (m1) off-1 starting 25 mins AGO -> Aarav can test Mentor "Mark Completed" immediately!
  // - SWP-1004: Aarav (m1) booked Rohan's (m3) off-7 starting in +28 hours -> tests >=2h 100% refund rule immediately!
  // - SWP-1005: Rohan (m3) booked Diya's (m2) off-5 slot 1 -> fills Fully Booked offer
  // - SWP-1006: Kabir (m5) booked Diya's (m2) off-5 slot 2 -> fills Fully Booked offer
  // - SWP-1007: Rohan (m3) booked Meera's (m4) off-10 starting 40 mins AGO -> Meera can also test Mentor "Mark Completed" immediately!

  const sessions = [
    {
      id: 'SWP-1000',
      offerId: 'off-1',
      slotId: 'slot-hist-1',
      mentorId: 'm1',
      learnerId: 'm5',
      title: 'React Hooks & State Architecture',
      category: 'Programming',
      duration: 60,
      creditCost: 3,
      startTime: baseTime - 3 * DAY,
      status: 'Completed',
      createdAt: baseTime - 4 * DAY,
      completedAt: baseTime - 3 * DAY + HOUR,
      cancelledAt: null,
      refundAmount: null,
      rating: 5,
    },
    {
      id: 'SWP-1001',
      offerId: 'off-2',
      slotId: 'slot-2-1',
      mentorId: 'm5',
      learnerId: 'm1',
      title: 'Python Data Pipelines with Pandas',
      category: 'Programming',
      duration: 60,
      creditCost: 2,
      startTime: baseTime - 2 * DAY,
      status: 'Completed',
      createdAt: baseTime - 3 * DAY,
      completedAt: baseTime - 2 * DAY + HOUR,
      cancelledAt: null,
      refundAmount: null,
      rating: null, // Unrated so Aarav can rate immediately!
    },
    {
      id: 'SWP-1002',
      offerId: 'off-4',
      slotId: 'slot-4-1',
      mentorId: 'm2',
      learnerId: 'm1',
      title: 'Figma Auto-Layout & Design Tokens',
      category: 'Design',
      duration: 60,
      creditCost: 2,
      startTime: baseTime + 50 * MINUTE, // < 2 hours away
      status: 'Booked',
      createdAt: baseTime - 1 * DAY,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'SWP-1003',
      offerId: 'off-1',
      slotId: 'slot-1-1',
      mentorId: 'm1',
      learnerId: 'm2',
      title: 'React Hooks & State Architecture',
      category: 'Programming',
      duration: 60,
      creditCost: 3,
      startTime: baseTime - 25 * MINUTE, // Already started!
      status: 'Booked',
      createdAt: baseTime - 1 * DAY + HOUR,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'SWP-1004',
      offerId: 'off-7',
      slotId: 'slot-7-1',
      mentorId: 'm3',
      learnerId: 'm1',
      title: 'Fingerstyle Acoustic Guitar Foundations',
      category: 'Music',
      duration: 60,
      creditCost: 3,
      startTime: roundToQuarterHour(baseTime + 28 * HOUR), // >= 2 hours away
      status: 'Booked',
      createdAt: baseTime - 6 * HOUR,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'SWP-1005',
      offerId: 'off-5',
      slotId: 'slot-5-1',
      mentorId: 'm2',
      learnerId: 'm3',
      title: 'Editorial Typography & Brutalist Grids',
      category: 'Design',
      duration: 30,
      creditCost: 3,
      startTime: roundToQuarterHour(baseTime + 8 * HOUR),
      status: 'Booked',
      createdAt: baseTime - 5 * HOUR,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'SWP-1006',
      offerId: 'off-5',
      slotId: 'slot-5-2',
      mentorId: 'm2',
      learnerId: 'm5',
      title: 'Editorial Typography & Brutalist Grids',
      category: 'Design',
      duration: 30,
      creditCost: 3,
      startTime: roundToQuarterHour(baseTime + 2 * DAY + 6 * HOUR),
      status: 'Booked',
      createdAt: baseTime - 4 * HOUR,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
    {
      id: 'SWP-1007',
      offerId: 'off-10',
      slotId: 'slot-10-1',
      mentorId: 'm4',
      learnerId: 'm3',
      title: 'Conversational Japanese (JLPT N5/N4)',
      category: 'Languages',
      duration: 30,
      creditCost: 2,
      startTime: baseTime - 40 * MINUTE, // Already started!
      status: 'Booked',
      createdAt: baseTime - 18 * HOUR,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
    },
  ];

  const sessionLedger = [
    // SWP-1000 (Kabir booked Aarav, completed)
    {
      id: 'led-1000-b',
      memberId: 'm5',
      type: 'Booking',
      amount: -3,
      sessionId: 'SWP-1000',
      description: 'Booked "React Hooks & State Architecture"',
      createdAt: baseTime - 4 * DAY,
    },
    {
      id: 'led-1000-e',
      memberId: 'm1',
      type: 'Earning',
      amount: 3,
      sessionId: 'SWP-1000',
      description: 'Completed teaching "React Hooks & State Architecture"',
      createdAt: baseTime - 3 * DAY + HOUR,
    },
    // SWP-1001 (Aarav booked Kabir, completed)
    {
      id: 'led-1001-b',
      memberId: 'm1',
      type: 'Booking',
      amount: -2,
      sessionId: 'SWP-1001',
      description: 'Booked "Python Data Pipelines with Pandas"',
      createdAt: baseTime - 3 * DAY,
    },
    {
      id: 'led-1001-e',
      memberId: 'm5',
      type: 'Earning',
      amount: 2,
      sessionId: 'SWP-1001',
      description: 'Completed teaching "Python Data Pipelines with Pandas"',
      createdAt: baseTime - 2 * DAY + HOUR,
    },
    // SWP-1002 (Aarav booked Diya)
    {
      id: 'led-1002-b',
      memberId: 'm1',
      type: 'Booking',
      amount: -2,
      sessionId: 'SWP-1002',
      description: 'Booked "Figma Auto-Layout & Design Tokens"',
      createdAt: baseTime - 1 * DAY,
    },
    // SWP-1003 (Diya booked Aarav)
    {
      id: 'led-1003-b',
      memberId: 'm2',
      type: 'Booking',
      amount: -3,
      sessionId: 'SWP-1003',
      description: 'Booked "React Hooks & State Architecture"',
      createdAt: baseTime - 1 * DAY + HOUR,
    },
    // SWP-1004 (Aarav booked Rohan)
    {
      id: 'led-1004-b',
      memberId: 'm1',
      type: 'Booking',
      amount: -3,
      sessionId: 'SWP-1004',
      description: 'Booked "Fingerstyle Acoustic Guitar Foundations"',
      createdAt: baseTime - 6 * HOUR,
    },
    // SWP-1005 (Rohan booked Diya)
    {
      id: 'led-1005-b',
      memberId: 'm3',
      type: 'Booking',
      amount: -3,
      sessionId: 'SWP-1005',
      description: 'Booked "Editorial Typography & Brutalist Grids"',
      createdAt: baseTime - 5 * HOUR,
    },
    // SWP-1006 (Kabir booked Diya)
    {
      id: 'led-1006-b',
      memberId: 'm5',
      type: 'Booking',
      amount: -3,
      sessionId: 'SWP-1006',
      description: 'Booked "Editorial Typography & Brutalist Grids"',
      createdAt: baseTime - 4 * HOUR,
    },
    // SWP-1007 (Rohan booked Meera)
    {
      id: 'led-1007-b',
      memberId: 'm3',
      type: 'Booking',
      amount: -2,
      sessionId: 'SWP-1007',
      description: 'Booked "Conversational Japanese (JLPT N5/N4)"',
      createdAt: baseTime - 18 * HOUR,
    },
  ];

  return {
    activeMemberId: 'm1',
    nextSessionNumber: 1008,
    offers,
    sessions,
    ledger: [...ledger, ...sessionLedger],
  };
}

export function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = buildDemoState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.offers) &&
      Array.isArray(parsed.sessions) &&
      Array.isArray(parsed.ledger) &&
      parsed.activeMemberId
    ) {
      return parsed;
    }
  } catch {
    // Fallback to fresh demo data if localStorage is corrupted
  }
  const demo = buildDemoState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
  } catch {
    // Ignore storage quota errors
  }
  return demo;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getMemberById(memberId) {
  return MEMBERS.find((m) => m.id === memberId) || MEMBERS[0];
}

export function getMemberLedger(state, memberId) {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function getMemberBalance(state, memberId) {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

export function getMemberWalletStats(state, memberId) {
  const entries = getMemberLedger(state, memberId);
  const balance = entries.reduce((sum, e) => sum + e.amount, 0);
  const totalEarned = entries
    .filter((e) => e.type === 'Earning')
    .reduce((sum, e) => sum + e.amount, 0);
  const grossBookings = entries
    .filter((e) => e.type === 'Booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);
  const totalRefunded = entries
    .filter((e) => e.type === 'Refund')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalSpent = grossBookings - totalRefunded;

  return {
    startingBalance: STARTING_CREDITS,
    balance,
    totalEarned,
    totalSpent,
    grossBookings,
    totalRefunded,
    entries,
  };
}

export function getOfferStats(offer, now = Date.now()) {
  const openSlots = offer.slots.filter(
    (slot) => slot.bookedBySessionId === null && slot.startTime > now
  );
  const reviewCount = offer.ratings.length;
  const averageRating =
    reviewCount > 0
      ? Number(
          (offer.ratings.reduce((sum, r) => sum + r.stars, 0) / reviewCount).toFixed(1)
        )
      : null;

  return {
    openSlots,
    openSlotsCount: openSlots.length,
    isFullyBooked: openSlots.length === 0,
    averageRating,
    reviewCount,
  };
}

export function calculateRefundPreview(session, now = Date.now()) {
  const msUntilStart = session.startTime - now;
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? session.creditCost
    : Math.floor(session.creditCost * 0.5);

  return {
    isFullRefund,
    refundAmount,
    percentage: isFullRefund ? 100 : 50,
    msUntilStart,
  };
}

/**
 * Module C: Session Booking Engine with all 5 Strict Validation Blocks
 */
export function bookSession(state, { learnerId, offerId, slotId, now = Date.now() }) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot not found.' };
  }

  // Block 5: Learner cannot book their own skill offer
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      code: 'SELF_BOOKING',
      error: 'Validation Block: You cannot book your own skill offer.',
    };
  }

  // Block 2: Slot already booked OR slot start time is in the past
  if (slot.bookedBySessionId !== null) {
    return {
      ok: false,
      code: 'SLOT_TAKEN',
      error: 'Validation Block: This slot is already booked by another learner.',
    };
  }
  if (slot.startTime <= now) {
    return {
      ok: false,
      code: 'SLOT_PAST',
      error: 'Validation Block: Cannot book a slot whose start time is in the past.',
    };
  }

  // Block 3: Learner already has 3 active (Booked) sessions
  const activeLearnerSessions = state.sessions.filter(
    (s) => s.learnerId === learnerId && s.status === 'Booked'
  );
  if (activeLearnerSessions.length >= 3) {
    return {
      ok: false,
      code: 'MAX_ACTIVE_SESSIONS',
      error: 'Validation Block: You already have 3 active Booked sessions. Complete or cancel one first.',
    };
  }

  // Block 4: Overlapping time window [start, start + duration] with another Booked session
  const newStart = slot.startTime;
  const newEnd = slot.startTime + offer.duration * MINUTE;
  const conflictingSession = activeLearnerSessions.find((existing) => {
    const existingStart = existing.startTime;
    const existingEnd = existing.startTime + existing.duration * MINUTE;
    return newStart < existingEnd && existingStart < newEnd;
  });
  if (conflictingSession) {
    return {
      ok: false,
      code: 'TIME_OVERLAP',
      error: `Validation Block: Time window overlaps with your booked session "${conflictingSession.title}" (${conflictingSession.id}).`,
    };
  }

  // Block 1: Learner does not have enough credits (balance < cost)
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      code: 'INSUFFICIENT_CREDITS',
      error: `Validation Block: Insufficient credits. You need ${offer.creditCost} Cr, but have ${balance} Cr.`,
    };
  }

  const bookingId = `SWP-${state.nextSessionNumber}`;
  const newSession = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    mentorId: offer.mentorId,
    learnerId,
    title: offer.title,
    category: offer.category,
    duration: offer.duration,
    creditCost: offer.creditCost,
    startTime: slot.startTime,
    status: 'Booked',
    createdAt: now,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    rating: null,
  };

  const newLedgerEntry = {
    id: `led-${bookingId}-b-${now}`,
    memberId: learnerId,
    type: 'Booking',
    amount: -offer.creditCost,
    sessionId: bookingId,
    description: `Booked "${offer.title}"`,
    createdAt: now,
  };

  const nextState = {
    ...state,
    nextSessionNumber: state.nextSessionNumber + 1,
    offers: state.offers.map((o) =>
      o.id === offerId
        ? {
            ...o,
            slots: o.slots.map((sl) =>
              sl.id === slotId ? { ...sl, bookedBySessionId: bookingId } : sl
            ),
          }
        : o
    ),
    sessions: [newSession, ...state.sessions],
    ledger: [...state.ledger, newLedgerEntry],
  };

  return {
    ok: true,
    state: nextState,
    session: newSession,
    message: `Booked ${bookingId} for ${offer.creditCost} Cr!`,
  };
}

/**
 * Module D: Cancel Session with 2-Hour Refund Rule
 */
export function cancelSession(state, { sessionId, actorId, now = Date.now() }) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return { ok: false, error: 'Session not found.' };
  }
  if (session.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner can cancel this booking.' };
  }
  if (session.status !== 'Booked') {
    return { ok: false, error: 'Only active Booked sessions can be cancelled.' };
  }

  const { isFullRefund, refundAmount, percentage } = calculateRefundPreview(session, now);

  const refundLedgerEntry = {
    id: `led-${session.id}-r-${now}`,
    memberId: session.learnerId,
    type: 'Refund',
    amount: refundAmount,
    sessionId: session.id,
    description: `${percentage}% Refund (${isFullRefund ? '>=2h notice' : '<2h late cancel'}) for "${session.title}"`,
    createdAt: now,
  };

  const nextState = {
    ...state,
    offers: state.offers.map((o) =>
      o.id === session.offerId
        ? {
            ...o,
            slots: o.slots.map((sl) =>
              sl.id === session.slotId ? { ...sl, bookedBySessionId: null } : sl
            ),
          }
        : o
    ),
    sessions: state.sessions.map((s) =>
      s.id === sessionId
        ? {
            ...s,
            status: 'Cancelled',
            cancelledAt: now,
            refundAmount,
          }
        : s
    ),
    ledger: [...state.ledger, refundLedgerEntry],
  };

  return {
    ok: true,
    state: nextState,
    refundAmount,
    percentage,
    message: `Cancelled ${session.id}. Refunded +${refundAmount} Cr (${percentage}%).`,
  };
}

/**
 * Module E: Complete Session (Mentor only, Booked only, now >= startTime)
 */
export function completeSession(state, { sessionId, actorId, now = Date.now() }) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return { ok: false, error: 'Session not found.' };
  }
  if (session.mentorId !== actorId) {
    return { ok: false, error: 'Only the assigned mentor can mark this session completed.' };
  }
  if (session.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be completed.' };
  }
  if (session.status === 'Completed') {
    return { ok: false, error: 'This session has already been completed.' };
  }
  if (now < session.startTime) {
    return { ok: false, error: 'Cannot complete a session before its start time' };
  }

  const earningEntry = {
    id: `led-${session.id}-e-${now}`,
    memberId: session.mentorId,
    type: 'Earning',
    amount: session.creditCost,
    sessionId: session.id,
    description: `Completed teaching "${session.title}"`,
    createdAt: now,
  };

  const nextState = {
    ...state,
    sessions: state.sessions.map((s) =>
      s.id === sessionId
        ? {
            ...s,
            status: 'Completed',
            completedAt: now,
          }
        : s
    ),
    ledger: [...state.ledger, earningEntry],
  };

  return {
    ok: true,
    state: nextState,
    message: `Session ${session.id} completed! +${session.creditCost} Cr earned.`,
  };
}

/**
 * Module D: One-Time 1-5 Star Rating on Completed Sessions
 */
export function rateSession(state, { sessionId, actorId, stars, now = Date.now() }) {
  const session = state.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return { ok: false, error: 'Session not found.' };
  }
  if (session.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner can rate this session.' };
  }
  if (session.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be rated.' };
  }
  if (session.rating !== null) {
    return { ok: false, error: 'You have already rated this session.' };
  }
  const numericStars = Number(stars);
  if (!Number.isInteger(numericStars) || numericStars < 1 || numericStars > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5 stars.' };
  }

  const nextState = {
    ...state,
    sessions: state.sessions.map((s) =>
      s.id === sessionId ? { ...s, rating: numericStars } : s
    ),
    offers: state.offers.map((o) =>
      o.id === session.offerId
        ? {
            ...o,
            ratings: [
              ...o.ratings,
              { sessionId, learnerId: actorId, stars: numericStars, createdAt: now },
            ],
          }
        : o
    ),
  };

  return {
    ok: true,
    state: nextState,
    message: `Submitted ${numericStars}-star rating for "${session.title}".`,
  };
}

/**
 * Module E: Create New Skill Offer with strict validation
 */
export function createOffer(
  state,
  { mentorId, title, category, level, duration, creditCost, slotTimestamps, description, now = Date.now() }
) {
  const trimmedTitle = (title || '').trim();
  if (!trimmedTitle) {
    return { ok: false, error: 'Offer title cannot be empty.' };
  }
  if (!CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid skill category.' };
  }
  if (!LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }
  const numDuration = Number(duration);
  if (numDuration !== 30 && numDuration !== 60) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }
  const numCost = Number(creditCost);
  if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
    return { ok: false, error: 'Credit cost must be between 1 and 5 credits.' };
  }
  if (!Array.isArray(slotTimestamps) || slotTimestamps.length === 0) {
    return { ok: false, error: 'Add at least 1 future time slot for this offer.' };
  }

  const uniqueSorted = [...new Set(slotTimestamps.map(Number))].sort((a, b) => a - b);
  const invalidPast = uniqueSorted.find((ts) => !Number.isFinite(ts) || ts <= now);
  if (invalidPast !== undefined) {
    return { ok: false, error: 'All time slots must be scheduled in the future.' };
  }

  const offerId = `off-${now}-${Math.floor(Math.random() * 1000)}`;
  const newOffer = {
    id: offerId,
    mentorId,
    title: trimmedTitle,
    category,
    level,
    duration: numDuration,
    creditCost: numCost,
    description:
      (description || '').trim() ||
      `Peer-to-peer ${numDuration}-minute ${level.toLowerCase()} session on ${trimmedTitle}.`,
    slots: uniqueSorted.map((ts, index) => ({
      id: `slot-${offerId}-${index}`,
      startTime: ts,
      bookedBySessionId: null,
    })),
    ratings: [],
    createdAt: now,
  };

  return {
    ok: true,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
    offer: newOffer,
    message: `Published "${trimmedTitle}" with ${uniqueSorted.length} open slot(s)!`,
  };
}

export function getLeaderboard(state) {
  return MEMBERS.map((member) => {
    const mentorOffers = state.offers.filter((o) => o.mentorId === member.id);
    const completedTaught = state.sessions.filter(
      (s) => s.mentorId === member.id && s.status === 'Completed'
    ).length;

    const allRatings = mentorOffers.flatMap((o) => o.ratings.map((r) => r.stars));
    const reviewCount = allRatings.length;
    const avgRating =
      reviewCount > 0
        ? Number((allRatings.reduce((sum, r) => sum + r, 0) / reviewCount).toFixed(2))
        : 0;

    const creditsEarned = state.ledger
      .filter((e) => e.memberId === member.id && e.type === 'Earning')
      .reduce((sum, e) => sum + e.amount, 0);

    return {
      member,
      completedTaught,
      avgRating,
      reviewCount,
      creditsEarned,
      offerCount: mentorOffers.length,
    };
  }).sort((a, b) => {
    if (b.completedTaught !== a.completedTaught) {
      return b.completedTaught - a.completedTaught;
    }
    if (b.avgRating !== a.avgRating) {
      return b.avgRating - a.avgRating;
    }
    return b.reviewCount - a.reviewCount;
  });
}

export function formatDateTime(ts) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function formatShortDate(ts) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ts));
}

export function formatTimeOnly(ts) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}
