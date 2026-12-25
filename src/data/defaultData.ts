import type { AcademyStoreData, AdminPermission } from '../types/academy';

export const OFFICIAL_LOGO_PATH = `${import.meta.env.BASE_URL}assets/aistudio/file_000000008e3c8206ad9390ac22b9b265_bad7616e.jpg`;

export const ALL_ADMIN_PERMISSIONS: { id: AdminPermission; label: string }[] = [
  { id: 'settings', label: 'Academy Settings' },
  { id: 'vision', label: 'Vision & Mission' },
  { id: 'courses', label: 'Courses' },
  { id: 'team', label: 'Our Team' },
  { id: 'history', label: 'History & Milestones' },
  { id: 'announcements', label: 'Announcements & Banner' },
  { id: 'events', label: 'Events Calendar' },
  { id: 'gallery', label: 'Photo & Video Gallery' },
  { id: 'testimonials', label: 'Student Testimonials' },
  { id: 'faqs', label: 'FAQs' },
  { id: 'messages', label: 'Contact Messages' },
  { id: 'staff', label: 'Staff & Permissions' },
  { id: 'logs', label: 'Activity Log' },
];

// SHA-256 hash of initial local demo setup code "gk2025" — owner can change anytime in Staff & Permissions.
export const INITIAL_OWNER_HASH =
  '48585e9619fc526d0804baf43b84924510c87ea70850b9950bc076cfbbfa1b27';

export function createInitialAcademyData(): AcademyStoreData {
  return {
    settings: {
      name: 'GK Language Academy',
      motto: 'Your Bridge to the World.',
      founder: 'Abel Mulugeta',
      establishedYear: '2025',
      location: 'Oborra, Bale, Oromia, Ethiopia',
      primaryLanguage: 'English',
      googleMapsUrl: 'https://maps.app.goo.gl/i2kyiLdkjiU6xhU7A',
      email: 'gklanguages1st@gmail.com',
      phone: '+251902307569',
      telegramHandle: '@Abela1gk',
      telegramUrl: 'https://t.me/Abela1gk',
      logoUrl: OFFICIAL_LOGO_PATH,
      homepageIntro:
        'An English language academy established in 2025 in Oborra, Bale, Oromia, Ethiopia, dedicated to clear communication and global connection.',
      aboutIntro:
        'Founded by Abel Mulugeta in 2025, GK Language Academy serves students, parents, and visitors in Oborra, Bale, Oromia, Ethiopia with structured English language learning levels.',
      facebookUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
    },
    visionMission: {
      vision: '',
      mission: '',
      objectives: [],
      coreValues: [],
      updatedAt: '2025-01-01',
    },
    courses: [
      {
        id: 'course-beginner',
        title: 'Beginner',
        levelKey: 'beginner',
        shortDescription:
          'Foundational English level for learners starting their path with GK Language Academy.',
        targetLearners: '',
        curriculum: '',
        duration: '',
        schedule: '',
        status: 'published',
        order: 1,
      },
      {
        id: 'course-intermediate',
        title: 'Intermediate',
        levelKey: 'intermediate',
        shortDescription:
          'Developing English level building upon foundational communication skills.',
        targetLearners: '',
        curriculum: '',
        duration: '',
        schedule: '',
        status: 'published',
        order: 2,
      },
      {
        id: 'course-lower-senior',
        title: 'Lower Senior',
        levelKey: 'lower-senior',
        shortDescription:
          'Advancing English level preparing learners for stronger everyday and academic expression.',
        targetLearners: '',
        curriculum: '',
        duration: '',
        schedule: '',
        status: 'published',
        order: 3,
      },
      {
        id: 'course-upper-senior',
        title: 'Upper Senior',
        levelKey: 'upper-senior',
        shortDescription:
          'Senior English level for learners completing the academy’s four-level progression.',
        targetLearners: '',
        curriculum: '',
        duration: '',
        schedule: '',
        status: 'published',
        order: 4,
      },
    ],
    team: [
      {
        id: 'staff-abel-mulugeta',
        name: 'Abel Mulugeta',
        position: 'Owner and General Manager',
        role: 'Founder and academy leadership',
        bio: 'Founder of GK Language Academy, established in 2025 in Oborra, Bale, Oromia, Ethiopia.',
        isFounder: true,
        order: 1,
      },
    ],
    milestones: [
      {
        id: 'milestone-2025',
        dateLabel: '2025',
        title: 'GK Language Academy Established',
        description:
          'GK Language Academy opened its doors in Oborra, Bale, Oromia, Ethiopia under founder Abel Mulugeta with the motto "Your Bridge to the World."',
        order: 1,
      },
      {
        id: 'milestone-2026-09',
        dateLabel: 'September 2026',
        title: 'First Graduation Ceremony',
        description:
          'Celebration of the academy’s inaugural graduating cohort, officially honored as The Founders’ Batch.',
        highlight: 'The Founders’ Batch',
        order: 2,
      },
    ],
    announcements: [],
    events: [],
    gallery: [],
    testimonials: [],
    faqs: [
      {
        id: 'faq-location',
        category: 'Location',
        question: 'Where is GK Language Academy located?',
        answer:
          'GK Language Academy is located in Oborra, Bale, Oromia, Ethiopia. You can open directions directly from our Contact and Location page using the official Google Maps link.',
        order: 1,
      },
      {
        id: 'faq-courses',
        category: 'Programs',
        question: 'Which English learning levels are offered?',
        answer:
          'The academy offers four English learning levels: Beginner, Intermediate, Lower Senior, and Upper Senior.',
        order: 2,
      },
      {
        id: 'faq-founded',
        category: 'About',
        question: 'When was GK Language Academy established and who founded it?',
        answer:
          'GK Language Academy was established in 2025 by founder Abel Mulugeta, who serves as Owner and General Manager.',
        order: 3,
      },
      {
        id: 'faq-schedule',
        category: 'Programs',
        question: 'Where can I find course durations, schedules, and registration fees?',
        answer:
          'Official course schedules, curriculum details, durations, and fee information are published only once confirmed by academy administration. Please contact the academy directly for current details.',
        order: 4,
      },
      {
        id: 'faq-contact',
        category: 'Registration',
        question: 'Can I register online through this website?',
        answer:
          'This initial website release is informational only and does not include online registration. Please contact the academy by phone (+251902307569), email (gklanguages1st@gmail.com), Telegram (@Abela1gk), or through our contact form.',
        order: 5,
      },
      {
        id: 'faq-founders-batch',
        category: 'History',
        question: 'What is The Founders’ Batch?',
        answer:
          'The Founders’ Batch is the academy’s first graduating group, honored at the first graduation ceremony held in September 2026.',
        order: 6,
      },
    ],
    messages: [],
    admins: [
      {
        id: 'admin-owner',
        name: 'Abel Mulugeta',
        email: 'gklanguages1st@gmail.com',
        role: 'owner',
        passcodeHash: INITIAL_OWNER_HASH,
        permissions: ALL_ADMIN_PERMISSIONS.map((p) => p.id),
        active: true,
        createdAt: '2025-01-01',
      },
    ],
    logs: [
      {
        id: 'log-init',
        actorName: 'System',
        action: 'Initialized',
        module: 'settings',
        detail: 'Official GK Language Academy content brief loaded.',
        timestamp: new Date().toISOString(),
      },
    ],
  };
}
