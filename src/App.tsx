import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { X } from 'lucide-react';
import type {
  AcademyStoreData,
  AnnouncementItem,
  ContactMessage,
  PageId,
} from './types/academy';
import {
  formatDisplayDate,
  loadAcademyData,
  resetAcademyData,
  saveAcademyData,
} from './lib/storage';
import { auth, testConnection } from './lib/firebase';
import {
  loadPublicAcademyData,
  submitContactMessageToDb,
} from './lib/firestoreStore';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './components/HomePage';
import {
  AboutPage,
  ContactPage,
  CoursesPage,
  EventsAnnouncementsPage,
  FaqPage,
  GalleryPage,
  HistoryPage,
  TeamPage,
  TestimonialsPage,
  VisionMissionPage,
} from './components/PublicPages';
import { AdminDashboard } from './components/AdminDashboard';

const VALID_PAGES: PageId[] = [
  'home',
  'about',
  'vision',
  'courses',
  'team',
  'history',
  'events',
  'gallery',
  'testimonials',
  'faq',
  'contact',
  'admin',
];

const PAGE_TITLES: Record<PageId, string> = {
  home: 'GK Language Academy | English Academy in Oborra, Bale, Ethiopia',
  about: 'About Us — GK Language Academy, Oborra, Bale',
  vision: 'Vision and Mission — GK Language Academy, Oborra, Bale',
  courses: 'English Courses — GK Language Academy, Oborra, Bale',
  team: 'Our Team — GK Language Academy, Oborra, Bale',
  history: 'Achievements and History — GK Language Academy, Oborra, Bale',
  events: 'Events and Announcements — GK Language Academy, Oborra, Bale',
  gallery: 'Photo and Video Gallery — GK Language Academy, Oborra, Bale',
  testimonials: 'Student Testimonials — GK Language Academy, Oborra, Bale',
  faq: 'Frequently Asked Questions — GK Language Academy, Oborra, Bale',
  contact: 'Contact and Location — GK Language Academy, Oborra, Bale, Ethiopia',
  admin: 'Admin Portal — GK Language Academy',
};

function readPageFromHash(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [data, setData] = useState<AcademyStoreData>(() => loadAcademyData());
  const [dataSource, setDataSource] = useState<'firestore' | 'defaults'>('defaults');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageId>(() => readPageFromHash());
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementItem | null>(null);

  // Startup Firebase connectivity check & auth readiness gate
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshPublic = useCallback(async () => {
    const result = await loadPublicAcademyData();
    setDataSource(result.source);
    if (result.hasRemoteRecords) {
      setData((prev) => ({
        ...result.data,
        messages: prev.messages,
        admins: prev.admins,
        logs: prev.logs,
      }));
    }
  }, []);

  // Load published public records from Firestore on startup
  useEffect(() => {
    void refreshPublic();
  }, [refreshPublic]);

  // Keep a local cache snapshot so the public site remains fast and resilient
  useEffect(() => {
    saveAcademyData(data);
  }, [data]);

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage];
  }, [currentPage]);

  useEffect(() => {
    const onHashChange = () => setCurrentPage(readPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page: PageId) => {
    setCurrentPage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateData = (updater: (prev: AcademyStoreData) => AcademyStoreData) => {
    setData((prev) => updater(prev));
  };

  const handleResetDefaults = () => {
    setData(resetAcademyData());
  };

  const handleContactSubmit = (msg: ContactMessage) => {
    handleUpdateData((prev) => ({
      ...prev,
      messages: [msg, ...prev.messages],
      logs: [
        {
          id: `log-msg-${Date.now()}`,
          actorName: 'Visitor',
          action: 'Submitted inquiry',
          module: 'messages',
          detail: `${msg.name} — ${msg.subject}`,
          timestamp: new Date().toISOString(),
        },
        ...prev.logs,
      ].slice(0, 120),
    }));
    // Persist directly to Cloud Firestore contact_messages (write-only for public visitors)
    void submitContactMessageToDb(msg).catch(() => {
      console.warn('Firestore contact submission awaiting deployed rules; stored locally.');
    });
  };

  const bannerAnnouncement = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return (
      data.announcements
        .filter(
          (a) =>
            a.status === 'published' &&
            a.isImportant &&
            (!a.expiresAt || a.expiresAt >= today)
        )
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0] ?? null
    );
  }, [data.announcements]);

  if (currentPage === 'admin') {
    return (
      <AdminDashboard
        data={data}
        firebaseUser={firebaseUser}
        authReady={authReady}
        dataSource={dataSource}
        onSetData={handleUpdateData}
        onRefreshPublic={refreshPublic}
        onResetDefaults={handleResetDefaults}
        onBackToSite={() => navigate('home')}
      />
    );
  }

  return (
    <PublicLayout
      currentPage={currentPage}
      onNavigate={navigate}
      settings={data.settings}
      bannerAnnouncement={bannerAnnouncement}
      onOpenAnnouncement={setSelectedAnnouncement}
    >
      {currentPage === 'home' && (
        <HomePage
          data={data}
          onNavigate={navigate}
          onOpenAnnouncement={setSelectedAnnouncement}
        />
      )}
      {currentPage === 'about' && <AboutPage data={data} onNavigate={navigate} />}
      {currentPage === 'vision' && (
        <VisionMissionPage data={data} onNavigate={navigate} />
      )}
      {currentPage === 'courses' && <CoursesPage data={data} onNavigate={navigate} />}
      {currentPage === 'team' && <TeamPage data={data} onNavigate={navigate} />}
      {currentPage === 'history' && <HistoryPage data={data} />}
      {currentPage === 'events' && (
        <EventsAnnouncementsPage
          data={data}
          onOpenAnnouncement={setSelectedAnnouncement}
        />
      )}
      {currentPage === 'gallery' && <GalleryPage data={data} />}
      {currentPage === 'testimonials' && <TestimonialsPage data={data} />}
      {currentPage === 'faq' && <FaqPage data={data} />}
      {currentPage === 'contact' && (
        <ContactPage data={data} onSubmitMessage={handleContactSubmit} />
      )}

      {/* Announcement Detail Modal */}
      {selectedAnnouncement && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedAnnouncement(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white text-[#0c1b2a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#d6dde5] px-6 py-4">
              <div>
                <p className="text-xs text-[#5d6e80]">
                  {formatDisplayDate(selectedAnnouncement.publishedAt)} ·{' '}
                  {selectedAnnouncement.category}
                  {selectedAnnouncement.isImportant ? ' · Important' : ''}
                </p>
                <h2 className="mt-1 font-display text-2xl text-[#071a2e]">
                  {selectedAnnouncement.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close announcement"
                onClick={() => setSelectedAnnouncement(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center hover:bg-[#eaeef2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {selectedAnnouncement.posterUrl && (
              <img
                src={selectedAnnouncement.posterUrl}
                alt={selectedAnnouncement.title}
                referrerPolicy="no-referrer"
                className="w-full object-cover"
              />
            )}
            <div className="space-y-4 p-6">
              {selectedAnnouncement.summary && (
                <p className="text-base font-medium text-[#071a2e]">
                  {selectedAnnouncement.summary}
                </p>
              )}
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#425263]">
                {selectedAnnouncement.body || selectedAnnouncement.summary}
              </p>
              {selectedAnnouncement.expiresAt && (
                <p className="border-t border-[#d6dde5] pt-3 text-xs text-[#5d6e80]">
                  Active through {formatDisplayDate(selectedAnnouncement.expiresAt)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
