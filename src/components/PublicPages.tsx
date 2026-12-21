import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  List,
  Mail,
  MapPin,
  Minus,
  Phone,
  Play,
  Plus,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  AcademyStoreData,
  AnnouncementItem,
  ContactMessage,
  GalleryItem,
  PageId,
} from '../types/academy';
import {
  createId,
  formatDisplayDate,
  getVideoEmbedUrl,
} from '../lib/storage';
import { CourseEmblem } from './CourseEmblem';
import { LogoMark } from './LogoMark';

interface PageHeaderProps {
  kicker: string;
  title: string;
  description?: string;
}

function PageHeader({ kicker, title, description }: PageHeaderProps) {
  return (
    <section className="border-b border-[#bc8808]/35 bg-[#071a2e] text-white">
      <div className="mx-auto max-w-[1200px] px-6 py-14 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#e7be4d]">
          {kicker}
        </p>
        <h1 className="mt-2 font-display text-3xl font-normal tracking-tight text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-white/80">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}

/* ---------------- 2. ABOUT US ---------------- */
export function AboutPage({
  data,
  onNavigate,
}: {
  data: AcademyStoreData;
  onNavigate: (page: PageId) => void;
}) {
  const { settings } = data;
  return (
    <div>
      <PageHeader
        kicker="About Us"
        title={settings.name}
        description={settings.motto}
      />

      <section className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h2 className="font-display text-2xl text-[#071a2e] sm:text-3xl">
              Institutional Overview
            </h2>
            <p className="max-w-[64ch] text-base leading-relaxed text-[#425263]">
              {settings.aboutIntro}
            </p>
            <p className="max-w-[64ch] text-[15px] leading-relaxed text-[#425263]">
              This official website serves students, parents, prospective learners,
              and visitors with verified institutional information. Only confirmed
              academy facts, programs, staff records, and approved announcements are
              published here.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('vision')}
                className="bg-[#071a2e] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d2744]"
              >
                Vision and Mission
              </button>
              <button
                type="button"
                onClick={() => onNavigate('team')}
                className="border border-[#071a2e] px-5 py-2.5 text-sm font-medium text-[#071a2e] hover:bg-white"
              >
                Our Team
              </button>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="border border-[#bcc7d4] px-5 py-2.5 text-sm font-medium text-[#071a2e] hover:bg-white"
              >
                Achievements &amp; History
              </button>
            </div>
          </div>

          <aside className="space-y-6 border border-[#d6dde5] bg-white p-8 lg:col-span-5">
            <div className="flex items-center gap-4">
              <LogoMark src={settings.logoUrl} size="md" />
              <div>
                <p className="font-display text-lg font-semibold text-[#071a2e]">
                  {settings.name}
                </p>
                <p className="text-xs text-[#8a6204]">{settings.motto}</p>
              </div>
            </div>

            <dl className="divide-y divide-[#d6dde5] border-y border-[#d6dde5] text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#5d6e80]">Founder</dt>
                <dd className="text-right font-medium text-[#0c1b2a]">
                  {settings.founder}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#5d6e80]">Established</dt>
                <dd className="tabular-nums font-medium text-[#0c1b2a]">
                  {settings.establishedYear}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#5d6e80]">Location</dt>
                <dd className="text-right font-medium text-[#0c1b2a]">
                  {settings.location}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#5d6e80]">Primary Language</dt>
                <dd className="font-medium text-[#0c1b2a]">
                  {settings.primaryLanguage}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </div>
  );
}

