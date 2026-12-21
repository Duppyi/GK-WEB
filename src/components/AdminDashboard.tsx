import { useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Calendar,
  Check,
  Database,
  Download,
  FileText,
  HelpCircle,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquareQuote,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type {
  AcademyStoreData,
  AdminModuleId,
  AdminPermission,
  AdminUser,
  AnnouncementItem,
  CourseItem,
  CourseLevelKey,
  CourseStatus,
  EventItem,
  EventStatus,
  FaqItem,
  GalleryItem,
  MilestoneItem,
  StaffMember,
  TestimonialItem,
} from '../types/academy';
import { ALL_ADMIN_PERMISSIONS, createInitialAcademyData } from '../data/defaultData';
import {
  createId,
  formatDisplayDate,
  isSafeUrl,
  readAndCompressImage,
} from '../lib/storage';
import {
  auth,
  emailToStaffKey,
  FIREBASE_PROJECT_ID,
  googleProvider,
  isOwnerEmail,
} from '../lib/firebase';
import {
  appendLogToDb,
  deleteItemFromDb,
  fetchStaffProfile,
  loadAdminCollections,
  saveSettingsToDb,
  saveVisionToDb,
  seedOfficialBriefToFirestore,
  updateContactMessageFlagsInDb,
  upsertItemInDb,
  upsertStaffUserInDb,
} from '../lib/firestoreStore';
import { LogoMark } from './LogoMark';

interface AdminDashboardProps {
  data: AcademyStoreData;
  firebaseUser: User | null;
  authReady: boolean;
  dataSource: 'firestore' | 'defaults';
  onSetData: (updater: (prev: AcademyStoreData) => AcademyStoreData) => void;
  onRefreshPublic: () => Promise<void>;
  onResetDefaults: () => void;
  onBackToSite: () => void;
}

const NAV_ITEMS: { id: AdminModuleId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'team', label: 'Our Team', icon: Users },
  { id: 'history', label: 'Milestones', icon: History },
  { id: 'vision', label: 'Vision & Mission', icon: FileText },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'staff', label: 'Staff & Roles', icon: Shield },
  { id: 'logs', label: 'Activity Log', icon: History },
];

