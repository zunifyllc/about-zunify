import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutGrid, Menu, Search, X } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { ProductsLauncher } from './ProductsLauncher';

type DropdownKey = 'about' | 'products' | 'innovation' | 'commitments' | null;

export const Header: React.FC = () => {
  const { settings, navigationItems } = useZunify();
  const location = useLocation();
  const navigate = useNavigate();

  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<DropdownKey>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close menus on route navigation
  useEffect(() => {
    setOpenDropdown(null);
    setLauncherOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Close on Escape or outside click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setLauncherOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setLauncherOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const getGroupItems = (group: 'about' | 'products' | 'innovation' | 'commitments') =>
    navigationItems.filter((item) => item.group === group && item.enabled);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    setSearchOpen(false);
  };

  const toggleDropdown = (key: DropdownKey) => {
    setLauncherOpen(false);
    setSearchOpen(false);
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const navConfigs: { key: DropdownKey; label: string; href: string; hasDropdown: boolean }[] = [
    { key: 'about', label: 'About', href: '/about', hasDropdown: true },
    { key: 'products', label: 'Products', href: '/products', hasDropdown: true },
    { key: 'innovation', label: 'Innovation', href: '/innovation', hasDropdown: true },
    { key: 'commitments', label: 'Commitments', href: '/commitments', hasDropdown: true },
    { key: null, label: 'News', href: '/news', hasDropdown: false },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/60"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#1A73E8] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          aria-label="About Zunify home"
        >
          <img
            src={settings.logoUrl}
            alt="Zunify logo"
            className="w-7 h-7 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="font-display text-[19px] font-semibold tracking-tight text-[#202124] group-hover:text-[#1A73E8] transition-colors">
            {settings.siteName}
          </span>
        </Link>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
          {navConfigs.map((item) =>
            item.hasDropdown ? (
              <button
                key={item.label}
                type="button"
                aria-expanded={openDropdown === item.key}
                aria-haspopup="true"
                onClick={() => toggleDropdown(item.key)}
                className={`inline-flex items-center gap-1 py-2 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  openDropdown === item.key || location.pathname.startsWith(item.href)
                    ? 'text-[#1A73E8] border-[#1A73E8]'
                    : 'text-[#5F6368] border-transparent hover:text-[#202124]'
                }`}
              >
                <span>{item.label}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    openDropdown === item.key ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <Link
                key={item.label}
                to={item.href}
                className={`py-2 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  location.pathname.startsWith(item.href)
                    ? 'text-[#1A73E8] border-[#1A73E8]'
                    : 'text-[#5F6368] border-transparent hover:text-[#202124]'
                }`}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        {/* Zone 3: Utility Controls & Primary Contact Link */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              setLauncherOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            aria-label="Open website search"
            aria-expanded={searchOpen}
            className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[#5F6368] hover:text-[#202124] hover:bg-[#F8F9FA] transition-colors"
          >
            <Search className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                setSearchOpen(false);
                setLauncherOpen((prev) => !prev);
              }}
              aria-label="Open Zunify Products Launcher"
              aria-expanded={launcherOpen}
              className={`w-10 h-10 inline-flex items-center justify-center rounded-full transition-colors ${
                launcherOpen
                  ? 'bg-[#E8F0FE] text-[#1A73E8]'
                  : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#F8F9FA]'
              }`}
            >
              <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            {launcherOpen && <ProductsLauncher onClose={() => setLauncherOpen(false)} />}
          </div>

          <Link
            to="/about/contact"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#1A73E8] hover:bg-[#E8F0FE] rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-full text-[#202124] hover:bg-[#F8F9FA] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-slate-200/60 bg-white/90 backdrop-blur-xl">
          <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-4">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <Search className="w-5 h-5 text-[#5F6368] shrink-0" aria-hidden="true" />
              <label htmlFor="header-global-search" className="sr-only">
                Search About Zunify
              </label>
              <input
                id="header-global-search"
                ref={searchInputRef}
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search all 50 products, categories, news, or company pages..."
                className="w-full py-2 text-base text-[#202124] placeholder:text-[#5F6368] focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium bg-[#1A73E8] text-white rounded-full hover:bg-[#1557B0] transition-colors whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
                className="p-2 text-[#5F6368] hover:text-[#202124]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Desktop Dropdown Panel */}
      {openDropdown && (
        <div
          className="hidden lg:block border-t border-slate-200/60 bg-white/90 backdrop-blur-2xl shadow-xl"
          role="region"
          aria-label={`${openDropdown} submenu`}
        >
          <div className="max-w-[1280px] mx-auto px-8 py-8">
            {openDropdown === 'products' ? (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-4 pr-6 border-r border-[#F1F3F4]">
                  <p className="font-display text-lg font-semibold text-[#202124] mb-2">
                    Zunify Ecosystem
                  </p>
                  <p className="text-sm text-[#5F6368] leading-relaxed mb-4">
                    50 focused digital products across PDF &amp; Documents, Image &amp; Creative,
                    Calculators &amp; Finance, Video &amp; Audio, and Developer Utilities.
                  </p>
                  <Link
                    to="/products"
                    className="inline-flex items-center text-sm font-medium text-[#1A73E8] hover:underline"
                  >
                    Explore all 50 products &rarr;
                  </Link>
                </div>
                <div className="col-span-4">
                  <p className="text-xs font-semibold text-[#5F6368] mb-3">
                    By Availability &amp; Platform
                  </p>
                  <ul className="space-y-2">
                    {getGroupItems('products')
                      .slice(0, 7)
                      .map((item) => (
                        <li key={item.id}>
                          <Link
                            to={item.href}
                            className="block py-1 text-sm text-[#202124] hover:text-[#1A73E8] transition-colors"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
                <div className="col-span-4">
                  <p className="text-xs font-semibold text-[#5F6368] mb-3">Product Categories</p>
                  <ul className="space-y-2">
                    {getGroupItems('products')
                      .slice(7)
                      .map((item) => (
                        <li key={item.id}>
                          <Link
                            to={item.href}
                            className="block py-1 text-sm text-[#202124] hover:text-[#1A73E8] transition-colors"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-6">
                {getGroupItems(openDropdown).map((item) => (
                  <Link
                    key={item.id}
                    to={item.href}
                    className="group p-4 rounded-2xl hover:bg-[#F8F9FA] transition-colors"
                  >
                    <div className="font-display text-[15px] font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                      {item.label}
                    </div>
                    {item.description && (
                      <p className="mt-1 text-sm text-[#5F6368] leading-snug">{item.description}</p>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200/60 bg-white/95 backdrop-blur-2xl max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="px-4 py-4 space-y-1">
            {navConfigs.map((item) =>
              item.hasDropdown && item.key ? (
                <div key={item.label} className="border-b border-[#F1F3F4] pb-1">
                  <button
                    type="button"
                    aria-expanded={mobileExpanded === item.key}
                    onClick={() =>
                      setMobileExpanded((prev) => (prev === item.key ? null : item.key))
                    }
                    className="w-full min-h-[44px] px-3 flex items-center justify-between text-base font-medium text-[#202124]"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5F6368] transition-transform ${
                        mobileExpanded === item.key ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileExpanded === item.key && (
                    <ul className="pl-4 pb-2 space-y-1">
                      {getGroupItems(item.key).map((sub) => (
                        <li key={sub.id}>
                          <Link
                            to={sub.href}
                            className="block min-h-[40px] py-2 px-3 text-sm text-[#5F6368] hover:text-[#1A73E8]"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className="block min-h-[44px] px-3 py-2.5 text-base font-medium text-[#202124] border-b border-[#F1F3F4]"
                >
                  {item.label}
                </Link>
              )
            )}
            <div className="pt-3 flex flex-col gap-2 px-3">
              <Link
                to="/about/contact"
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full bg-[#1A73E8] text-white text-sm font-medium"
              >
                Contact Zunify
              </Link>
              <Link
                to="/search"
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#DADCE0] text-[#202124] text-sm font-medium"
              >
                Search Ecosystem
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
