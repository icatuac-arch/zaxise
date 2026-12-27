'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';

const PREFIX = '/calc';

const categories = [
  { name: 'Length & Distance', href: `${PREFIX}/length`, icon: '📏' },
  { name: 'Weight & Mass', href: `${PREFIX}/weight`, icon: '⚖️' },
  { name: 'Volume & Capacity', href: `${PREFIX}/volume`, icon: '🧪' },
  { name: 'Temperature', href: `${PREFIX}/temperature`, icon: '🌡️' },
  { name: 'Speed', href: `${PREFIX}/speed`, icon: '🏎️' },
  { name: 'Area', href: `${PREFIX}/area`, icon: '📐' },
  { name: 'Time', href: `${PREFIX}/time-converter`, icon: '⏱️' },
  { name: 'Math & Numbers', href: `${PREFIX}/math`, icon: '🔢' },
  { name: 'Finance', href: `${PREFIX}/finance`, icon: '💰' },
  { name: 'Home Loan (Advanced)', href: `${PREFIX}/home-loan`, icon: '🏠' },
  { name: 'Health & Fitness', href: `${PREFIX}/health`, icon: '❤️' },
  { name: 'Science', href: `${PREFIX}/science`, icon: '🔬' },
  { name: 'Data & Digital', href: `${PREFIX}/digital`, icon: '💾' },
  { name: 'Cooking', href: `${PREFIX}/cooking`, icon: '🍳' },
  { name: 'Everyday', href: `${PREFIX}/everyday`, icon: '🛠️' },
];

export default function CalcNavbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo — Jayoti branding */}
          <Link href="/calc" className="flex items-center gap-2 shrink-0">
            <span className="text-xl font-extrabold text-[#111827]">Jayoti<span className="text-[#7C3AED]">Calc</span></span>
          </Link>

          {/* Categories Dropdown + Home link - Desktop */}
          <div className="hidden md:flex items-center gap-4" ref={dropdownRef}>
            <Link
              href="/"
              className="text-sm font-medium text-[#6B7280] hover:text-[#7C3AED] transition-colors"
            >
              Jayoti Home
            </Link>
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-[#111827] hover:text-[#7C3AED] transition-colors"
              >
                Categories
                <svg className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden z-50">
                  {categories.map((cat) => (
                    <Link
                      key={cat.href}
                      href={cat.href}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm text-[#111827] transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <span className="text-lg">{cat.icon}</span>
                      <span className="font-medium">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-[#111827]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <Link
              href="/"
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm text-[#6B7280] font-medium mb-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              ← Jayoti Home
            </Link>
            <div className="space-y-1">
              {categories.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm text-[#111827]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span className="font-medium">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
