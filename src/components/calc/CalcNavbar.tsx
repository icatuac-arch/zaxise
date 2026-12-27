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

const allCalculators = [
  { name: 'Length Converter (km, miles, meters, feet)', href: `${PREFIX}/length` },
  { name: 'Weight Converter (kg, lbs, ounces, stone)', href: `${PREFIX}/weight` },
  { name: 'Volume Converter (liters, gallons, cups)', href: `${PREFIX}/volume` },
  { name: 'Temperature Converter (Celsius, Fahrenheit, Kelvin)', href: `${PREFIX}/temperature` },
  { name: 'Speed Converter (km/h, mph, knots)', href: `${PREFIX}/speed` },
  { name: 'Area Converter (sq.m, sq.ft, acres, hectares)', href: `${PREFIX}/area` },
  { name: 'Time Converter (hours, minutes, seconds)', href: `${PREFIX}/time-converter` },
  { name: 'Percentage Calculator', href: `${PREFIX}/percentage` },
  { name: 'Fraction Calculator', href: `${PREFIX}/fraction` },
  { name: 'Scientific Notation Converter', href: `${PREFIX}/scientific` },
  { name: 'Prime Number Checker', href: `${PREFIX}/prime` },
  { name: 'GCD and LCM Calculator', href: `${PREFIX}/gcd-lcm` },
  { name: 'Loan Calculator', href: `${PREFIX}/loan` },
  { name: 'Home Loan / Mortgage Calculator', href: `${PREFIX}/home-loan` },
  { name: 'Compound Interest Calculator', href: `${PREFIX}/compound-interest` },
  { name: 'Tip Calculator', href: `${PREFIX}/tip` },
  { name: 'Salary Converter', href: `${PREFIX}/salary` },
  { name: 'Discount Calculator', href: `${PREFIX}/discount` },
  { name: 'ROI Calculator', href: `${PREFIX}/roi` },
  { name: 'BMI Calculator', href: `${PREFIX}/bmi` },
  { name: 'Calorie Calculator', href: `${PREFIX}/calorie` },
  { name: 'Body Fat Calculator', href: `${PREFIX}/body-fat` },
  { name: 'Heart Rate Zones', href: `${PREFIX}/heart-rate` },
  { name: 'Water Intake Calculator', href: `${PREFIX}/water-intake` },
  { name: 'Pressure Converter', href: `${PREFIX}/pressure` },
  { name: 'Energy Converter', href: `${PREFIX}/energy` },
  { name: 'Force Converter', href: `${PREFIX}/force` },
  { name: 'Data Storage Converter', href: `${PREFIX}/data-storage` },
  { name: 'Number Base Converter', href: `${PREFIX}/number-base` },
  { name: 'Color Converter', href: `${PREFIX}/color` },
  { name: 'Cooking Measurement Converter', href: `${PREFIX}/cooking` },
  { name: 'Recipe Scaler', href: `${PREFIX}/recipe-scaler` },
  { name: 'Fuel Cost Calculator', href: `${PREFIX}/fuel` },
  { name: 'Age Calculator', href: `${PREFIX}/age` },
  { name: 'Shoe Size Converter', href: `${PREFIX}/shoe-size` },
  { name: 'Paper Size Reference', href: `${PREFIX}/paper-size` },
];

export default function CalcNavbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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

  const filteredResults = searchQuery.trim()
    ? allCalculators.filter((calc) => calc.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 8)
    : [];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo — Jayoti branding */}
          <Link href="/calc" className="flex items-center gap-2 shrink-0">
            <span className="text-xl font-extrabold text-[#111827]">Jayoti<span className="text-[#7C3AED]">Calc</span></span>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search calculators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-transparent bg-white text-[#111827] placeholder:text-gray-400"
              />
              {searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-50">
                  {filteredResults.length > 0 ? (
                    filteredResults.map((calc) => (
                      <Link
                        key={calc.href}
                        href={calc.href}
                        className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-sm text-[#111827] border-b border-gray-100 last:border-b-0"
                        onClick={() => setSearchQuery('')}
                      >
                        <span className="text-[#7C3AED]">→</span>
                        <span>{calc.name}</span>
                      </Link>
                    ))
                  ) : (
                    <div className="px-4 py-2 text-sm text-[#6B7280]">No calculators found for &quot;{searchQuery}&quot;</div>
                  )}
                </div>
              )}
            </div>
          </div>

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
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search calculators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED] bg-white text-[#111827] placeholder:text-gray-400"
              />
            </div>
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
