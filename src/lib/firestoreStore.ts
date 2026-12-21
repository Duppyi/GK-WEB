import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {
  AcademyStoreData,
  ActivityLogEntry,
  AdminPermission,
  AdminUser,
  AnnouncementItem,
  ContactMessage,
  CourseItem,
  EventItem,
  FaqItem,
  GalleryItem,
  MilestoneItem,
  SiteSettings,
  StaffMember,
  TestimonialItem,
  VisionMissionContent,
} from '../types/academy';
import { createInitialAcademyData } from '../data/defaultData';
import {
  db,
  emailToStaffKey,
  handleFirestoreError,
  OperationType,
} from './firebase';

function stripUndefined<T extends object>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as Partial<T>;
}

export interface LoadPublicResult {
  data: AcademyStoreData;
  source: 'firestore' | 'defaults';
  hasRemoteRecords: boolean;
}

export async function loadPublicAcademyData(): Promise<LoadPublicResult> {
  const defaults = createInitialAcademyData();
  try {
    const [
      settingsSnap,
      visionSnap,
      coursesSnap,
      teamSnap,
      milestonesSnap,
      announcementsSnap,
      eventsSnap,
      gallerySnap,
      testimonialsSnap,
      faqsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'public_settings', 'site')),
      getDoc(doc(db, 'vision_mission', 'current')),
      getDocs(query(collection(db, 'courses'), limit(50))),
      getDocs(query(collection(db, 'team'), limit(50))),
      getDocs(query(collection(db, 'milestones'), limit(50))),
      getDocs(
        query(
          collection(db, 'announcements'),
          where('status', '==', 'published'),
          limit(50)
        )
      ),
      getDocs(
        query(
          collection(db, 'events'),
          where('status', 'in', ['upcoming', 'completed', 'cancelled']),
          limit(100)
        )
      ),
      getDocs(
        query(
          collection(db, 'gallery'),
          where('permissionConfirmed', '==', true),
          limit(100)
        )
      ),
      getDocs(
        query(
          collection(db, 'testimonials'),
          where('status', '==', 'approved'),
          limit(50)
        )
      ),
      getDocs(query(collection(db, 'faqs'), limit(100))),
    ]);

    const hasRemoteRecords =
      settingsSnap.exists() ||
      !coursesSnap.empty ||
      !teamSnap.empty ||
      !milestonesSnap.empty ||
      !announcementsSnap.empty;

    const merged: AcademyStoreData = {
      ...defaults,
      settings: settingsSnap.exists()
        ? { ...defaults.settings, ...(settingsSnap.data() as Partial<SiteSettings>) }
        : defaults.settings,
      visionMission: visionSnap.exists()
        ? {
            ...defaults.visionMission,
            ...(visionSnap.data() as Partial<VisionMissionContent>),
          }
        : defaults.visionMission,
      courses: coursesSnap.empty
        ? defaults.courses
        : coursesSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CourseItem, 'id'>),
          })),
      team: teamSnap.empty
        ? defaults.team
        : teamSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<StaffMember, 'id'>),
          })),
      milestones: milestonesSnap.empty
        ? defaults.milestones
        : milestonesSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MilestoneItem, 'id'>),
          })),
      announcements: announcementsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AnnouncementItem, 'id'>),
      })),
      events: eventsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<EventItem, 'id'>),
      })),
      gallery: gallerySnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GalleryItem, 'id'>),
      })),
      testimonials: testimonialsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TestimonialItem, 'id'>),
      })),
      faqs: faqsSnap.empty
        ? defaults.faqs
        : faqsSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<FaqItem, 'id'>),
          })),
    };

    return {
      data: merged,
      source: hasRemoteRecords ? 'firestore' : 'defaults',
      hasRemoteRecords,
    };
  } catch (error) {
    console.warn('Public Firestore read fell back to verified defaults:', error);
    return { data: defaults, source: 'defaults', hasRemoteRecords: false };
  }
}

export async function fetchStaffProfile(email: string): Promise<AdminUser | null> {
  const key = emailToStaffKey(email);
  try {
    const snap = await getDoc(doc(db, 'staff_users', key));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<AdminUser, 'id'>) };
  } catch {
    return null;
  }
}

