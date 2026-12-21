import { ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import type {
  AcademyStoreData,
  AnnouncementItem,
  PageId,
} from '../types/academy';
import { formatDisplayDate } from '../lib/storage';
import { LogoMark } from './LogoMark';
import { CourseEmblem } from './CourseEmblem';

interface HomePageProps {
  data: AcademyStoreData;
  onNavigate: (page: PageId) => void;
  onOpenAnnouncement: (announcement: AnnouncementItem) => void;
}

export function HomePage({
  data,
  onNavigate,
  onOpenAnnouncement,
}: HomePageProps) {
  const { settings } = data;
  const now = new Date().toISOString().slice(0, 10);

  const publishedCourses = data.courses
    .filter((c) => c.status !== 'archived')
    .sort((a, b) => a.order - b.order);

  const latestAnnouncements = data.announcements
    .filter((a) => a.status === 'published' && (!a.expiresAt || a.expiresAt >= now))
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return b.publishedAt.localeCompare(a.publishedAt);
    })
    .slice(0, 3);

  const upcomingEvents = data.events
    .filter((e) => e.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const approvedTestimonials = data.testimonials
    .filter((t) => t.status === 'approved')
    .slice(0, 3);

  const galleryPreview = data.gallery.slice(0, 3);
  const milestones = [...data.milestones].sort((a, b) => a.order - b.order);

  return (
    <div>
      {/* 1. Institutional Hero featuring exact unaltered official logo */}
      <section className="relative overflow-hidden border-b border-[#bc8808]/35 bg-[#071a2e] text-white">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 py-16 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <p className="text-sm text-[#e7be4d]">
              {settings.location}
              <span aria-hidden="true" className="mx-2 text-white/35">
                ·
              </span>
              Established {settings.establishedYear}
            </p>

            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal leading-[1.08] tracking-tight text-white">
              Welcome to {settings.name}
            </h1>

            <p className="font-display text-xl text-[#e7be4d] sm:text-2xl">
              {settings.motto}
            </p>

            <p className="max-w-[54ch] text-base leading-relaxed text-white/80">
              {settings.homepageIntro}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="shrink-0 whitespace-nowrap bg-[#bc8808] px-6 py-3 text-sm font-semibold text-[#020c18] transition-colors hover:bg-[#d4a017]"
              >
                Discover Our Academy
              </button>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="shrink-0 whitespace-nowrap border border-white/30 px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10"
              >
                Explore Our Programs
              </button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <LogoMark
              src={settings.logoUrl}
              size="hero"
              alt={`${settings.name} official crest — ${settings.motto}`}
              className="shadow-2xl shadow-black/50"
            />
          </div>
        </div>
      </section>

      {/* 2. Verified Institutional Facts Strip (strictly confirmed info only) */}
      <section className="border-b border-[#d6dde5] bg-white">
        <dl className="mx-auto grid max-w-[1200px] grid-cols-2 divide-y divide-[#d6dde5] px-6 sm:grid-cols-4 sm:divide-y-0 sm:divide-x lg:px-8">
          <div className="py-6 sm:pr-6">
            <dt className="text-xs text-[#5d6e80]">Established</dt>
            <dd className="mt-1 font-display text-2xl tabular-nums text-[#071a2e]">
              {settings.establishedYear}
            </dd>
          </div>
          <div className="py-6 sm:px-6">
            <dt className="text-xs text-[#5d6e80]">Founder &amp; Leadership</dt>
            <dd className="mt-1 font-display text-xl text-[#071a2e]">
              {settings.founder}
            </dd>
          </div>
          <div className="py-6 sm:px-6">
            <dt className="text-xs text-[#5d6e80]">Primary Language</dt>
            <dd className="mt-1 font-display text-xl text-[#071a2e]">
              {settings.primaryLanguage}
            </dd>
          </div>
          <div className="py-6 sm:pl-6">
            <dt className="text-xs text-[#5d6e80]">Learning Levels</dt>
            <dd className="mt-1 font-display text-2xl tabular-nums text-[#071a2e]">
              {publishedCourses.length}
            </dd>
          </div>
        </dl>
      </section>

      {/* 3. About Introduction */}
      <section className="mx-auto max-w-[1200px] px-6 py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6204]">
              About the Academy
            </p>
            <h2 className="font-display text-3xl font-normal tracking-tight text-[#071a2e] sm:text-4xl">
              Grounded in Oborra, built for clear global communication.
            </h2>
            <p className="max-w-[60ch] text-base leading-relaxed text-[#425263]">
              {settings.aboutIntro}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#071a2e] underline-offset-4 hover:underline"
              >
                Learn More About Us
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="border border-[#d6dde5] bg-white p-8 lg:col-span-5">
            <h3 className="font-display text-xl text-[#071a2e]">
              Find GK Language Academy
            </h3>
            <p className="mt-3 flex items-start gap-2.5 text-sm leading-relaxed text-[#425263]">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6204]"
                aria-hidden="true"
              />
              <span>{settings.location}</span>
            </p>
            <dl className="mt-6 divide-y divide-[#d6dde5] border-y border-[#d6dde5] text-sm">
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-[#5d6e80]">Phone</dt>
                <dd className="tabular-nums font-medium text-[#0c1b2a]">
                  <a href={`tel:${settings.phone}`} className="hover:underline">
                    {settings.phone}
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-[#5d6e80]">Email</dt>
                <dd className="font-medium text-[#0c1b2a]">
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-[#5d6e80]">Telegram</dt>
                <dd className="font-medium text-[#0c1b2a]">
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {settings.telegramHandle}
                  </a>
                </dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#8a6204] hover:underline"
              >
                Get Directions
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="font-medium text-[#071a2e] hover:underline"
              >
                Send a message
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. English Learning Levels */}
      <section className="border-t border-[#d6dde5] bg-white py-20">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8a6204]">
                Programs
              </p>
              <h2 className="font-display text-3xl font-normal tracking-tight text-[#071a2e] sm:text-4xl">
                English Learning Levels
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="group inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-[#071a2e] hover:underline sm:self-auto"
            >
              View All Courses
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {publishedCourses.map((course) => (
              <article
                key={course.id}
                className="flex flex-col border border-[#d6dde5] bg-[#f4f6f8]"
              >
                {course.imageUrl ? (
                  <img
                    src={course.imageUrl}
                    alt={`${course.title} English course at ${settings.name}`}
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                ) : (
                  <CourseEmblem levelKey={course.levelKey} />
                )}
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5d6e80]">
                      <span>English Program</span>
                      <span>
                        {course.status === 'closed' ? 'Enrollment Closed' : 'Active'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl text-[#071a2e]">
                      {course.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#425263]">
                      {course.shortDescription}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('courses')}
                    className="self-start text-xs font-semibold text-[#8a6204] hover:underline"
                  >
                    View course details
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Confirmed Milestones */}
      <section className="border-t border-[#d6dde5] bg-[#071a2e] py-20 text-white">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#e7be4d]">
                Achievements &amp; History
              </p>
              <h2 className="font-display text-3xl font-normal tracking-tight text-white sm:text-4xl">
                Verified Milestones
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="group inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-medium text-[#e7be4d] hover:underline sm:self-auto"
            >
              View Full Timeline
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="border border-white/15 bg-white/5 p-7"
              >
                <p className="text-sm font-semibold tabular-nums text-[#e7be4d]">
                  {m.dateLabel}
                  {m.highlight ? ` · ${m.highlight}` : ''}
                </p>
                <h3 className="mt-2 font-display text-2xl text-white">
                  {m.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  {m.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Latest Announcements & Upcoming Events */}
      <section className="mx-auto max-w-[1200px] px-6 py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Announcements */}
          <div>
            <div className="flex items-baseline justify-between gap-4 border-b border-[#d6dde5] pb-4">
              <h2 className="font-display text-2xl text-[#071a2e]">
                Latest Announcements
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="shrink-0 text-xs font-semibold text-[#8a6204] hover:underline"
              >
                View all
              </button>
            </div>

            {latestAnnouncements.length === 0 ? (
              <div className="mt-6 border border-dashed border-[#bcc7d4] bg-white p-8 text-sm text-[#425263]">
                No announcements have been published yet. Authorized academy
                administrators can publish notices and homepage banners from the Admin
                Portal.
              </div>
            ) : (
              <ul className="divide-y divide-[#d6dde5]">
                {latestAnnouncements.map((item) => (
                  <li key={item.id} className="py-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5d6e80]">
                      <span className="tabular-nums">
                        {formatDisplayDate(item.publishedAt)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      {item.isPinned && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#8a6204]">Pinned</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-xl text-[#071a2e]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#425263]">
                      {item.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAnnouncement(item)}
                      className="mt-2.5 text-xs font-semibold text-[#071a2e] hover:underline"
                    >
                      Read More
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Upcoming Events */}
          <div>
            <div className="flex items-baseline justify-between gap-4 border-b border-[#d6dde5] pb-4">
              <h2 className="font-display text-2xl text-[#071a2e]">
                Upcoming Events
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="shrink-0 text-xs font-semibold text-[#8a6204] hover:underline"
              >
                Events calendar
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="mt-6 border border-dashed border-[#bcc7d4] bg-white p-8 text-sm text-[#425263]">
                No upcoming events are scheduled on the public calendar right now.
                Academy staff can add ceremonies, orientations, and schedules via the
                Admin Portal.
              </div>
            ) : (
              <ul className="divide-y divide-[#d6dde5]">
                {upcomingEvents.map((ev) => (
                  <li key={ev.id} className="py-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5d6e80]">
                      <span className="tabular-nums">{formatDisplayDate(ev.date)}</span>
                      {ev.time && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{ev.time}</span>
                        </>
                      )}
                      {ev.venue && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{ev.venue}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-xl text-[#071a2e]">
                      {ev.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#425263]">
                      {ev.description}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* 7. Gallery & Approved Testimonials Preview */}
      <section className="border-t border-[#d6dde5] bg-white py-20">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#d6dde5] pb-4">
                <h2 className="font-display text-2xl text-[#071a2e]">
                  Photo &amp; Video Gallery
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="shrink-0 text-xs font-semibold text-[#8a6204] hover:underline"
                >
                  Open gallery
                </button>
              </div>
              {galleryPreview.length === 0 ? (
                <div className="mt-6 border border-dashed border-[#bcc7d4] bg-[#f4f6f8] p-8 text-sm text-[#425263]">
                  Official classroom, academy, and Founders’ Batch graduation
                  photographs will appear here once approved and uploaded by the
                  academy. No placeholder student photos are used.
                </div>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {galleryPreview.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate('gallery')}
                      className="group overflow-hidden border border-[#d6dde5] bg-[#f4f6f8] text-left"
                    >
                      {item.type === 'photo' ? (
                        <img
                          src={item.url}
                          alt={item.altText || item.title}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center bg-[#071a2e] text-xs font-medium text-[#e7be4d]">
                          Video Entry
                        </div>
                      )}
                      <p className="truncate p-3 text-xs font-medium text-[#0c1b2a]">
                        {item.title}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#d6dde5] pb-4">
                <h2 className="font-display text-2xl text-[#071a2e]">
                  Student Testimonials
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('testimonials')}
                  className="shrink-0 text-xs font-semibold text-[#8a6204] hover:underline"
                >
                  View all
                </button>
              </div>
              {approvedTestimonials.length === 0 ? (
                <div className="mt-6 border border-dashed border-[#bcc7d4] bg-[#f4f6f8] p-8 text-sm text-[#425263]">
                  Verified student testimonials are displayed only after review and
                  approval by academy administrators.
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {approvedTestimonials.map((t) => (
                    <figure
                      key={t.id}
                      className="border border-[#d6dde5] bg-[#f4f6f8] p-5"
                    >
                      <blockquote className="text-sm leading-relaxed text-[#0c1b2a]">
                        “{t.quote}”
                      </blockquote>
                      <figcaption className="mt-3 text-xs text-[#5d6e80]">
                        <span className="font-semibold text-[#071a2e]">
                          {t.authorName}
                        </span>
                        {t.context ? ` · ${t.context}` : ''}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Call to Action */}
      <section className="border-t border-[#d6dde5] bg-[#eaeef2] py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-8">
          <div className="space-y-2">
            <h2 className="font-display text-2xl text-[#071a2e] sm:text-3xl">
              Have a question about {settings.name}?
            </h2>
            <p className="text-sm text-[#425263]">
              Reach our office in {settings.location} for enrollment inquiries and
              confirmed schedules.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="shrink-0 whitespace-nowrap bg-[#071a2e] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0d2744]"
            >
              Contact Us
            </button>
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#071a2e] px-5 py-3 text-sm font-medium text-[#071a2e] transition-colors hover:bg-white"
            >
              Get Directions
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