/* ---------------- 3. VISION AND MISSION ---------------- */
export function VisionMissionPage({
  data,
  onNavigate,
}: {
  data: AcademyStoreData;
  onNavigate: (page: PageId) => void;
}) {
  const vm = data.visionMission;
  return (
    <div>
      <PageHeader
        kicker="Direction"
        title="Vision and Mission"
        description="Official institutional statements published and maintained by GK Language Academy leadership."
      />

      <section className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="border border-[#d6dde5] bg-white p-8">
            <h2 className="font-display text-2xl text-[#071a2e]">Our Vision</h2>
            {vm.vision.trim() ? (
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#425263]">
                {vm.vision}
              </p>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-[#5d6e80]">
                Official vision statement pending publication. Authorized
                administrators can add the approved statement inside the Admin Portal
                under Vision &amp; Mission.
              </p>
            )}
          </div>

          <div className="border border-[#d6dde5] bg-white p-8">
            <h2 className="font-display text-2xl text-[#071a2e]">Our Mission</h2>
            {vm.mission.trim() ? (
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#425263]">
                {vm.mission}
              </p>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-[#5d6e80]">
                Official mission statement pending publication. Authorized
                administrators can add the approved statement inside the Admin Portal
                under Vision &amp; Mission.
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className="border border-[#d6dde5] bg-white p-8">
            <h3 className="font-display text-xl text-[#071a2e]">Objectives</h3>
            {vm.objectives.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#425263]">
                {vm.objectives.map((obj, idx) => (
                  <li key={`${idx}-${obj}`} className="flex gap-3">
                    <span className="tabular-nums font-semibold text-[#8a6204]">
                      0{idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[#5d6e80]">
                Institutional objectives have not yet been published.
              </p>
            )}
          </div>

          <div className="border border-[#d6dde5] bg-white p-8">
            <h3 className="font-display text-xl text-[#071a2e]">Core Values</h3>
            {vm.coreValues.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#425263]">
                {vm.coreValues.map((val, idx) => (
                  <li key={`${idx}-${val}`} className="flex gap-3">
                    <span className="text-[#8a6204]" aria-hidden="true">
                      –
                    </span>
                    <span>{val}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[#5d6e80]">
                Core values have not yet been published.
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#d6dde5] pt-6 text-sm text-[#5d6e80]">
          <p>
            Motto: <span className="font-medium text-[#071a2e]">{data.settings.motto}</span>
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="font-semibold text-[#8a6204] hover:underline"
          >
            Edit in Admin Portal
          </button>
        </div>
      </section>
    </div>
  );
}

/* ---------------- 4. COURSES ---------------- */
export function CoursesPage({
  data,
  onNavigate,
}: {
  data: AcademyStoreData;
  onNavigate: (page: PageId) => void;
}) {
  const courses = data.courses
    .filter((c) => c.status !== 'archived')
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHeader
        kicker="Programs & Courses"
        title="English Learning Levels"
        description="Four progressive English levels offered at GK Language Academy. Curriculum details, durations, and schedules are listed only when officially supplied."
      />

      <section className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8">
        {courses.length === 0 ? (
          <div className="border border-dashed border-[#bcc7d4] bg-white p-10 text-center text-sm text-[#425263]">
            No courses are currently published.
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {courses.map((course, idx) => (
              <article
                key={course.id}
                className="flex flex-col border border-[#d6dde5] bg-white"
              >
                {course.imageUrl ? (
                  <img
                    src={course.imageUrl}
                    alt={`${course.title} English program`}
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                ) : (
                  <CourseEmblem levelKey={course.levelKey} />
                )}

                <div className="flex flex-1 flex-col gap-5 p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5d6e80]">
                      <span className="tabular-nums">Level 0{idx + 1} · English</span>
                      <span>
                        {course.status === 'closed'
                          ? 'Enrollment Closed'
                          : 'Published'}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl text-[#071a2e]">
                      {course.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#425263]">
                      {course.shortDescription}
                    </p>
                  </div>

                  <dl className="divide-y divide-[#d6dde5] border-y border-[#d6dde5] text-sm">
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="shrink-0 text-[#5d6e80]">Target learners</dt>
                      <dd className="text-right text-[#0c1b2a]">
                        {course.targetLearners || 'Pending official update'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="shrink-0 text-[#5d6e80]">Curriculum</dt>
                      <dd className="text-right text-[#0c1b2a]">
                        {course.curriculum || 'To be announced officially'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="shrink-0 text-[#5d6e80]">Duration</dt>
                      <dd className="text-right text-[#0c1b2a]">
                        {course.duration || 'To be announced officially'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="shrink-0 text-[#5d6e80]">Schedule</dt>
                      <dd className="text-right text-[#0c1b2a]">
                        {course.schedule || 'To be announced officially'}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto flex items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-[#5d6e80]">
                      Registration is handled directly with the academy.
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#8a6204] hover:underline"
                    >
                      Inquire
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------------- 5. OUR TEAM ---------------- */
export function TeamPage({
  data,
  onNavigate,
}: {
  data: AcademyStoreData;
  onNavigate: (page: PageId) => void;
}) {
  const members = [...data.team].sort((a, b) => a.order - b.order);
  return (
    <div>
      <PageHeader
        kicker="Leadership & Staff"
        title="Our Team"
        description="Confirmed academy leadership. Additional authorized staff profiles can be published through the Admin Portal."
      />

      <section className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => {
            const initials = member.name
              .split(/\s+/)
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();
            return (
              <article
                key={member.id}
                className="flex flex-col border border-[#d6dde5] bg-white p-7"
              >
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={`${member.name}, ${member.position}`}
                    referrerPolicy="no-referrer"
                    className="mb-5 h-28 w-28 object-cover"
                  />
                ) : (
                  <div
                    className="mb-5 flex h-24 w-24 items-center justify-center bg-[#071a2e] font-display text-2xl text-[#e7be4d]"
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                )}

                <p className="text-xs text-[#8a6204]">
                  {member.isFounder ? 'Founder · Academy Leadership' : member.role}
                </p>
                <h2 className="mt-1 font-display text-2xl text-[#071a2e]">
                  {member.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#0c1b2a]">
                  {member.position}
                </p>
                {member.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-[#425263]">
                    {member.bio}
                  </p>
                )}
              </article>
            );
          })}

          {/* Honest expansion slot for future authorized staff */}
          <div className="flex flex-col justify-between border border-dashed border-[#bcc7d4] bg-[#eaeef2]/50 p-7">
            <div>
              <h2 className="font-display text-xl text-[#071a2e]">
                Additional Staff Profiles
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#425263]">
                No other staff profiles are listed yet. Authorized teachers and
                administrators can be added from the Admin Portal once officially
                approved.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="mt-6 self-start text-xs font-semibold text-[#8a6204] hover:underline"
            >
              Manage team in Admin Portal
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------- 6. ACHIEVEMENTS AND HISTORY ---------------- */
export function HistoryPage({ data }: { data: AcademyStoreData }) {
  const milestones = [...data.milestones].sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHeader
        kicker="Achievements & History"
        title="Our Journey"
        description="Verified milestones in the history of GK Language Academy."
      />

      <section className="mx-auto max-w-[920px] px-6 py-16 lg:px-8">
        <ol className="relative space-y-10 border-l border-[#bc8808]/60 pl-8 sm:pl-12">
          {milestones.map((m) => (
            <li key={m.id} className="relative">
              <span
                className="absolute -left-[37px] top-1.5 h-3 w-3 bg-[#bc8808] ring-4 ring-[#f4f6f8] sm:-left-[53px]"
                aria-hidden="true"
              />
              <div className="border border-[#d6dde5] bg-white p-7 sm:p-8">
                <p className="text-sm font-semibold tabular-nums text-[#8a6204]">
                  {m.dateLabel}
                  {m.highlight ? ` · ${m.highlight}` : ''}
                </p>
                <h2 className="mt-2 font-display text-2xl text-[#071a2e] sm:text-3xl">
                  {m.title}
                </h2>
                <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[#425263]">
                  {m.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ---------------- 7. EVENTS AND ANNOUNCEMENTS ---------------- */
export function EventsAnnouncementsPage({
  data,
  onOpenAnnouncement,
}: {
  data: AcademyStoreData;
  onOpenAnnouncement: (item: AnnouncementItem) => void;
}) {
  const [tab, setTab] = useState<'announcements' | 'events-list' | 'events-calendar'>(
    'announcements'
  );
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const today = new Date().toISOString().slice(0, 10);

  const publishedAnnouncements = useMemo(() => {
    return data.announcements
      .filter((a) => a.status === 'published' && (!a.expiresAt || a.expiresAt >= today))
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.publishedAt.localeCompare(a.publishedAt);
      });
  }, [data.announcements, today]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    publishedAnnouncements.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [publishedAnnouncements]);

  const filteredAnnouncements = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedAnnouncements.filter((a) => {
      const catOk = categoryFilter === 'All' || a.category === categoryFilter;
      const textOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.body.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [publishedAnnouncements, search, categoryFilter]);

  const visibleEvents = useMemo(
    () =>
      data.events
        .filter((e) => e.status !== 'archived')
        .sort((a, b) => a.date.localeCompare(b.date)),
    [data.events]
  );

  const upcomingEvents = visibleEvents.filter((e) => e.status === 'upcoming');
  const completedEvents = visibleEvents.filter((e) => e.status === 'completed');

  // Build calendar cells
  const daysInMonth = new Date(calMonth.year, calMonth.month + 1, 0).getDate();
  const firstWeekday = new Date(calMonth.year, calMonth.month, 1).getDay();
  const monthLabel = new Date(calMonth.year, calMonth.month, 1).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  const shiftMonth = (delta: number) => {
    setCalMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  return (
    <div>
      <PageHeader
        kicker="News & Schedule"
        title="Events and Announcements"
        description="Official notices, important updates, upcoming programs, and academy calendar."
      />

      <section className="mx-auto max-w-[1200px] px-6 py-14 lg:px-8">
        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Events and announcements views"
          className="inline-flex flex-wrap gap-1 bg-[#eaeef2] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'announcements'}
            onClick={() => setTab('announcements')}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === 'announcements'
                ? 'bg-white text-[#071a2e] shadow-xs'
                : 'text-[#425263] hover:text-[#071a2e]'
            }`}
          >
            Announcements
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'events-list'}
            onClick={() => setTab('events-list')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === 'events-list'
                ? 'bg-white text-[#071a2e] shadow-xs'
                : 'text-[#425263] hover:text-[#071a2e]'
            }`}
          >
            <List className="h-4 w-4" aria-hidden="true" />
            Events List
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'events-calendar'}
            onClick={() => setTab('events-calendar')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === 'events-calendar'
                ? 'bg-white text-[#071a2e] shadow-xs'
                : 'text-[#425263] hover:text-[#071a2e]'
            }`}
          >
            <CalendarIcon className="h-4 w-4" aria-hidden="true" />
            Events Calendar
          </button>
        </div>

        {/* Announcements Tab */}
        {tab === 'announcements' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6e80]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search announcements..."
                  aria-label="Search announcements"
                  className="w-full border border-[#bcc7d4] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0c1b2a]"
                />
              </div>
              {categories.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                        categoryFilter === cat
                          ? 'bg-[#071a2e] text-white'
                          : 'bg-[#eaeef2] text-[#425263] hover:text-[#071a2e]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredAnnouncements.length === 0 ? (
              <div className="border border-dashed border-[#bcc7d4] bg-white p-10 text-center text-sm text-[#425263]">
                {publishedAnnouncements.length === 0
                  ? 'No official announcements have been published yet. Administrators can publish notices from the Admin Portal.'
                  : 'No announcements match your search criteria.'}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filteredAnnouncements.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col border border-[#d6dde5] bg-white"
                  >
                    {item.posterUrl && (
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    )}
                    <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5d6e80]">
                          <span className="tabular-nums">
                            {formatDisplayDate(item.publishedAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          {item.isPinned && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#8a6204]">
                                Pinned
                              </span>
                            </>
                          )}
                          {item.isImportant && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#071a2e]">
                                Important
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-2 font-display text-2xl text-[#071a2e]">
                          {item.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#425263]">
                          {item.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenAnnouncement(item)}
                        className="self-start text-sm font-semibold text-[#8a6204] hover:underline"
                      >
                        Read Full Announcement
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Events List Tab */}
        {tab === 'events-list' && (
          <div className="mt-8 space-y-10">
            <div>
              <h2 className="mb-4 font-display text-2xl text-[#071a2e]">
                Upcoming Events
              </h2>
              {upcomingEvents.length === 0 ? (
                <div className="border border-dashed border-[#bcc7d4] bg-white p-8 text-sm text-[#425263]">
                  No upcoming events are listed yet.
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {upcomingEvents.map((ev) => (
                    <article key={ev.id} className="border border-[#d6dde5] bg-white p-6">
                      <p className="text-xs font-semibold tabular-nums text-[#8a6204]">
                        {formatDisplayDate(ev.date)}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </p>
                      <h3 className="mt-2 font-display text-xl text-[#071a2e]">
                        {ev.title}
                      </h3>
                      {ev.venue && (
                        <p className="mt-1 text-xs text-[#5d6e80]">{ev.venue}</p>
                      )}
                      <p className="mt-3 text-sm leading-relaxed text-[#425263]">
                        {ev.description}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {completedEvents.length > 0 && (
              <div>
                <h2 className="mb-4 font-display text-2xl text-[#071a2e]">
                  Completed Events
                </h2>
                <div className="divide-y divide-[#d6dde5] border border-[#d6dde5] bg-white">
                  {completedEvents.map((ev) => (
                    <div key={ev.id} className="p-6">
                      <p className="text-xs tabular-nums text-[#5d6e80]">
                        {formatDisplayDate(ev.date)} · Completed
                        {ev.venue ? ` · ${ev.venue}` : ''}
                      </p>
                      <h3 className="mt-1 font-display text-lg text-[#071a2e]">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#425263]">{ev.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Events Calendar Tab */}
        {tab === 'events-calendar' && (
          <div className="mt-8 border border-[#d6dde5] bg-white p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl text-[#071a2e]">{monthLabel}</h2>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-10 w-10 items-center justify-center border border-[#d6dde5] text-[#071a2e] hover:bg-[#eaeef2]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="flex h-10 w-10 items-center justify-center border border-[#d6dde5] text-[#071a2e] hover:bg-[#eaeef2]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 border-t border-l border-[#d6dde5] text-xs">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div
                  key={d}
                  className="border-r border-b border-[#d6dde5] bg-[#eaeef2] py-2 text-center font-semibold text-[#425263]"
                >
                  {d}
                </div>
              ))}
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="min-h-[84px] border-r border-b border-[#d6dde5] bg-[#f4f6f8]/60"
                />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const iso = `${calMonth.year}-${String(calMonth.month + 1).padStart(
                  2,
                  '0'
                )}-${String(dayNum).padStart(2, '0')}`;
                const dayEvents = visibleEvents.filter((e) => e.date === iso);
                return (
                  <div
                    key={iso}
                    className="min-h-[84px] border-r border-b border-[#d6dde5] p-1.5"
                  >
                    <span className="tabular-nums text-[11px] font-medium text-[#5d6e80]">
                      {dayNum}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="truncate bg-[#071a2e] px-1.5 py-0.5 text-[10px] font-medium text-white"
                          title={`${ev.title}${ev.time ? ` (${ev.time})` : ''}`}
                        >
                          {ev.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------------- 8. PHOTO AND VIDEO GALLERY ---------------- */
export function GalleryPage({ data }: { data: AcademyStoreData }) {
  const [typeFilter, setTypeFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [albumFilter, setAlbumFilter] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const albums = useMemo(() => {
    const s = new Set<string>(['All']);
    data.gallery.forEach((g) => {
      if (g.album) s.add(g.album);
    });
    return Array.from(s);
  }, [data.gallery]);

  const filtered = data.gallery.filter((g) => {
    const typeOk = typeFilter === 'all' || g.type === typeFilter;
    const albumOk = albumFilter === 'All' || g.album === albumFilter;
    return typeOk && albumOk;
  });

  return (
    <div>
      <PageHeader
        kicker="Media Archive"
        title="Photo and Video Gallery"
        description="Official photographs and videos of GK Language Academy, classrooms, and Founders’ Batch milestones."
      />

      <section className="mx-auto max-w-[1200px] px-6 py-14 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 border border-[#d6dde5] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2.5 text-xs text-[#425263]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#8a6204]" aria-hidden="true" />
            <span>
              Student privacy notice: Identifiable student photographs require
              appropriate permission prior to publication.
            </span>
          </p>

          <div className="flex shrink-0 flex-wrap gap-1 bg-[#eaeef2] p-1">
            {(['all', 'photo', 'video'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium capitalize ${
                  typeFilter === t
                    ? 'bg-white text-[#071a2e] shadow-xs'
                    : 'text-[#425263]'
                }`}
              >
                {t === 'all' ? 'All Media' : `${t}s`}
              </button>
            ))}
          </div>
        </div>

        {albums.length > 1 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {albums.map((album) => (
              <button
                key={album}
                type="button"
                onClick={() => setAlbumFilter(album)}
                className={`px-3 py-1.5 text-xs font-medium ${
                  albumFilter === album
                    ? 'bg-[#071a2e] text-white'
                    : 'bg-[#eaeef2] text-[#425263]'
                }`}
              >
                {album}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="border border-dashed border-[#bcc7d4] bg-white p-12 text-center">
            <h2 className="font-display text-2xl text-[#071a2e]">
              Official Media Library Ready
            </h2>
            <p className="mx-auto mt-3 max-w-[54ch] text-sm leading-relaxed text-[#425263]">
              Genuine academy photographs (classrooms, learning activities, and The
              Founders’ Batch ceremony) have not yet been uploaded. Administrators can
              upload approved photos and video links directly from the Admin Portal.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group overflow-hidden border border-[#d6dde5] bg-white text-left"
              >
                {item.type === 'photo' ? (
                  <img
                    src={item.url}
                    alt={item.altText || item.title}
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center bg-[#071a2e] text-[#e7be4d]">
                    <Play className="mb-2 h-8 w-8" aria-hidden="true" />
                    <span className="text-xs font-medium">Play Video</span>
                  </div>
                )}
                <div className="p-4">
                  <p className="text-xs text-[#5d6e80]">{item.album}</p>
                  <h3 className="mt-1 font-display text-lg text-[#071a2e]">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="mt-1 text-xs text-[#425263]">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-4xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#d6dde5] px-5 py-3">
              <div>
                <p className="text-xs text-[#5d6e80]">{lightboxItem.album}</p>
                <h2 className="font-display text-lg text-[#071a2e]">
                  {lightboxItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close viewer"
                className="flex h-10 w-10 items-center justify-center hover:bg-[#eaeef2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-black">
              {lightboxItem.type === 'photo' ? (
                <img
                  src={lightboxItem.url}
                  alt={lightboxItem.altText || lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-full object-contain"
                />
              ) : getVideoEmbedUrl(lightboxItem.url) ? (
                <iframe
                  src={getVideoEmbedUrl(lightboxItem.url) || ''}
                  title={lightboxItem.title}
                  className="aspect-video w-full"
                  allowFullScreen
                />
              ) : (
                <video
                  src={lightboxItem.url}
                  controls
                  className="max-h-[70vh] w-full"
                />
              )}
            </div>
            {lightboxItem.caption && (
              <p className="p-5 text-sm text-[#425263]">{lightboxItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 9. STUDENT TESTIMONIALS ---------------- */
export function TestimonialsPage({ data }: { data: AcademyStoreData }) {
  const approved = data.testimonials.filter((t) => t.status === 'approved');
  return (
    <div>
      <PageHeader
        kicker="Student Voices"
        title="Student Testimonials"
        description="Only genuine reflections approved by GK Language Academy administration appear on this page."
      />

      <section className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8">
        {approved.length === 0 ? (
          <div className="border border-dashed border-[#bcc7d4] bg-white p-12 text-center">
            <h2 className="font-display text-2xl text-[#071a2e]">
              No Approved Testimonials Yet
            </h2>
            <p className="mx-auto mt-3 max-w-[52ch] text-sm leading-relaxed text-[#425263]">
              We do not publish fabricated reviews. Once verified student testimonials
              are added and approved in the Admin Portal, they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {approved.map((item) => (
              <figure
                key={item.id}
                className="flex flex-col justify-between gap-6 border border-[#d6dde5] bg-white p-7"
              >
                <blockquote className="font-display text-lg leading-relaxed text-[#071a2e]">
                  “{item.quote}”
                </blockquote>
                <figcaption className="border-t border-[#d6dde5] pt-4 text-sm">
                  <span className="block font-semibold text-[#071a2e]">
                    {item.authorName}
                  </span>
                  {item.context && (
                    <span className="block text-xs text-[#5d6e80]">
                      {item.context}
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------------- 10. FAQ ---------------- */
export function FaqPage({ data }: { data: AcademyStoreData }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState<string | null>(data.faqs[0]?.id ?? null);

  const sortedFaqs = useMemo(
    () => [...data.faqs].sort((a, b) => a.order - b.order),
    [data.faqs]
  );

  const categories = useMemo(() => {
    const s = new Set<string>(['All']);
    sortedFaqs.forEach((f) => {
      if (f.category) s.add(f.category);
    });
    return Array.from(s);
  }, [sortedFaqs]);

  const filtered = sortedFaqs.filter((f) => {
    const q = search.trim().toLowerCase();
    const catOk = category === 'All' || f.category === category;
    const textOk =
      !q ||
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q);
    return catOk && textOk;
  });

  return (
    <div>
      <PageHeader
        kicker="Help & Information"
        title="Frequently Asked Questions"
        description="Straightforward answers based on verified GK Language Academy information."
      />

      <section className="mx-auto max-w-[920px] px-6 py-16 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6e80]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search FAQs"
              className="w-full border border-[#bcc7d4] bg-white py-2.5 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium ${
                  category === cat
                    ? 'bg-[#071a2e] text-white'
                    : 'bg-[#eaeef2] text-[#425263]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="border border-dashed border-[#bcc7d4] bg-white p-8 text-center text-sm text-[#425263]">
            No questions match your search.
          </div>
        ) : (
          <div className="divide-y divide-[#d6dde5] border-y border-[#d6dde5] bg-white">
            {filtered.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#f4f6f8]/60"
                  >
                    <div>
                      <span className="block text-xs text-[#5d6e80]">
                        {faq.category}
                      </span>
                      <span className="mt-1 block font-display text-lg text-[#071a2e]">
                        {faq.question}
                      </span>
                    </div>
                    <span className="shrink-0 text-[#071a2e]" aria-hidden="true">
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm leading-relaxed text-[#425263]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------------- 11. CONTACT AND LOCATION ---------------- */
export function ContactPage({
  data,
  onSubmitMessage,
}: {
  data: AcademyStoreData;
  onSubmitMessage: (msg: ContactMessage) => void;
}) {
  const { settings } = data;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please enter a brief message (at least 10 characters).';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmitMessage({
      id: createId('msg'),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim() || 'General Inquiry',
      message: message.trim(),
      createdAt: new Date().toISOString(),
      isRead: false,
      isArchived: false,
    });
    setSent(true);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('General Inquiry');
    setMessage('');
  };

  return (
    <div>
      <PageHeader
        kicker="Contact & Location"
        title="Find Us & Get in Touch"
        description="Official contact details and location for GK Language Academy in Oborra, Bale, Oromia, Ethiopia."
      />

      <section className="mx-auto max-w-[1200px] px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Official contact details & Find Us map */}
          <div className="space-y-8 lg:col-span-5">
            <div className="space-y-5 border border-[#d6dde5] bg-white p-7">
              <h2 className="font-display text-2xl text-[#071a2e]">Find Us</h2>
              <p className="flex items-start gap-3 text-sm leading-relaxed text-[#425263]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6204]" aria-hidden="true" />
                <span>{settings.location}</span>
              </p>
              <div className="space-y-3 border-t border-[#d6dde5] pt-5 text-sm">
                <a
                  href={`tel:${settings.phone}`}
                  className="flex items-center gap-3 text-[#0c1b2a] hover:text-[#8a6204]"
                >
                  <Phone className="h-4 w-4 text-[#5d6e80]" aria-hidden="true" />
                  <span className="tabular-nums">{settings.phone}</span>
                </a>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-3 text-[#0c1b2a] hover:text-[#8a6204]"
                >
                  <Mail className="h-4 w-4 text-[#5d6e80]" aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[#0c1b2a] hover:text-[#8a6204]"
                >
                  <Send className="h-4 w-4 text-[#5d6e80]" aria-hidden="true" />
                  <span>Telegram: {settings.telegramHandle}</span>
                </a>
              </div>

              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 bg-[#071a2e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0d2744]"
              >
                Get Directions on Google Maps
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Interactive embedded map */}
            <div className="overflow-hidden border border-[#d6dde5] bg-white">
              <iframe
                title="Map showing Oborra, Bale, Oromia, Ethiopia"
                src="https://maps.google.com/maps?q=Oborra%2C%20Bale%2C%20Oromia%2C%20Ethiopia&t=&z=13&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full border-0"
              />
              <div className="flex items-center justify-between gap-4 border-t border-[#d6dde5] px-4 py-3 text-xs text-[#5d6e80]">
                <span>{settings.location}</span>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 font-semibold text-[#8a6204] hover:underline"
                >
                  Open exact pin
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            {sent ? (
              <div
                className="border border-[#d6dde5] bg-white p-10"
                role="status"
                aria-live="polite"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center bg-[#071a2e] text-[#e7be4d]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl text-[#071a2e]">
                  Message Saved
                </h2>
                <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-[#425263]">
                  Thank you for contacting {settings.name}. Your inquiry has been
                  recorded in the academy’s local Admin Portal inbox. For immediate
                  assistance, please call{' '}
                  <span className="tabular-nums font-medium text-[#0c1b2a]">
                    {settings.phone}
                  </span>{' '}
                  or message Telegram {settings.telegramHandle}.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 border border-[#071a2e] px-5 py-2.5 text-sm font-medium text-[#071a2e] hover:bg-[#eaeef2]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5 border border-[#d6dde5] bg-white p-7 sm:p-9"
              >
                <div>
                  <h2 className="font-display text-2xl text-[#071a2e]">
                    Send an Inquiry
                  </h2>
                  <p className="mt-1 text-sm text-[#5d6e80]">
                    Note: Registration is not handled online in this release. Use this
                    form for general questions and confirmed schedule requests.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
                      Full name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full border bg-[#f4f6f8] px-3.5 py-2.5 text-sm focus:bg-white ${
                        errors.name ? 'border-[#991b1b]' : 'border-[#bcc7d4]'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-[#991b1b]">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full border bg-[#f4f6f8] px-3.5 py-2.5 text-sm focus:bg-white ${
                        errors.email ? 'border-[#991b1b]' : 'border-[#bcc7d4]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-[#991b1b]">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
                      Phone (optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+251..."
                      className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3.5 py-2.5 text-sm focus:bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
                      Topic
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full border border-[#bcc7d4] bg-[#f4f6f8] px-3.5 py-2.5 text-sm focus:bg-white"
                    >
                      <option>General Inquiry</option>
                      <option>English Programs &amp; Levels</option>
                      <option>Schedule &amp; Fee Information</option>
                      <option>Events &amp; Graduation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-[#0c1b2a]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={`w-full border bg-[#f4f6f8] px-3.5 py-2.5 text-sm focus:bg-white ${
                      errors.message ? 'border-[#991b1b]' : 'border-[#bcc7d4]'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-[#991b1b]">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="bg-[#bc8808] px-6 py-3 text-sm font-semibold text-[#020c18] transition-colors hover:bg-[#d4a017]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
