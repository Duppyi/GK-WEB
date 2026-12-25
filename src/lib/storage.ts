import type { AcademyStoreData } from '../types/academy';
import { createInitialAcademyData } from '../data/defaultData';

const STORAGE_KEY = 'gk_language_academy_cms_v1';

export function loadAcademyData(): AcademyStoreData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialAcademyData();
    }
    const parsed = JSON.parse(raw) as Partial<AcademyStoreData>;
    const defaults = createInitialAcademyData();
    const mergedSettings = { ...defaults.settings, ...(parsed.settings ?? {}) };
    if (
      !mergedSettings.logoUrl ||
      mergedSettings.logoUrl.includes('image_d3e3616a.png') ||
      mergedSettings.logoUrl.startsWith('/assets/aistudio/')
    ) {
      mergedSettings.logoUrl = defaults.settings.logoUrl;
    }

    return {
      ...defaults,
      ...parsed,
      settings: mergedSettings,
      visionMission: {
        ...defaults.visionMission,
        ...(parsed.visionMission ?? {}),
      },
      courses: Array.isArray(parsed.courses) ? parsed.courses : defaults.courses,
      team: Array.isArray(parsed.team) ? parsed.team : defaults.team,
      milestones: Array.isArray(parsed.milestones)
        ? parsed.milestones
        : defaults.milestones,
      announcements: Array.isArray(parsed.announcements)
        ? parsed.announcements
        : defaults.announcements,
      events: Array.isArray(parsed.events) ? parsed.events : defaults.events,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : defaults.testimonials,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : defaults.faqs,
      messages: Array.isArray(parsed.messages)
        ? parsed.messages
        : defaults.messages,
      admins:
        Array.isArray(parsed.admins) && parsed.admins.length > 0
          ? parsed.admins
          : defaults.admins,
      logs: Array.isArray(parsed.logs) ? parsed.logs : defaults.logs,
    };
  } catch {
    return createInitialAcademyData();
  }
}

export function saveAcademyData(data: AcademyStoreData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function resetAcademyData(): AcademyStoreData {
  const fresh = createInitialAcademyData();
  saveAcademyData(fresh);
  return fresh;
}

export async function hashPasscode(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function isSafeUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('data:image/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getVideoEmbedUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    if (
      parsed.hostname === 'www.youtube.com' ||
      parsed.hostname === 'youtube.com'
    ) {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) {
        return `https://www.youtube-nocookie.com/embed/${v}`;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return `https://www.youtube-nocookie.com${parsed.pathname}`;
      }
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube-nocookie.com/embed/${id}`;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function readAndCompressImage(
  file: File,
  maxWidth = 900,
  quality = 0.68
): Promise<string> {
  return new Promise((resolve, reject) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      reject(new Error('Please choose a JPEG, PNG, or WebP image file.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image size must be 5 MB or smaller.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const out = canvas.toDataURL('image/jpeg', quality);
        if (out.length > 480000) {
          const smaller = canvas.toDataURL('image/jpeg', 0.48);
          if (smaller.length > 480000) {
            reject(new Error('Compressed image is still too large for Firestore. Please choose a smaller photo.'));
            return;
          }
          resolve(smaller);
          return;
        }
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const d = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00` : isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
