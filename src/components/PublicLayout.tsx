import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ExternalLink, Menu, X } from 'lucide-react';
import type { AnnouncementItem, PageId, SiteSettings } from '../types/academy';
import { LogoMark } from './LogoMark';

interface PublicLayoutProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  settings: SiteSettings;
  bannerAnnouncement: AnnouncementItem | null;
  onOpenAnnouncement: (announcement: AnnouncementItem) => void;
  children: ReactNode;
}

const ABOUT_MENU: { id: PageId; label: string }[] = [
  { id: 'about', label: 'About Us' },
  { id: 'vision', label: 'Vision and Mission' },
  { id: 'team', label: 'Our Team' },
  { id: 'history', label: 'Achievements & History' },
  { id: 'faq', label: 'FAQs' },
];

const UPDATES_MENU: { id: PageId; label: string }[] = [
  { id: 'events', label: 'Events & Announcements' },
  { id: 'gallery', label: 'Photo & Video Gallery' },
  { id: 'testimonials', label: 'Student Testimonials' },
];

const ALL_PUBLIC_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'vision', label: 'Vision and Mission' },
  { id: 'courses', label: 'Courses' },
  { id: 'team', label: 'Our Team' },
  { id: 'history', label: 'Achievements & History' },
  { id: 'events', label: 'Events & Announcements' },
  { id: 'gallery', label: 'Photo & Video Gallery' },
  { id: 'testimonials', label: 'Student Testimonials' },
  { id: 'faq', label: 'Frequently Asked Questions' },
  { id: 'contact', label: 'Contact & Location' },
];