export function AdminDashboard({
  data,
  firebaseUser,
  authReady,
  dataSource,
  onSetData,
  onRefreshPublic,
  onResetDefaults,
  onBackToSite,
}: AdminDashboardProps) {
  const [staffProfile, setStaffProfile] = useState<AdminUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [activeModule, setActiveModule] = useState<AdminModuleId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  const userIsOwner = Boolean(
    firebaseUser?.emailVerified && isOwnerEmail(firebaseUser.email)
  );

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5500);
  };

  // Resolve RBAC profile and hydrate admin-only collections after Google sign-in
  useEffect(() => {
    let active = true;
    const resolveAuth = async () => {
      if (!authReady) return;
      if (!firebaseUser || !firebaseUser.email) {
        setStaffProfile(null);
        return;
      }
      setProfileLoading(true);
      setAuthError('');
      try {
        const owner = Boolean(
          firebaseUser.emailVerified && isOwnerEmail(firebaseUser.email)
        );
        let profile: AdminUser | null = null;
        if (owner) {
          profile = {
            id: emailToStaffKey(firebaseUser.email),
            name: firebaseUser.displayName || 'Academy Owner',
            email: firebaseUser.email,
            role: 'owner',
            permissions: ALL_ADMIN_PERMISSIONS.map((p) => p.id),
            active: true,
            createdAt: new Date().toISOString().slice(0, 10),
          };
        } else if (firebaseUser.emailVerified) {
          profile = await fetchStaffProfile(firebaseUser.email);
        }
        if (!active) return;
        setStaffProfile(profile);

        if (profile && profile.active) {
          setSyncing(true);
          try {
            const hydrated = await loadAdminCollections(
              profile.role === 'owner',
              profile.permissions,
              data
            );
            if (active) {
              onSetData(() => hydrated);
            }
          } catch {
            if (active) {
              notify(
                'Signed in, but Firestore denied access. Deploy firestore.rules in Firebase Console to enable live cloud sync.',
                'err'
              );
            }
          } finally {
            if (active) setSyncing(false);
          }
        }
      } finally {
        if (active) setProfileLoading(false);
      }
    };
    void resolveAuth();
    return () => {
      active = false;
    };
    // Intentionally depend on auth identity only to prevent read loops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, firebaseUser?.uid]);

  const activeUser = staffProfile && staffProfile.active ? staffProfile : null;

  const canAccess = (mod: AdminModuleId): boolean => {
    if (!activeUser) return false;
    if (mod === 'overview') return true;
    if (activeUser.role === 'owner') return true;
    return activeUser.permissions.includes(mod as AdminPermission);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setStaffProfile(null);
    setActiveModule('overview');
  };

  const recordLog = async (action: string, module: string, detail: string) => {
    const entry = {
      id: createId('log'),
      actorName: activeUser?.name || firebaseUser?.email || 'Admin',
      action,
      module,
      detail,
      timestamp: new Date().toISOString(),
    };
    onSetData((prev) => ({
      ...prev,
      logs: [entry, ...prev.logs].slice(0, 120),
    }));
    await appendLogToDb(entry);
  };

  const runCloudMutation = async (
    task: () => Promise<void>,
    localUpdate: (prev: AcademyStoreData) => AcademyStoreData,
    action: string,
    module: string,
    detail: string
  ) => {
    onSetData(localUpdate);
    try {
      await task();
      await recordLog(action, module, detail);
      notify(`${detail} (Saved to Firestore)`);
    } catch {
      notify(
        `${detail} (Saved locally — Firestore write requires deployed security rules)`,
        'err'
      );
    }
  };

  const handleSeedFirestore = async () => {
    setSyncing(true);
    try {
      const defaults = createInitialAcademyData();
      await seedOfficialBriefToFirestore(
        defaults,
        activeUser?.name || firebaseUser?.email || 'Owner'
      );
      await onRefreshPublic();
      notify('Official GK Language Academy brief initialized in Firestore.');
    } catch {
      notify(
        'Could not seed Firestore yet. Confirm firestore.rules are deployed to the Firebase project.',
        'err'
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleManualRefresh = async () => {
    if (!activeUser) return;
    setSyncing(true);
    try {
      await onRefreshPublic();
      const hydrated = await loadAdminCollections(
        activeUser.role === 'owner',
        activeUser.permissions,
        data
      );
      onSetData(() => hydrated);
      notify('Synced latest data from Firestore.');
    } catch {
      notify('Could not reach Firestore collections. Verify deployed security rules.', 'err');
    } finally {
      setSyncing(false);
    }
  };

  /* ---------------- SIGN-IN GATE ---------------- */
  if (!authReady || profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071a2e] text-white">
        <p className="text-sm text-white/80">Checking Firebase authentication...</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#071a2e] px-6 py-12 text-white">
        <div className="w-full max-w-md border border-white/15 bg-white p-8 text-[#0c1b2a] shadow-2xl">
          <div className="mb-6 flex items-center gap-4">
            <LogoMark src={data.settings.logoUrl} size="md" />
            <div>
              <h1 className="font-display text-2xl text-[#071a2e]">Admin Portal</h1>
              <p className="text-xs text-[#5d6e80]">{data.settings.name}</p>
            </div>
          </div>

          <p className="mb-6 border border-[#d6dde5] bg-[#f4f6f8] p-3.5 text-xs leading-relaxed text-[#425263]">
            Protected by <strong>Firebase Authentication</strong> and Cloud Firestore
            (`{FIREBASE_PROJECT_ID}`). Sign in with the owner Google account or an
            authorized staff Google account granted permissions by the owner.
          </p>

          {authError && (
            <p className="mb-4 text-xs font-medium text-[#991b1b]">{authError}</p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleGoogleSignIn()}
            className="w-full bg-[#071a2e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0d2744] disabled:opacity-60"
          >
            {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#425263] hover:text-[#071a2e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to public website
          </button>
        </div>
      </div>
    );
  }

  if (!activeUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#071a2e] px-6 py-12 text-white">
        <div className="w-full max-w-md border border-white/15 bg-white p-8 text-[#0c1b2a] shadow-2xl">
          <h1 className="font-display text-2xl text-[#071a2e]">Access Restricted</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#425263]">
            You are signed in as <strong>{firebaseUser.email}</strong>, which is not
            currently listed as an owner or active authorized staff member for{' '}
            {data.settings.name}.
          </p>
          <p className="mt-3 text-xs text-[#5d6e80]">
            Ask the academy owner to authorize your Google email inside Staff &amp;
            Roles before signing in again.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="bg-[#071a2e] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="border border-[#bcc7d4] px-4 py-2.5 text-sm text-[#0c1b2a]"
            >
              Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const permittedNav = NAV_ITEMS.filter((item) => canAccess(item.id));
  const unreadMessages = data.messages.filter((m) => !m.isRead && !m.isArchived).length;

  return (
    <div className="flex min-h-screen bg-[#f4f6f8] text-[#0c1b2a]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#071a2e] text-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <LogoMark src={data.settings.logoUrl} size="sm" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold">
                {data.settings.name}
              </p>
              <p className="truncate text-[11px] text-[#e7be4d]">
                {activeUser.role === 'owner' ? 'Owner Access' : 'Staff Access'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="p-1 text-white/80 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {permittedNav.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-[#bc8808] font-semibold text-[#020c18]'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'messages' && unreadMessages > 0 && (
                  <span
                    className={`tabular-nums text-[11px] font-semibold ${
                      active ? 'text-[#020c18]' : 'text-[#e7be4d]'
                    }`}
                  >
                    {unreadMessages}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4 text-xs">
          <p className="truncate font-medium text-white">{activeUser.name}</p>
          <p className="truncate text-white/60">{activeUser.email}</p>
          <button
            type="button"
            onClick={onBackToSite}
            className="mt-2 flex w-full items-center gap-2 border border-white/25 px-3 py-2 text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            View Public Site
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="flex w-full items-center gap-2 px-3 py-2 text-white/75 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-[#d6dde5] bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex h-10 w-10 items-center justify-center border border-[#d6dde5] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="font-display text-xl text-[#071a2e]">
              {NAV_ITEMS.find((n) => n.id === activeModule)?.label || 'Overview'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#5d6e80] md:inline">
              {dataSource === 'firestore'
                ? 'Cloud Firestore connected'
                : 'Showing official defaults'}
            </span>
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleManualRefresh()}
              className="inline-flex items-center gap-1.5 border border-[#bcc7d4] px-3 py-1.5 text-xs font-medium text-[#071a2e] hover:bg-[#eaeef2] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Sync
            </button>
          </div>
        </header>

        {notice && (
          <div
            role="status"
            className={`mx-5 mt-5 flex items-center justify-between gap-3 border px-4 py-3 text-sm lg:mx-8 ${
              notice.type === 'ok'
                ? 'border-[#071a2e]/20 bg-white text-[#071a2e]'
                : 'border-[#991b1b]/30 bg-[#fef2f2] text-[#991b1b]'
            }`}
          >
            <span className="flex items-center gap-2">
              {notice.type === 'ok' && <Check className="h-4 w-4 text-[#8a6204]" />}
              {notice.text}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <main className="flex-1 p-5 lg:p-8">
          {!canAccess(activeModule) ? (
            <div className="border border-[#d6dde5] bg-white p-8 text-sm text-[#425263]">
              You do not have permission to access this module. Contact the owner (
              {data.settings.founder}) to adjust your assigned permissions.
            </div>
          ) : (
            <>
              {activeModule === 'overview' && (
                <div className="space-y-6">
                  {userIsOwner && dataSource === 'defaults' && (
                    <div className="flex flex-wrap items-center justify-between gap-4 border border-[#bc8808]/50 bg-white p-6">
                      <div className="flex items-start gap-3">
                        <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#8a6204]" aria-hidden="true" />
                        <div>
                          <h2 className="font-display text-lg text-[#071a2e]">
                            Initialize Official Brief in Firestore
                          </h2>
                          <p className="mt-1 max-w-[60ch] text-xs text-[#425263]">
                            Save the verified GK Language Academy identity, four
                            English levels, Abel Mulugeta profile, 2025 &amp; Founders’
                            Batch milestones, and starter FAQs into Cloud Firestore.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={syncing}
                        onClick={() => void handleSeedFirestore()}
                        className="shrink-0 bg-[#bc8808] px-5 py-2.5 text-sm font-semibold text-[#020c18] hover:bg-[#d4a017] disabled:opacity-50"
                      >
                        Initialize Firestore Data
                      </button>
                    </div>
                  )}

                  <OverviewModule
                    data={data}
                    onSelectModule={setActiveModule}
                    canAccess={canAccess}
                  />
                </div>
              )}

              {activeModule === 'announcements' && (
                <AnnouncementsModule
                  items={data.announcements}
                  onUpsert={(item, isEdit) =>
                    void runCloudMutation(
                      () => upsertItemInDb('announcements', item),
                      (prev) => ({
                        ...prev,
                        announcements: isEdit
                          ? prev.announcements.map((x) => (x.id === item.id ? item : x))
                          : [item, ...prev.announcements],
                      }),
                      isEdit ? 'Updated' : 'Created',
                      'announcements',
                      `${isEdit ? 'Updated' : 'Created'} announcement "${item.title}"`
                    )
                  }
                  onDelete={(item) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('announcements', item.id),
                      (prev) => ({
                        ...prev,
                        announcements: prev.announcements.filter((x) => x.id !== item.id),
                      }),
                      'Deleted',
                      'announcements',
                      `Deleted announcement "${item.title}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                  onNotify={notify}
                />
              )}

              {activeModule === 'events' && (
                <EventsModule
                  items={data.events}
                  onUpsert={(item, isEdit) =>
                    void runCloudMutation(
                      () => upsertItemInDb('events', item),
                      (prev) => ({
                        ...prev,
                        events: isEdit
                          ? prev.events.map((x) => (x.id === item.id ? item : x))
                          : [item, ...prev.events],
                      }),
                      isEdit ? 'Updated' : 'Created',
                      'events',
                      `${isEdit ? 'Updated' : 'Added'} event "${item.title}"`
                    )
                  }
                  onDelete={(item) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('events', item.id),
                      (prev) => ({
                        ...prev,
                        events: prev.events.filter((x) => x.id !== item.id),
                      }),
                      'Deleted',
                      'events',
                      `Deleted event "${item.title}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                />
              )}

              {activeModule === 'courses' && (
                <CoursesModule
                  items={data.courses}
                  onUpsert={(item, isEdit) =>
                    void runCloudMutation(
                      () => upsertItemInDb('courses', item),
                      (prev) => ({
                        ...prev,
                        courses: isEdit
                          ? prev.courses.map((x) => (x.id === item.id ? item : x))
                          : [...prev.courses, item],
                      }),
                      isEdit ? 'Updated' : 'Created',
                      'courses',
                      `${isEdit ? 'Updated' : 'Added'} course "${item.title}"`
                    )
                  }
                  onDelete={(item) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('courses', item.id),
                      (prev) => ({
                        ...prev,
                        courses: prev.courses.filter((x) => x.id !== item.id),
                      }),
                      'Deleted',
                      'courses',
                      `Removed course "${item.title}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                  onNotify={notify}
                />
              )}

              {activeModule === 'gallery' && (
                <GalleryModule
                  items={data.gallery}
                  onAdd={(item) =>
                    void runCloudMutation(
                      () => upsertItemInDb('gallery', item),
                      (prev) => ({ ...prev, gallery: [item, ...prev.gallery] }),
                      'Uploaded',
                      'gallery',
                      `Added ${item.type} "${item.title}"`
                    )
                  }
                  onDelete={(item) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('gallery', item.id),
                      (prev) => ({
                        ...prev,
                        gallery: prev.gallery.filter((x) => x.id !== item.id),
                      }),
                      'Deleted',
                      'gallery',
                      `Deleted gallery item "${item.title}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                  onNotify={notify}
                />
              )}

              {activeModule === 'testimonials' && (
                <TestimonialsModule
                  items={data.testimonials}
                  onUpsert={(item, action, detail) =>
                    void runCloudMutation(
                      () => upsertItemInDb('testimonials', item),
                      (prev) => {
                        const exists = prev.testimonials.some((x) => x.id === item.id);
                        return {
                          ...prev,
                          testimonials: exists
                            ? prev.testimonials.map((x) => (x.id === item.id ? item : x))
                            : [item, ...prev.testimonials],
                        };
                      },
                      action,
                      'testimonials',
                      detail
                    )
                  }
                  onDelete={(item) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('testimonials', item.id),
                      (prev) => ({
                        ...prev,
                        testimonials: prev.testimonials.filter((x) => x.id !== item.id),
                      }),
                      'Deleted',
                      'testimonials',
                      `Deleted testimonial from "${item.authorName}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                />
              )}

              {activeModule === 'faqs' && (
                <FaqsModule
                  items={data.faqs}
                  onUpsert={(item) =>
                    void runCloudMutation(
                      () => upsertItemInDb('faqs', item),
                      (prev) => {
                        const exists = prev.faqs.some((x) => x.id === item.id);
                        return {
                          ...prev,
                          faqs: exists
                            ? prev.faqs.map((x) => (x.id === item.id ? item : x))
                            : [...prev.faqs, item],
                        };
                      },
                      'Saved',
                      'faqs',
                      `Saved FAQ "${item.question}"`
                    )
                  }
                  onSwap={async (a, b) => {
                    onSetData((prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((x) =>
                        x.id === a.id ? a : x.id === b.id ? b : x
                      ),
                    }));
                    try {
                      await Promise.all([
                        upsertItemInDb('faqs', a),
                        upsertItemInDb('faqs', b),
                      ]);
                      await recordLog('Reordered', 'faqs', 'Reordered FAQ items');
                      notify('FAQ order saved.');
                    } catch {
                      notify('FAQ order updated locally.', 'err');
                    }
                  }}
                  onDelete={(item) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('faqs', item.id),
                      (prev) => ({
                        ...prev,
                        faqs: prev.faqs.filter((x) => x.id !== item.id),
                      }),
                      'Deleted',
                      'faqs',
                      `Deleted FAQ "${item.question}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                />
              )}

              {activeModule === 'messages' && (
                <MessagesModule
                  items={data.messages}
                  onUpdateFlags={(id, flags, label) =>
                    void runCloudMutation(
                      () => updateContactMessageFlagsInDb(id, flags),
                      (prev) => ({
                        ...prev,
                        messages: prev.messages.map((m) =>
                          m.id === id ? { ...m, ...flags } : m
                        ),
                      }),
                      'Updated',
                      'messages',
                      label
                    )
                  }
                  onDelete={(id, name) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('contact_messages', id),
                      (prev) => ({
                        ...prev,
                        messages: prev.messages.filter((m) => m.id !== id),
                      }),
                      'Deleted',
                      'messages',
                      `Deleted inquiry from ${name}`
                    )
                  }
                  onConfirm={setConfirmAction}
                />
              )}

              {activeModule === 'team' && (
                <TeamModule
                  items={data.team}
                  onAdd={(member) =>
                    void runCloudMutation(
                      () => upsertItemInDb('team', member),
                      (prev) => ({ ...prev, team: [...prev.team, member] }),
                      'Created',
                      'team',
                      `Added team profile "${member.name}"`
                    )
                  }
                  onDelete={(member) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('team', member.id),
                      (prev) => ({
                        ...prev,
                        team: prev.team.filter((x) => x.id !== member.id),
                      }),
                      'Deleted',
                      'team',
                      `Removed team profile "${member.name}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                  onNotify={notify}
                />
              )}

              {activeModule === 'history' && (
                <MilestonesModule
                  items={data.milestones}
                  onAdd={(ms) =>
                    void runCloudMutation(
                      () => upsertItemInDb('milestones', ms),
                      (prev) => ({ ...prev, milestones: [...prev.milestones, ms] }),
                      'Created',
                      'history',
                      `Added milestone "${ms.title}"`
                    )
                  }
                  onDelete={(ms) =>
                    void runCloudMutation(
                      () => deleteItemFromDb('milestones', ms.id),
                      (prev) => ({
                        ...prev,
                        milestones: prev.milestones.filter((x) => x.id !== ms.id),
                      }),
                      'Deleted',
                      'history',
                      `Removed milestone "${ms.title}"`
                    )
                  }
                  onConfirm={setConfirmAction}
                />
              )}

              {activeModule === 'vision' && (
                <VisionModule
                  content={data.visionMission}
                  onSave={(next) =>
                    void runCloudMutation(
                      () => saveVisionToDb(next),
                      (prev) => ({ ...prev, visionMission: next }),
                      'Updated',
                      'vision',
                      'Vision and mission updated.'
                    )
                  }
                />
              )}

              {activeModule === 'settings' && (
                <SettingsModule
                  data={data}
                  isOwner={userIsOwner}
                  onSave={(next) =>
                    void runCloudMutation(
                      () => saveSettingsToDb(next),
                      (prev) => ({ ...prev, settings: next }),
                      'Updated',
                      'settings',
                      'Academy settings updated.'
                    )
                  }
                  onImport={(imported) => {
                    onSetData(() => imported);
                    notify('Backup imported into current view.');
                  }}
                  onReset={() =>
                    setConfirmAction({
                      title: 'Reset local view to official defaults?',
                      description:
                        'This restores the official GK Language Academy brief locally in this browser. Cloud Firestore records remain intact until edited.',
                      onConfirm: () => {
                        onResetDefaults();
                        notify('Reset local view to official defaults.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activeModule === 'staff' && (
                <StaffModule
                  admins={data.admins}
                  onUpsert={(u, action, detail) =>
                    void runCloudMutation(
                      () => upsertStaffUserInDb(u),
                      (prev) => {
                        const key = emailToStaffKey(u.email);
                        const exists = prev.admins.some(
                          (x) => emailToStaffKey(x.email) === key
                        );
                        return {
                          ...prev,
                          admins: exists
                            ? prev.admins.map((x) =>
                                emailToStaffKey(x.email) === key ? { ...u, id: key } : x
                              )
                            : [...prev.admins, { ...u, id: key }],
                        };
                      },
                      action,
                      'staff',
                      detail
                    )
                  }
                  onDelete={(u) => {
                    const key = emailToStaffKey(u.email);
                    void runCloudMutation(
                      () => deleteItemFromDb('staff_users', key),
                      (prev) => ({
                        ...prev,
                        admins: prev.admins.filter(
                          (x) => emailToStaffKey(x.email) !== key
                        ),
                      }),
                      'Deleted',
                      'staff',
                      `Removed staff access for "${u.name}"`
                    );
                  }}
                  onConfirm={setConfirmAction}
                  onNotify={notify}
                />
              )}

              {activeModule === 'logs' && (
                <div className="border border-[#d6dde5] bg-white">
                  <div className="border-b border-[#d6dde5] px-6 py-4">
                    <h2 className="font-display text-lg text-[#071a2e]">
                      Administrative Activity Log
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#d6dde5] bg-[#f4f6f8] text-xs text-[#5d6e80]">
                        <tr>
                          <th className="px-5 py-3 font-medium">Time</th>
                          <th className="px-5 py-3 font-medium">Actor</th>
                          <th className="px-5 py-3 font-medium">Module</th>
                          <th className="px-5 py-3 font-medium">Detail</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#d6dde5]">
                        {data.logs.map((entry) => (
                          <tr key={entry.id}>
                            <td className="whitespace-nowrap px-5 py-3 tabular-nums text-xs text-[#5d6e80]">
                              {new Date(entry.timestamp).toLocaleString()}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3 font-medium text-[#0c1b2a]">
                              {entry.actorName}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3 text-xs text-[#425263]">
                              {entry.module}
                            </td>
                            <td className="px-5 py-3 text-[#425263]">
                              {entry.action}: {entry.detail}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#d6dde5] bg-white p-6 shadow-xl">
            <h2 className="font-display text-xl text-[#071a2e]">
              {confirmAction.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#425263]">
              {confirmAction.description}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="border border-[#bcc7d4] px-4 py-2 text-sm font-medium text-[#0c1b2a]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
                className="bg-[#991b1b] px-4 py-2 text-sm font-medium text-white hover:bg-[#7f1d1d]"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- SUB-MODULES ---------- */

function OverviewModule({
  data,
  onSelectModule,
  canAccess,
}: {
  data: AcademyStoreData;
  onSelectModule: (m: AdminModuleId) => void;
  canAccess: (m: AdminModuleId) => boolean;
}) {
  const stats: { label: string; value: number; target: AdminModuleId }[] = [
    {
      label: 'Published announcements',
      value: data.announcements.filter((a) => a.status === 'published').length,
      target: 'announcements',
    },
    {
      label: 'Active programs',
      value: data.courses.filter((c) => c.status !== 'archived').length,
      target: 'courses',
    },
    {
      label: 'Upcoming events',
      value: data.events.filter((e) => e.status === 'upcoming').length,
      target: 'events',
    },
    { label: 'Gallery items', value: data.gallery.length, target: 'gallery' },
    {
      label: 'Approved testimonials',
      value: data.testimonials.filter((t) => t.status === 'approved').length,
      target: 'testimonials',
    },
    {
      label: 'Unread messages',
      value: data.messages.filter((m) => !m.isRead && !m.isArchived).length,
      target: 'messages',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            disabled={!canAccess(s.target)}
            onClick={() => onSelectModule(s.target)}
            className="border border-[#d6dde5] bg-white p-6 text-left transition-colors hover:border-[#071a2e] disabled:opacity-60"
          >
            <p className="text-xs text-[#5d6e80]">{s.label}</p>
            <p className="mt-2 font-display text-3xl tabular-nums text-[#071a2e]">
              {s.value}
            </p>
          </button>
        ))}
      </div>

      <div className="border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">Recent Activity</h2>
        <ul className="mt-4 divide-y divide-[#d6dde5] text-sm">
          {data.logs.slice(0, 6).map((l) => (
            <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
              <span>
                <strong className="text-[#071a2e]">{l.actorName}</strong>{' '}
                <span className="text-[#425263]">
                  — {l.action}: {l.detail}
                </span>
              </span>
              <span className="tabular-nums text-xs text-[#5d6e80]">
                {new Date(l.timestamp).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AnnouncementsModule({
  items,
  onUpsert,
  onDelete,
  onConfirm,
  onNotify,
}: {
  items: AnnouncementItem[];
  onUpsert: (item: AnnouncementItem, isEdit: boolean) => void;
  onDelete: (item: AnnouncementItem) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
  onNotify: (t: string, type?: 'ok' | 'err') => void;
}) {
  const emptyForm: Omit<AnnouncementItem, 'id'> = {
    title: '',
    category: 'General',
    summary: '',
    body: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    expiresAt: '',
    isPinned: false,
    isImportant: false,
    status: 'published',
    posterUrl: '',
  };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handlePoster = async (file: File) => {
    try {
      const url = await readAndCompressImage(file);
      setForm((p) => ({ ...p, posterUrl: url }));
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', 'err');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      onNotify('Announcement title is required.', 'err');
      return;
    }
    const item: AnnouncementItem = {
      ...form,
      id: editingId ?? createId('ann'),
      title: form.title.trim(),
      category: form.category.trim() || 'General',
      summary: form.summary.trim(),
      body: form.body.trim(),
    };
    onUpsert(item, Boolean(editingId));
    setForm(emptyForm);
    setEditingId(null);
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">
          {editingId ? 'Edit Announcement' : 'Publish Announcement'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Announcement title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Category (e.g. Notice, Academic, Event)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={form.publishedAt}
            onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
            aria-label="Publish date"
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={form.expiresAt || ''}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            aria-label="Expiration date (optional)"
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <input
          type="text"
          placeholder="Short summary for homepage preview"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          placeholder="Full announcement body"
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <select
            value={form.status}
            onChange={(e) =>
              setForm({
                ...form,
                status: e.target.value as AnnouncementItem['status'],
              })
            }
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
            />
            Pin to top
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isImportant}
              onChange={(e) => setForm({ ...form, isImportant: e.target.checked })}
            />
            Show on Homepage Banner
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#bcc7d4] px-3 py-1.5 text-xs font-medium hover:bg-[#eaeef2]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {form.posterUrl ? 'Change poster' : 'Upload poster'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handlePoster(f);
              }}
            />
          </label>
        </div>
        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="bg-[#071a2e] px-5 py-2.5 text-sm font-semibold text-white"
          >
            {editingId ? 'Update Announcement' : 'Save Announcement'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="border border-[#bcc7d4] px-4 py-2.5 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="border border-[#d6dde5] bg-white">
        <div className="border-b border-[#d6dde5] px-6 py-4 text-sm font-semibold text-[#071a2e]">
          All Announcements ({items.length})
        </div>
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[#5d6e80]">No announcements created yet.</p>
        ) : (
          <ul className="divide-y divide-[#d6dde5]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div>
                  <p className="font-medium text-[#0c1b2a]">{item.title}</p>
                  <p className="text-xs text-[#5d6e80]">
                    {formatDisplayDate(item.publishedAt)} · {item.category} ·{' '}
                    {item.status}
                    {item.isImportant ? ' · Homepage Banner' : ''}
                    {item.expiresAt ? ` · Expires ${item.expiresAt}` : ''}
                  </p>
                </div>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setForm({
                        title: item.title,
                        category: item.category,
                        summary: item.summary,
                        body: item.body,
                        publishedAt: item.publishedAt,
                        expiresAt: item.expiresAt || '',
                        isPinned: item.isPinned,
                        isImportant: item.isImportant,
                        status: item.status,
                        posterUrl: item.posterUrl || '',
                      });
                    }}
                    className="border border-[#bcc7d4] px-3 py-1.5 font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfirm({
                        title: 'Delete announcement?',
                        description: `Remove "${item.title}" permanently from the website?`,
                        onConfirm: () => onDelete(item),
                      })
                    }
                    className="border border-[#991b1b]/40 px-3 py-1.5 text-[#991b1b]"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function EventsModule({
  items,
  onUpsert,
  onDelete,
  onConfirm,
}: {
  items: EventItem[];
  onUpsert: (item: EventItem, isEdit: boolean) => void;
  onDelete: (item: EventItem) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
}) {
  const empty = {
    title: '',
    date: new Date().toISOString().slice(0, 10),
    time: '',
    venue: 'Oborra, Bale, Oromia, Ethiopia',
    description: '',
    status: 'upcoming' as EventStatus,
  };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onUpsert(
      { ...form, id: editingId ?? createId('ev'), title: form.title.trim() },
      Boolean(editingId)
    );
    setForm(empty);
    setEditingId(null);
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">
          {editingId ? 'Edit Event' : 'Add Event'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Event title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Time (optional)"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Venue"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Event description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as EventStatus })
            }
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          >
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="archived">Archived</option>
          </select>
          <button
            type="submit"
            className="bg-[#071a2e] px-5 py-2 text-sm font-semibold text-white"
          >
            {editingId ? 'Update Event' : 'Save Event'}
          </button>
        </div>
      </form>

      <div className="border border-[#d6dde5] bg-white">
        <div className="border-b border-[#d6dde5] px-6 py-4 text-sm font-semibold text-[#071a2e]">
          Events ({items.length})
        </div>
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[#5d6e80]">No events added yet.</p>
        ) : (
          <ul className="divide-y divide-[#d6dde5]">
            {items.map((ev) => (
              <li
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div>
                  <p className="font-medium text-[#0c1b2a]">{ev.title}</p>
                  <p className="text-xs text-[#5d6e80]">
                    {formatDisplayDate(ev.date)} · {ev.status}
                    {ev.venue ? ` · ${ev.venue}` : ''}
                  </p>
                </div>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(ev.id);
                      setForm({
                        title: ev.title,
                        date: ev.date,
                        time: ev.time,
                        venue: ev.venue,
                        description: ev.description,
                        status: ev.status,
                      });
                    }}
                    className="border border-[#bcc7d4] px-3 py-1.5"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfirm({
                        title: 'Delete event?',
                        description: `Remove "${ev.title}" from the events calendar?`,
                        onConfirm: () => onDelete(ev),
                      })
                    }
                    className="border border-[#991b1b]/40 px-3 py-1.5 text-[#991b1b]"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function CoursesModule({
  items,
  onUpsert,
  onDelete,
  onConfirm,
  onNotify,
}: {
  items: CourseItem[];
  onUpsert: (item: CourseItem, isEdit: boolean) => void;
  onDelete: (item: CourseItem) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
  onNotify: (t: string, type?: 'ok' | 'err') => void;
}) {
  const empty: Omit<CourseItem, 'id' | 'order'> = {
    title: '',
    levelKey: 'beginner',
    shortDescription: '',
    targetLearners: '',
    curriculum: '',
    duration: '',
    schedule: '',
    imageUrl: '',
    status: 'published',
  };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleImage = async (file: File) => {
    try {
      const url = await readAndCompressImage(file);
      setForm((p) => ({ ...p, imageUrl: url }));
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', 'err');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const existing = items.find((c) => c.id === editingId);
    onUpsert(
      {
        ...form,
        id: editingId ?? createId('course'),
        order: existing?.order ?? items.length + 1,
        title: form.title.trim(),
      },
      Boolean(editingId)
    );
    setForm(empty);
    setEditingId(null);
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">
          {editingId ? 'Edit Course' : 'Add Course'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Course name"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <select
            value={form.levelKey}
            onChange={(e) =>
              setForm({ ...form, levelKey: e.target.value as CourseLevelKey })
            }
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          >
            <option value="beginner">Level I — Beginner Motif</option>
            <option value="intermediate">Level II — Intermediate Motif</option>
            <option value="lower-senior">Level III — Lower Senior Motif</option>
            <option value="upper-senior">Level IV — Upper Senior Motif</option>
          </select>
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as CourseStatus })
            }
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          >
            <option value="published">Published</option>
            <option value="closed">Closed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <textarea
          rows={2}
          placeholder="Short description"
          value={form.shortDescription}
          onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Target learners (leave blank if unconfirmed)"
            value={form.targetLearners}
            onChange={(e) => setForm({ ...form, targetLearners: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Curriculum summary (leave blank if unconfirmed)"
            value={form.curriculum}
            onChange={(e) => setForm({ ...form, curriculum: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Duration (only when officially supplied)"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Schedule (only when officially supplied)"
            value={form.schedule}
            onChange={(e) => setForm({ ...form, schedule: e.target.value })}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#bcc7d4] px-3 py-2 text-xs font-medium hover:bg-[#eaeef2]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {form.imageUrl ? 'Replace course photo' : 'Upload official photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImage(f);
              }}
            />
          </label>
          <button
            type="submit"
            className="bg-[#071a2e] px-5 py-2 text-sm font-semibold text-white"
          >
            {editingId ? 'Update Course' : 'Add Course'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
        {items.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
            <div>
              <p className="font-medium text-[#0c1b2a]">{c.title}</p>
              <p className="text-xs text-[#5d6e80]">
                {c.status} · Duration: {c.duration || 'Not yet published'} · Schedule:{' '}
                {c.schedule || 'Not yet published'}
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setEditingId(c.id);
                  setForm({
                    title: c.title,
                    levelKey: c.levelKey,
                    shortDescription: c.shortDescription,
                    targetLearners: c.targetLearners,
                    curriculum: c.curriculum,
                    duration: c.duration,
                    schedule: c.schedule,
                    imageUrl: c.imageUrl || '',
                    status: c.status,
                  });
                }}
                className="border border-[#bcc7d4] px-3 py-1.5"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() =>
                  onConfirm({
                    title: 'Remove course?',
                    description: `Delete "${c.title}" from the course catalog?`,
                    onConfirm: () => onDelete(c),
                  })
                }
                className="border border-[#991b1b]/40 px-3 py-1.5 text-[#991b1b]"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryModule({
  items,
  onAdd,
  onDelete,
  onConfirm,
  onNotify,
}: {
  items: GalleryItem[];
  onAdd: (item: GalleryItem) => void;
  onDelete: (item: GalleryItem) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
  onNotify: (t: string, type?: 'ok' | 'err') => void;
}) {
  const [type, setType] = useState<'photo' | 'video'>('photo');
  const [album, setAlbum] = useState('Founders’ Batch');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [altText, setAltText] = useState('');
  const [url, setUrl] = useState('');
  const [consent, setConsent] = useState(false);

  const handleFile = async (file: File) => {
    try {
      const dataUrl = await readAndCompressImage(file);
      setUrl(dataUrl);
      onNotify('Image compressed and ready for Firestore.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', 'err');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) {
      onNotify('Title and media file/URL are required.', 'err');
      return;
    }
    if (!isSafeUrl(url)) {
      onNotify('Please provide a valid https:// media URL or uploaded photo.', 'err');
      return;
    }
    if (!consent) {
      onNotify('Confirm permission for identifiable individuals before publishing.', 'err');
      return;
    }
    onAdd({
      id: createId('media'),
      type,
      album: album.trim() || 'Academy',
      title: title.trim(),
      caption: caption.trim(),
      altText: altText.trim() || title.trim(),
      url: url.trim(),
      permissionConfirmed: true,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setCaption('');
    setAltText('');
    setUrl('');
    setConsent(false);
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">Add Official Photo or Video</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'photo' | 'video')}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          >
            <option value="photo">Photo</option>
            <option value="video">Video (YouTube / MP4 URL)</option>
          </select>
          <input
            type="text"
            placeholder="Album (e.g. Classrooms, Founders' Batch)"
            value={album}
            onChange={(e) => setAlbum(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Media title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Caption (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Descriptive alt text (accessibility)"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        {type === 'photo' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 border border-[#bcc7d4] px-4 py-2 text-sm hover:bg-[#eaeef2]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              Choose JPEG / PNG / WebP (max 5 MB)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                }}
              />
            </label>
            {url && <span className="text-xs font-medium text-[#8a6204]">Photo ready</span>}
          </div>
        ) : (
          <input
            type="url"
            placeholder="https://youtube.com/watch?v=... or direct MP4 URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        )}
        <label className="flex items-start gap-2.5 text-xs text-[#425263]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            I confirm this media is genuine GK Language Academy content and appropriate
            permission has been obtained for any identifiable students (especially
            minors).
          </span>
        </label>
        <button
          type="submit"
          className="bg-[#071a2e] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Publish to Gallery
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="border border-[#d6dde5] bg-white p-4">
            {item.type === 'photo' ? (
              <img
                src={item.url}
                alt={item.altText}
                referrerPolicy="no-referrer"
                className="mb-3 aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="mb-3 flex aspect-[4/3] items-center justify-center bg-[#071a2e] text-xs text-[#e7be4d]">
                Video Link
              </div>
            )}
            <p className="text-xs text-[#5d6e80]">{item.album}</p>
            <p className="font-medium text-[#0c1b2a]">{item.title}</p>
            <button
              type="button"
              onClick={() =>
                onConfirm({
                  title: 'Delete media item?',
                  description: `Remove "${item.title}" from the public gallery?`,
                  onConfirm: () => onDelete(item),
                })
              }
              className="mt-3 inline-flex items-center gap-1 text-xs text-[#991b1b] hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function TestimonialsModule({
  items,
  onUpsert,
  onDelete,
  onConfirm,
}: {
  items: TestimonialItem[];
  onUpsert: (item: TestimonialItem, action: string, detail: string) => void;
  onDelete: (item: TestimonialItem) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
}) {
  const [authorName, setAuthorName] = useState('');
  const [context, setContext] = useState('');
  const [quote, setQuote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !quote.trim()) return;
    onUpsert(
      {
        id: createId('test'),
        authorName: authorName.trim(),
        context: context.trim(),
        quote: quote.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      'Created',
      `Added testimonial from "${authorName.trim()}"`
    );
    setAuthorName('');
    setContext('');
    setQuote('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">Add Verified Student Testimonial</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Student full name"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Batch or level (e.g. Founders' Batch)"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={3}
          required
          placeholder="Verified student reflection"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="bg-[#071a2e] px-5 py-2 text-sm font-semibold text-white"
        >
          Add as Pending Review
        </button>
      </form>

      <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[#5d6e80]">No testimonials submitted yet.</p>
        ) : (
          items.map((t) => (
            <div key={t.id} className="space-y-3 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-[#0c1b2a]">
                  {t.authorName}
                  {t.context ? ` · ${t.context}` : ''}
                </p>
                <span className="text-xs font-semibold capitalize text-[#8a6204]">
                  {t.status}
                </span>
              </div>
              <p className="text-sm text-[#425263]">“{t.quote}”</p>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    onUpsert(
                      { ...t, status: 'approved' },
                      'Approved',
                      `Approved testimonial from "${t.authorName}"`
                    )
                  }
                  className="bg-[#071a2e] px-3 py-1.5 font-medium text-white"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpsert(
                      { ...t, status: 'rejected' },
                      'Rejected',
                      `Rejected testimonial from "${t.authorName}"`
                    )
                  }
                  className="border border-[#bcc7d4] px-3 py-1.5"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onConfirm({
                      title: 'Delete testimonial?',
                      description: `Delete testimonial from "${t.authorName}"?`,
                      onConfirm: () => onDelete(t),
                    })
                  }
                  className="border border-[#991b1b]/40 px-3 py-1.5 text-[#991b1b]"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function FaqsModule({
  items,
  onUpsert,
  onSwap,
  onDelete,
  onConfirm,
}: {
  items: FaqItem[];
  onUpsert: (item: FaqItem) => void;
  onSwap: (a: FaqItem, b: FaqItem) => void;
  onDelete: (item: FaqItem) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
}) {
  const [category, setCategory] = useState('Programs');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const sorted = [...items].sort((a, b) => a.order - b.order);

  const move = (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const a = { ...sorted[idx], order: sorted[swapIdx].order };
    const b = { ...sorted[swapIdx], order: sorted[idx].order };
    onSwap(a, b);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    onUpsert({
      id: createId('faq'),
      category: category.trim() || 'General',
      question: question.trim(),
      answer: answer.trim(),
      order: sorted.length + 1,
    });
    setQuestion('');
    setAnswer('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">Add FAQ</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm sm:col-span-2"
          />
        </div>
        <textarea
          rows={3}
          required
          placeholder="Official answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="bg-[#071a2e] px-5 py-2 text-sm font-semibold text-white"
        >
          Add Question
        </button>
      </form>

      <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
        {sorted.map((f, idx) => (
          <div key={f.id} className="flex items-start justify-between gap-4 p-5">
            <div>
              <p className="text-xs text-[#5d6e80]">{f.category}</p>
              <p className="font-medium text-[#0c1b2a]">{f.question}</p>
              <p className="mt-1 text-sm text-[#425263]">{f.answer}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Move up"
                onClick={() => move(idx, -1)}
                className="border border-[#bcc7d4] p-1.5"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => move(idx, 1)}
                className="border border-[#bcc7d4] p-1.5"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onConfirm({
                    title: 'Delete FAQ?',
                    description: `Remove "${f.question}"?`,
                    onConfirm: () => onDelete(f),
                  })
                }
                className="border border-[#991b1b]/40 p-1.5 text-[#991b1b]"
                aria-label="Delete FAQ"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessagesModule({
  items,
  onUpdateFlags,
  onDelete,
  onConfirm,
}: {
  items: AcademyStoreData['messages'];
  onUpdateFlags: (
    id: string,
    flags: { isRead?: boolean; isArchived?: boolean },
    label: string
  ) => void;
  onDelete: (id: string, name: string) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
}) {
  return (
    <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
      {items.length === 0 ? (
        <p className="p-8 text-sm text-[#5d6e80]">
          No contact inquiries received yet. Submissions from the public Contact page
          will appear here.
        </p>
      ) : (
        items.map((m) => (
          <div key={m.id} className={`space-y-2 p-6 ${m.isRead ? '' : 'bg-[#eaeef2]/50'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-[#071a2e]">
                {m.subject}{' '}
                {!m.isRead && (
                  <span className="ml-2 text-xs font-semibold text-[#8a6204]">Unread</span>
                )}
              </p>
              <span className="tabular-nums text-xs text-[#5d6e80]">
                {new Date(m.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-[#425263]">
              {m.name} · {m.email}
              {m.phone ? ` · ${m.phone}` : ''}
            </p>
            <p className="text-sm leading-relaxed text-[#0c1b2a]">{m.message}</p>
            <div className="flex gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  onUpdateFlags(
                    m.id,
                    { isRead: !m.isRead },
                    `Marked message from ${m.name} as ${m.isRead ? 'unread' : 'read'}`
                  )
                }
                className="border border-[#bcc7d4] px-3 py-1.5"
              >
                {m.isRead ? 'Mark Unread' : 'Mark Read'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateFlags(
                    m.id,
                    { isArchived: !m.isArchived },
                    `${m.isArchived ? 'Restored' : 'Archived'} message from ${m.name}`
                  )
                }
                className="border border-[#bcc7d4] px-3 py-1.5"
              >
                {m.isArchived ? 'Unarchive' : 'Archive'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onConfirm({
                    title: 'Delete message?',
                    description: `Delete inquiry from ${m.name}?`,
                    onConfirm: () => onDelete(m.id, m.name),
                  })
                }
                className="border border-[#991b1b]/40 px-3 py-1.5 text-[#991b1b]"
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function TeamModule({
  items,
  onAdd,
  onDelete,
  onConfirm,
  onNotify,
}: {
  items: StaffMember[];
  onAdd: (member: StaffMember) => void;
  onDelete: (member: StaffMember) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
  onNotify: (t: string, type?: 'ok' | 'err') => void;
}) {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [role, setRole] = useState('');
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  const handlePhoto = async (file: File) => {
    try {
      const url = await readAndCompressImage(file, 600);
      setPhotoUrl(url);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', 'err');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !position.trim()) return;
    onAdd({
      id: createId('staff'),
      name: name.trim(),
      position: position.trim(),
      role: role.trim() || 'Authorized staff',
      bio: bio.trim(),
      photoUrl: photoUrl || undefined,
      order: items.length + 1,
    });
    setName('');
    setPosition('');
    setRole('');
    setBio('');
    setPhotoUrl('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">Add Authorized Staff Profile</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Role summary"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Short approved biography"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#bcc7d4] px-3 py-2 text-xs font-medium">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {photoUrl ? 'Change portrait' : 'Upload approved photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handlePhoto(f);
              }}
            />
          </label>
          <button
            type="submit"
            className="bg-[#071a2e] px-5 py-2 text-sm font-semibold text-white"
          >
            Add Team Member
          </button>
        </div>
      </form>

      <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
        {items.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-4 px-6 py-4">
            <div>
              <p className="font-medium text-[#0c1b2a]">{m.name}</p>
              <p className="text-xs text-[#5d6e80]">
                {m.position} · {m.role}
              </p>
            </div>
            {!m.isFounder && (
              <button
                type="button"
                onClick={() =>
                  onConfirm({
                    title: 'Remove team member?',
                    description: `Remove "${m.name}" from the public team page?`,
                    onConfirm: () => onDelete(m),
                  })
                }
                className="border border-[#991b1b]/40 px-3 py-1.5 text-xs text-[#991b1b]"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function MilestonesModule({
  items,
  onAdd,
  onDelete,
  onConfirm,
}: {
  items: MilestoneItem[];
  onAdd: (ms: MilestoneItem) => void;
  onDelete: (ms: MilestoneItem) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
}) {
  const [dateLabel, setDateLabel] = useState('');
  const [title, setTitle] = useState('');
  const [highlight, setHighlight] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateLabel.trim() || !title.trim()) return;
    onAdd({
      id: createId('ms'),
      dateLabel: dateLabel.trim(),
      title: title.trim(),
      highlight: highlight.trim() || undefined,
      description: description.trim(),
      order: items.length + 1,
    });
    setDateLabel('');
    setTitle('');
    setHighlight('');
    setDescription('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">Add History Milestone or Graduation</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Date (e.g. September 2026)"
            value={dateLabel}
            onChange={(e) => setDateLabel(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Milestone title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Highlight label (optional)"
            value={highlight}
            onChange={(e) => setHighlight(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <textarea
          rows={2}
          required
          placeholder="Verified milestone description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="bg-[#071a2e] px-5 py-2 text-sm font-semibold text-white"
        >
          Add Milestone
        </button>
      </form>

      <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
        {items.map((m) => (
          <div key={m.id} className="flex items-start justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold text-[#8a6204]">
                {m.dateLabel}
                {m.highlight ? ` · ${m.highlight}` : ''}
              </p>
              <p className="font-medium text-[#0c1b2a]">{m.title}</p>
              <p className="mt-1 text-sm text-[#425263]">{m.description}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onConfirm({
                  title: 'Remove milestone?',
                  description: `Remove "${m.title}" from the timeline?`,
                  onConfirm: () => onDelete(m),
                })
              }
              className="border border-[#991b1b]/40 px-3 py-1.5 text-xs text-[#991b1b]"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function VisionModule({
  content,
  onSave,
}: {
  content: AcademyStoreData['visionMission'];
  onSave: (next: AcademyStoreData['visionMission']) => void;
}) {
  const [vision, setVision] = useState(content.vision);
  const [mission, setMission] = useState(content.mission);
  const [objectives, setObjectives] = useState(content.objectives.join('\n'));
  const [coreValues, setCoreValues] = useState(content.coreValues.join('\n'));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      vision: vision.trim(),
      mission: mission.trim(),
      objectives: objectives
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      coreValues: coreValues
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 border border-[#d6dde5] bg-white p-6">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
          Official Vision Statement
        </label>
        <textarea
          rows={3}
          value={vision}
          onChange={(e) => setVision(e.target.value)}
          placeholder="Leave blank until the official statement is approved."
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
          Official Mission Statement
        </label>
        <textarea
          rows={3}
          value={mission}
          onChange={(e) => setMission(e.target.value)}
          placeholder="Leave blank until the official statement is approved."
          className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
            Objectives (one per line)
          </label>
          <textarea
            rows={4}
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
            className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
            Core Values (one per line)
          </label>
          <textarea
            rows={4}
            value={coreValues}
            onChange={(e) => setCoreValues(e.target.value)}
            className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        className="bg-[#071a2e] px-5 py-2.5 text-sm font-semibold text-white"
      >
        Save Vision &amp; Mission
      </button>
    </form>
  );
}

function SettingsModule({
  data,
  isOwner,
  onSave,
  onImport,
  onReset,
  onNotify,
}: {
  data: AcademyStoreData;
  isOwner: boolean;
  onSave: (next: AcademyStoreData['settings']) => void;
  onImport: (next: AcademyStoreData) => void;
  onReset: () => void;
  onNotify: (t: string, type?: 'ok' | 'err') => void;
}) {
  const [form, setForm] = useState(data.settings);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gk-language-academy-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup exported as JSON.');
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AcademyStoreData;
        if (!parsed.settings || !Array.isArray(parsed.courses)) {
          throw new Error('Invalid backup structure.');
        }
        onImport(parsed);
      } catch {
        onNotify('Invalid JSON backup file.', 'err');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
        className="space-y-4 border border-[#d6dde5] bg-white p-6"
      >
        <h2 className="font-display text-lg text-[#071a2e]">Official Academy Settings</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Academy Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Motto</label>
            <input
              type="text"
              value={form.motto}
              onChange={(e) => setForm({ ...form, motto: e.target.value })}
              className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Telegram Handle</label>
            <input
              type="text"
              value={form.telegramHandle}
              onChange={(e) => setForm({ ...form, telegramHandle: e.target.value })}
              className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Google Maps Link</label>
            <input
              type="url"
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#5d6e80]">Homepage Introduction</label>
          <textarea
            rows={2}
            value={form.homepageIntro}
            onChange={(e) => setForm({ ...form, homepageIntro: e.target.value })}
            className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#5d6e80]">About Introduction</label>
          <textarea
            rows={2}
            value={form.aboutIntro}
            onChange={(e) => setForm({ ...form, aboutIntro: e.target.value })}
            className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="bg-[#071a2e] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Save Settings
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#d6dde5] bg-white p-6">
        <div className="space-y-1">
          <h3 className="font-display text-lg text-[#071a2e]">Data Backup</h3>
          <p className="text-xs text-[#5d6e80]">
            Export or restore website content snapshots as JSON.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 border border-[#071a2e] px-4 py-2 text-xs font-medium text-[#071a2e]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>
          {isOwner && (
            <>
              <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#bcc7d4] px-4 py-2 text-xs font-medium">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Import JSON
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importJson(f);
                  }}
                />
              </label>
              <button
                type="button"
                onClick={onReset}
                className="border border-[#991b1b]/40 px-4 py-2 text-xs font-medium text-[#991b1b]"
              >
                Reset Local View
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StaffModule({
  admins,
  onUpsert,
  onDelete,
  onConfirm,
  onNotify,
}: {
  admins: AdminUser[];
  onUpsert: (u: AdminUser, action: string, detail: string) => void;
  onDelete: (u: AdminUser) => void;
  onConfirm: (c: { title: string; description: string; onConfirm: () => void }) => void;
  onNotify: (t: string, type?: 'ok' | 'err') => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPerms, setSelectedPerms] = useState<AdminPermission[]>([
    'announcements',
    'events',
    'gallery',
  ]);

  const togglePerm = (perm: AdminPermission) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      onNotify('Provide a valid name and Google email address.', 'err');
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    onUpsert(
      {
        id: emailToStaffKey(cleanEmail),
        name: name.trim(),
        email: cleanEmail,
        role: 'staff',
        permissions: selectedPerms,
        active: true,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      'Authorized',
      `Authorized Google account "${cleanEmail}"`
    );
    setName('');
    setEmail('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleCreate} className="space-y-4 border border-[#d6dde5] bg-white p-6">
        <h2 className="font-display text-lg text-[#071a2e]">
          Authorize Staff Google Account
        </h2>
        <p className="text-xs text-[#5d6e80]">
          Staff members sign in with Google using the exact email below and can access
          only the modules selected.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Staff Google email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-[#bcc7d4] bg-[#f4f6f8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-[#5d6e80]">
            Assigned Module Permissions
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {ALL_ADMIN_PERMISSIONS.filter((p) => p.id !== 'staff' && p.id !== 'logs').map(
              (perm) => (
                <label key={perm.id} className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={selectedPerms.includes(perm.id)}
                    onChange={() => togglePerm(perm.id)}
                  />
                  {perm.label}
                </label>
              )
            )}
          </div>
        </div>
        <button
          type="submit"
          className="bg-[#071a2e] px-5 py-2 text-sm font-semibold text-white"
        >
          Authorize Staff Account
        </button>
      </form>

      <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
        {admins.length === 0 ? (
          <p className="p-6 text-sm text-[#5d6e80]">
            No additional staff Google accounts authorized yet. Owner accounts
            (`eyobdegefaw1424@gmail.com` and `gklanguages1st@gmail.com`) always hold
            full administrative access.
          </p>
        ) : (
          admins.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-medium text-[#0c1b2a]">
                  {u.name} ·{' '}
                  <span className="text-xs font-semibold uppercase text-[#8a6204]">
                    {u.role}
                  </span>
                  {!u.active && (
                    <span className="ml-2 text-xs text-[#991b1b]">(Deactivated)</span>
                  )}
                </p>
                <p className="text-xs text-[#5d6e80]">
                  {u.email} ·{' '}
                  {u.role === 'owner'
                    ? 'Full administrative access'
                    : `${u.permissions.join(', ') || 'No modules assigned'}`}
                </p>
              </div>
              {u.role !== 'owner' && (
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      onUpsert(
                        { ...u, active: !u.active },
                        'Updated',
                        `${u.active ? 'Deactivated' : 'Activated'} staff account "${u.name}"`
                      )
                    }
                    className="border border-[#bcc7d4] px-3 py-1.5"
                  >
                    {u.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfirm({
                        title: 'Remove staff access?',
                        description: `Revoke Firestore permissions for "${u.email}"?`,
                        onConfirm: () => onDelete(u),
                      })
                    }
                    className="border border-[#991b1b]/40 px-3 py-1.5 text-[#991b1b]"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
