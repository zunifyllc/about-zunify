import React from 'react';
import { Link } from 'react-router-dom';
import { useZunify } from '../context/ZunifyContext';

export const Footer: React.FC = () => {
  const { settings, footerColumns } = useZunify();

  return (
    <footer className="bg-[#F8F9FA] border-t border-[#DADCE0] mt-24">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Top Brand Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-10 border-b border-[#DADCE0]">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img
              src={settings.logoUrl}
              alt="Zunify logo"
              className="w-7 h-7 object-contain"
              referrerPolicy="no-referrer"
            />
            <span className="font-display text-lg font-semibold text-[#202124]">
              {settings.siteName}
            </span>
          </Link>
          <p className="text-sm text-[#5F6368]">{settings.secondaryTagline}</p>
        </div>

        {/* Multi-column navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 py-12">
          {footerColumns.map((col) => (
            <div key={col.id}>
              <h2 className="font-display text-sm font-semibold text-[#202124] mb-4">
                {col.title}
              </h2>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={`${col.id}-${link.href}`}>
                    <Link
                      to={link.href}
                      className="text-sm text-[#5F6368] hover:text-[#1A73E8] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Legal & Utility Row */}
        <div className="pt-8 border-t border-[#DADCE0] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs text-[#5F6368]">
          <p className="leading-relaxed">{settings.footerCredit}</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="/sitemap.xml" className="hover:text-[#1A73E8] transition-colors">
              Sitemap
            </a>
            <a href="/feed.xml" className="hover:text-[#1A73E8] transition-colors">
              RSS Feed
            </a>
            <Link to="/about/contact" className="hover:text-[#1A73E8] transition-colors">
              {settings.officialEmail}
            </Link>
            <Link to="/admin" className="hover:text-[#1A73E8] transition-colors">
              Admin Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
