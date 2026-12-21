export type PageId =
  | 'home'
  | 'about'
  | 'vision'
  | 'courses'
  | 'team'
  | 'history'
  | 'events'
  | 'gallery'
  | 'testimonials'
  | 'faq'
  | 'contact'
  | 'admin';

export type AdminPermission =
  | 'settings'
  | 'vision'
  | 'courses'
  | 'team'
  | 'history'
  | 'announcements'
  | 'events'
  | 'gallery'
  | 'testimonials'
  | 'faqs'
  | 'messages'
  | 'staff'
  | 'logs';

export type AdminModuleId = 'overview' | AdminPermission;

export interface SiteSettings {
  name: string;
  motto: string;
  founder: string;
  establishedYear: string;
  location: string;
  primaryLanguage: string;
  googleMapsUrl: string;
  email: string;
  phone: string;
  telegramHandle: string;
  telegramUrl: string;
  logoUrl: string;
  homepageIntro: string;
  aboutIntro: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface VisionMissionContent {
  vision: string;
  mission: string;
  objectives: string[];
  coreValues: string[];
  updatedAt: string;
}

export type CourseStatus = 'published' | 'closed' | 'archived';
export type CourseLevelKey = 'beginner' | 'intermediate' | 'lower-senior' | 'upper-senior';

export interface CourseItem {
  id: string;
  title: string;
  levelKey: CourseLevelKey;
  shortDescription: string;
  targetLearners: string;
  curriculum: string;
  duration: string;
  schedule: string;
  imageUrl?: string;
  status: CourseStatus;
  order: number;
}

export interface StaffMember {
  id: string;
  name: string;
  position: string;
  role: string;
  bio: string;
  photoUrl?: string;
  isFounder?: boolean;
  order: number;
}

export interface MilestoneItem {
  id: string;
  dateLabel: string;
  title: string;
  description: string;
  highlight?: string;
  order: number;
}

export type AnnouncementStatus = 'draft' | 'published' | 'archived';

export interface AnnouncementItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  publishedAt: string;
  expiresAt?: string;
  isPinned: boolean;
  isImportant: boolean;
  status: AnnouncementStatus;
  posterUrl?: string;
}

export type EventStatus = 'upcoming' | 'completed' | 'cancelled' | 'archived';

export interface EventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  venue: string;
  description: string;
  imageUrl?: string;
  status: EventStatus;
}

export type GalleryMediaType = 'photo' | 'video';

export interface GalleryItem {
  id: string;
  type: GalleryMediaType;
  album: string;
  title: string;
  caption: string;
  altText: string;
  url: string;
  permissionConfirmed: boolean;
  createdAt: string;
}

export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export interface TestimonialItem {
  id: string;
  authorName: string;
  context: string; // e.g., level or batch
  quote: string;
  status: TestimonialStatus;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  isArchived: boolean;
}

export type AdminRole = 'owner' | 'staff';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  passcodeHash?: string;
  permissions: AdminPermission[];
  active: boolean;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  actorName: string;
  action: string;
  module: string;
  detail: string;
  timestamp: string;
}

export interface AcademyStoreData {
  settings: SiteSettings;
  visionMission: VisionMissionContent;
  courses: CourseItem[];
  team: StaffMember[];
  milestones: MilestoneItem[];
  announcements: AnnouncementItem[];
  events: EventItem[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  messages: ContactMessage[];
  admins: AdminUser[];
  logs: ActivityLogEntry[];
}
