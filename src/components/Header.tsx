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
      className="zunify-header sticky top-0 z-50 px-3 sm:px-5 pt-3"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#1A73E8] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="zunify-header__bar relative mx-auto max-w-[1440px] min-h-16 px-3 sm:px-5 lg:px-7 flex items-center justify-between gap-3 sm:gap-4">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="zunify-header__brand inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group min-w-0"
          aria-label="About Zunify home"
        >
          <img
            src={settings.logoUrl}
            alt="Zunify logo"
            className="w-8 h-8 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="font-display text-[18px] sm:text-[19px] font-semibold tracking-tight text-[#202124] group-hover:text-[#087e62] transition-colors truncate">
            {settings.siteName}
          </span>
        </Link>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Main navigation" className="zunify-header__nav hidden lg:flex items-center justify-center gap-1">
          {navConfigs.map((item) =>
            item.hasDropdown ? (
              <button
                key={item.label}
                type="button"
                aria-expanded={openDropdown === item.key}
                aria-haspopup="true"
                onClick={() => toggleDropdown(item.key)}
                className={`zunify-header__navitem inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2.5 text-[14px] xl:text-[14.5px] font-medium whitespace-nowrap shrink-0 transition-all rounded-xl border ${
                  openDropdown === item.key || location.pathname.startsWith(item.href)
                    ? 'text-[#087e62] border-emerald-500/20 bg-emerald-500/[0.07]'
                    : 'text-[#53616a] border-transparent hover:text-[#087e62] hover:bg-emerald-500/[0.055]'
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
                className={`zunify-header__navitem px-3 xl:px-3.5 py-2.5 text-[14px] xl:text-[14.5px] font-medium whitespace-nowrap shrink-0 transition-all rounded-xl border ${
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
        <div className="zunify-header__actions flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              setLauncherOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            aria-label="Open website search"
            aria-expanded={searchOpen}
            className="zunify-icon-button w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#53616a] hover:text-[#087e62] transition-all"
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
              className={`zunify-icon-button w-10 h-10 inline-flex items-center justify-center rounded-xl transition-all ${
                launcherOpen
                  ? 'bg-emerald-500/[0.09] text-[#087e62]'
                  : 'text-[#53616a] hover:text-[#087e62]'
              }`}
            >
              <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            {launcherOpen && <ProductsLauncher onClose={() => setLauncherOpen(false)} />}
          </div>

          <Link
            to="/about/contact"
            className="zunify-header__contact hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-all whitespace-nowrap shrink-0"
          >
            Contact
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="zunify-icon-button lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-xl text-[#202124] transition-all"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="zunify-header__floating zunify-header__search">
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
                className="px-5 py-2.5 text-sm font-semibold bg-[#087e62] text-white rounded-xl hover:bg-[#066b53] transition-colors whitespace-nowrap shrink-0"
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
          className="zunify-header__floating zunify-header__dropdown hidden lg:block"
          role="region"
          aria-label={`${openDropdown} submenu`}
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6 sm:py-8">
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
        <div className="zunify-header__floating zunify-header__mobile lg:hidden max-h-[82vh] overflow-y-auto">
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
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#087e62] text-white text-sm font-semibold"
              >
                Contact Zunify
              </Link>
              <Link
                to="/search"
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#DADCE0] text-[#202124] text-sm font-medium"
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