export function PublicLayout({
  currentPage,
  onNavigate,
  settings,
  bannerAnnouncement,
  onOpenAnnouncement,
  children,
}: PublicLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'about' | 'updates' | null>(null);
  const [dismissedBannerId, setDismissedBannerId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleNav = (page: PageId) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigate(page);
  };

  const isAboutActive = ABOUT_MENU.some((item) => item.id === currentPage);
  const isUpdatesActive = UPDATES_MENU.some((item) => item.id === currentPage);
  const showBanner =
    bannerAnnouncement && dismissedBannerId !== bannerAnnouncement.id;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f8] text-[#0c1b2a]">
      {/* Active Important Announcement Banner (only rendered when published in Admin) */}
      {showBanner && bannerAnnouncement && (
        <div
          role="region"
          aria-label="Important announcement"
          className="border-b border-[#bc8808]/40 bg-[#020c18] text-white"
        >
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-2.5 text-sm lg:px-8">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span className="shrink-0 font-semibold text-[#e7be4d]">
                Announcement
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="truncate text-white/95">{bannerAnnouncement.title}</span>
              <button
                type="button"
                onClick={() => onOpenAnnouncement(bannerAnnouncement)}
                className="shrink-0 whitespace-nowrap font-medium text-[#e7be4d] underline underline-offset-4 transition-colors hover:text-white"
              >
                Read notice
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDismissedBannerId(bannerAnnouncement.id)}
              aria-label="Dismiss announcement banner"
              className="flex h-8 w-8 shrink-0 items-center justify-center text-white/75 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Top Bar Contract: Single row, 3 clean zones (Brand | 5 concise nav items | 1 primary action) */}
      <header className="sticky top-0 z-40 border-b border-[#ffffff]/10 bg-[#071a2e] text-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6 lg:px-8">
          {/* Zone 1: Official logo + academy name */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex shrink-0 items-center gap-3 text-left"
          >
            <LogoMark src={settings.logoUrl} size="sm" />
            <span className="whitespace-nowrap font-display text-lg font-semibold tracking-tight text-white">
              {settings.name}
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={`shrink-0 whitespace-nowrap text-sm font-medium underline-offset-8 transition-colors ${
                currentPage === 'home'
                  ? 'text-[#e7be4d] underline'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => handleNav('courses')}
              className={`shrink-0 whitespace-nowrap text-sm font-medium underline-offset-8 transition-colors ${
                currentPage === 'courses'
                  ? 'text-[#e7be4d] underline'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              Courses
            </button>

            {/* About Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'about'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'about' ? null : 'about'))
                }
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium underline-offset-8 transition-colors ${
                  isAboutActive
                    ? 'text-[#e7be4d] underline'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                About
                <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </button>

              {openDropdown === 'about' && (
                <div className="absolute left-0 top-full z-50 mt-3 w-56 border border-[#d6dde5] bg-white py-1.5 text-[#0c1b2a] shadow-xl">
                  {ABOUT_MENU.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`block w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-[#eaeef2] ${
                        currentPage === item.id
                          ? 'font-semibold text-[#071a2e]'
                          : 'text-[#425263]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Updates Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'updates'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'updates' ? null : 'updates'))
                }
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium underline-offset-8 transition-colors ${
                  isUpdatesActive
                    ? 'text-[#e7be4d] underline'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                Updates
                <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </button>

              {openDropdown === 'updates' && (
                <div className="absolute left-0 top-full z-50 mt-3 w-60 border border-[#d6dde5] bg-white py-1.5 text-[#0c1b2a] shadow-xl">
                  {UPDATES_MENU.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`block w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-[#eaeef2] ${
                        currentPage === item.id
                          ? 'font-semibold text-[#071a2e]'
                          : 'text-[#425263]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNav('contact')}
              className={`shrink-0 whitespace-nowrap text-sm font-medium underline-offset-8 transition-colors ${
                currentPage === 'contact'
                  ? 'text-[#e7be4d] underline'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: Primary action + mobile toggle */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="hidden shrink-0 whitespace-nowrap bg-[#bc8808] px-4 py-2 text-sm font-semibold text-[#020c18] transition-colors hover:bg-[#d4a017] sm:inline-flex"
            >
              Admin Portal
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-11 w-11 items-center justify-center text-white transition-colors hover:bg-white/10 lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer containing all 11 public pages + Admin Portal */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="max-h-[80vh] overflow-y-auto border-t border-white/10 bg-[#020c18] px-6 py-4 lg:hidden"
          >
            <div className="grid divide-y divide-white/10">
              {ALL_PUBLIC_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  className={`py-3 text-left text-sm font-medium ${
                    currentPage === link.id ? 'text-[#e7be4d]' : 'text-white/90'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="mt-4 w-full bg-[#bc8808] px-4 py-3 text-sm font-semibold text-[#020c18]"
            >
              Admin Portal
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Official Institutional Footer with Logo, Motto, All Pages, Contact, and Map Link */}
      <footer className="border-t border-[#bc8808]/30 bg-[#020c18] text-white">
        <div className="mx-auto max-w-[1200px] px-6 py-14 lg:px-8">
          <div className="grid gap-12 md:grid-cols-12">
            {/* Brand column */}
            <div className="space-y-5 md:col-span-4">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className="flex items-center gap-4 text-left"
              >
                <LogoMark src={settings.logoUrl} size="lg" />
                <div className="space-y-1">
                  <span className="block font-display text-xl font-semibold text-white">
                    {settings.name}
                  </span>
                  <span className="block text-sm text-[#e7be4d]">
                    {settings.motto}
                  </span>
                  <span className="block text-xs text-white/60">
                    Established {settings.establishedYear}
                  </span>
                </div>
              </button>
              <p className="max-w-[34ch] text-sm leading-relaxed text-white/75">
                {settings.location}
              </p>
            </div>

            {/* Directory columns covering all 11 pages */}
            <div className="grid grid-cols-2 gap-8 md:col-span-5">
              <div>
                <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-wider text-[#e7be4d]">
                  Academy
                </h2>
                <ul className="space-y-2.5 text-sm text-white/80">
                  <li>
                    <button type="button" onClick={() => handleNav('home')} className="hover:text-white">
                      Home
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('about')} className="hover:text-white">
                      About Us
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('vision')} className="hover:text-white">
                      Vision and Mission
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('courses')} className="hover:text-white">
                      Courses
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('team')} className="hover:text-white">
                      Our Team
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('history')} className="hover:text-white">
                      Achievements &amp; History
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-wider text-[#e7be4d]">
                  Community
                </h2>
                <ul className="space-y-2.5 text-sm text-white/80">
                  <li>
                    <button type="button" onClick={() => handleNav('events')} className="hover:text-white">
                      Events &amp; Announcements
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('gallery')} className="hover:text-white">
                      Photo &amp; Video Gallery
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('testimonials')} className="hover:text-white">
                      Student Testimonials
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('faq')} className="hover:text-white">
                      FAQs
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('contact')} className="hover:text-white">
                      Contact &amp; Location
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('admin')} className="text-[#e7be4d] hover:underline">
                      Admin Portal
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Contact & Directions */}
            <div className="space-y-3 text-sm text-white/80 md:col-span-3">
              <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-wider text-[#e7be4d]">
                Find Us
              </h2>
              <p className="leading-relaxed">{settings.location}</p>
              <p className="tabular-nums">
                <a href={`tel:${settings.phone}`} className="hover:text-white">
                  {settings.phone}
                </a>
              </p>
              <p>
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </p>
              <p>
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Telegram: {settings.telegramHandle}
                </a>
              </p>
              <div className="pt-2">
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#e7be4d] underline-offset-4 hover:underline"
                >
                  Get Directions
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {settings.name}. All rights reserved.
            </p>
            <p>
              Founder: {settings.founder} · Primary Language: {settings.primaryLanguage}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