export async function loadAdminCollections(
  isOwner: boolean,
  permissions: AdminPermission[],
  baseData: AcademyStoreData
): Promise<AcademyStoreData> {
  const has = (p: AdminPermission) => isOwner || permissions.includes(p);
  const next: AcademyStoreData = { ...baseData };

  try {
    if (has('announcements')) {
      const snap = await getDocs(query(collection(db, 'announcements'), limit(100)));
      next.announcements = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AnnouncementItem, 'id'>),
      }));
    }
    if (has('events')) {
      const snap = await getDocs(query(collection(db, 'events'), limit(100)));
      next.events = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<EventItem, 'id'>),
      }));
    }
    if (has('testimonials')) {
      const snap = await getDocs(query(collection(db, 'testimonials'), limit(100)));
      next.testimonials = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TestimonialItem, 'id'>),
      }));
    }
    if (has('messages')) {
      const snap = await getDocs(query(collection(db, 'contact_messages'), limit(100)));
      next.messages = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ContactMessage, 'id'>),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    if (isOwner) {
      const [staffSnap, logsSnap] = await Promise.all([
        getDocs(query(collection(db, 'staff_users'), limit(50))),
        getDocs(query(collection(db, 'activity_logs'), limit(100))),
      ]);
      next.admins = staffSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminUser, 'id'>),
      }));
      next.logs = logsSnap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ActivityLogEntry, 'id'>),
        }))
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    }
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_collections');
  }
}

export async function seedOfficialBriefToFirestore(
  defaults: AcademyStoreData,
  actorName: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'public_settings', 'site'),
      stripUndefined({ ...defaults.settings, updatedAt: new Date().toISOString() })
    );
    batch.set(doc(db, 'vision_mission', 'current'), stripUndefined(defaults.visionMission));
    defaults.courses.forEach(({ id, ...rest }) => {
      batch.set(doc(db, 'courses', id), stripUndefined(rest));
    });
    defaults.team.forEach(({ id, ...rest }) => {
      batch.set(doc(db, 'team', id), stripUndefined(rest));
    });
    defaults.milestones.forEach(({ id, ...rest }) => {
      batch.set(doc(db, 'milestones', id), stripUndefined(rest));
    });
    defaults.faqs.forEach(({ id, ...rest }) => {
      batch.set(doc(db, 'faqs', id), stripUndefined(rest));
    });
    batch.set(doc(db, 'activity_logs', `log-seed-${Date.now()}`), {
      actorName,
      action: 'Initialized',
      module: 'settings',
      detail: 'Seeded official GK Language Academy brief into Firestore.',
      timestamp: new Date().toISOString(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_official_brief');
  }
}

export async function saveSettingsToDb(settings: SiteSettings): Promise<void> {
  const path = 'public_settings';
  try {
    await setDoc(
      doc(db, path, 'site'),
      stripUndefined({ ...settings, updatedAt: new Date().toISOString() })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/site`);
  }
}

export async function saveVisionToDb(vision: VisionMissionContent): Promise<void> {
  const path = 'vision_mission';
  try {
    await setDoc(doc(db, path, 'current'), stripUndefined(vision));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/current`);
  }
}

export async function upsertItemInDb<T extends { id: string }>(
  collectionName: string,
  item: T
): Promise<void> {
  const { id, ...rest } = item;
  try {
    await setDoc(doc(db, collectionName, id), stripUndefined(rest as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${id}`);
  }
}

export async function deleteItemFromDb(
  collectionName: string,
  id: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export async function submitContactMessageToDb(msg: ContactMessage): Promise<void> {
  const { id, ...rest } = msg;
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      ...stripUndefined(rest as Record<string, unknown>),
      isRead: false,
      isArchived: false,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contact_messages/${id}`);
  }
}

export async function updateContactMessageFlagsInDb(
  id: string,
  flags: { isRead?: boolean; isArchived?: boolean }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contact_messages', id), stripUndefined(flags));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contact_messages/${id}`);
  }
}

export async function upsertStaffUserInDb(user: AdminUser): Promise<void> {
  const key = emailToStaffKey(user.email);
  const { id: _ignored, passcodeHash: _pw, ...rest } = user;
  try {
    await setDoc(doc(db, 'staff_users', key), stripUndefined(rest as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `staff_users/${key}`);
  }
}

export async function appendLogToDb(entry: ActivityLogEntry): Promise<void> {
  const { id, ...rest } = entry;
  try {
    await setDoc(doc(db, 'activity_logs', id), stripUndefined(rest as Record<string, unknown>));
  } catch (error) {
    console.warn('Audit log write skipped:', error);
  }
}
