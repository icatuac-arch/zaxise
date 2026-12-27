'use client';

import { useState } from 'react';
import Link from 'next/link';

const PREFIX = '/calc';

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
  { name: 'Home Loan / Mortgage Calculator (advanced)', href: `${PREFIX}/home-loan` },
  { name: 'Compound Interest Calculator', href: `${PREFIX}/compound-interest` },
  { name: 'Tip Calculator', href: `${PREFIX}/tip` },
  { name: 'Salary Converter (annual, monthly, hourly)', href: `${PREFIX}/salary` },
  { name: 'Discount Calculator', href: `${PREFIX}/discount` },
  { name: 'ROI Calculator (Return on Investment)', href: `${PREFIX}/roi` },
  { name: 'BMI Calculator (Body Mass Index)', href: `${PREFIX}/bmi` },
  { name: 'Calorie Calculator (TDEE)', href: `${PREFIX}/calorie` },
  { name: 'Body Fat Calculator', href: `${PREFIX}/body-fat` },
  { name: 'Heart Rate Zones Calculator', href: `${PREFIX}/heart-rate` },
  { name: 'Water Intake Calculator', href: `${PREFIX}/water-intake` },
  { name: 'Pressure Converter (PSI, bar, atm, kPa)', href: `${PREFIX}/pressure` },
  { name: 'Energy Converter (joules, calories, kWh)', href: `${PREFIX}/energy` },
  { name: 'Force Converter (newton, lbf, kgf)', href: `${PREFIX}/force` },
  { name: 'Data Storage Converter (bytes, MB, GB, TB)', href: `${PREFIX}/data-storage` },
  { name: 'Number Base Converter (binary, hex, octal)', href: `${PREFIX}/number-base` },
  { name: 'Color Converter (HEX, RGB, HSL)', href: `${PREFIX}/color` },
  { name: 'Cooking Measurement Converter (cups, tbsp, ml)', href: `${PREFIX}/cooking` },
  { name: 'Recipe Scaler', href: `${PREFIX}/recipe-scaler` },
  { name: 'Fuel Cost Calculator (mileage, gas price)', href: `${PREFIX}/fuel` },
  { name: 'Age Calculator (exact age in years, months, days)', href: `${PREFIX}/age` },
  { name: 'Shoe Size Converter (US, UK, EU, CM)', href: `${PREFIX}/shoe-size` },
  { name: 'Paper Size Reference (A4, Letter, Legal)', href: `${PREFIX}/paper-size` },
];

const popularCards = [
  { icon: '🏠', title: 'Mortgage Calculator', description: 'Calculate monthly payments, amortization, and total interest for your home loan.', href: `${PREFIX}/home-loan`, color: '#059669' },
  { icon: '💪', title: 'BMI Calculator', description: 'Check your Body Mass Index and see where you fall on the healthy weight scale.', href: `${PREFIX}/bmi`, color: '#DC2626' },
  { icon: '%', title: 'Percentage Calculator', description: 'Find percentages, percentage change, and percentage of a number instantly.', href: `${PREFIX}/percentage`, color: '#7C3AED' },
  { icon: '📏', title: 'Length Converter', description: 'Convert between km, miles, meters, feet, inches, and more unit types.', href: `${PREFIX}/length`, color: '#2563EB' },
  { icon: '🔥', title: 'Calorie Calculator', description: 'Calculate your daily calorie needs based on age, weight, height, and activity.', href: `${PREFIX}/calorie`, color: '#DC2626' },
  { icon: '💰', title: 'Loan Calculator', description: 'Estimate monthly payments and total cost for any type of personal loan.', href: `${PREFIX}/loan`, color: '#059669' },
];

const categoryCards = [
  {
    icon: '📏', name: 'Unit Converters', color: '#2563EB', colorLight: 'rgba(37, 99, 235, 0.08)',
    tools: [
      { name: 'Length', href: `${PREFIX}/length` },
      { name: 'Weight', href: `${PREFIX}/weight` },
      { name: 'Volume', href: `${PREFIX}/volume` },
      { name: 'Temperature', href: `${PREFIX}/temperature` },
      { name: 'Speed', href: `${PREFIX}/speed` },
      { name: 'Area', href: `${PREFIX}/area` },
    ],
  },
  {
    icon: '💰', name: 'Finance', color: '#059669', colorLight: 'rgba(5, 150, 105, 0.08)',
    tools: [
      { name: 'Loan', href: `${PREFIX}/loan` },
      { name: 'Mortgage', href: `${PREFIX}/home-loan` },
      { name: 'Compound Interest', href: `${PREFIX}/compound-interest` },
      { name: 'Tip', href: `${PREFIX}/tip` },
      { name: 'Salary', href: `${PREFIX}/salary` },
      { name: 'Discount', href: `${PREFIX}/discount` },
      { name: 'ROI', href: `${PREFIX}/roi` },
    ],
  },
  {
    icon: '❤️', name: 'Health & Fitness', color: '#DC2626', colorLight: 'rgba(220, 38, 38, 0.08)',
    tools: [
      { name: 'BMI', href: `${PREFIX}/bmi` },
      { name: 'Calorie', href: `${PREFIX}/calorie` },
      { name: 'Body Fat', href: `${PREFIX}/body-fat` },
      { name: 'Heart Rate', href: `${PREFIX}/heart-rate` },
      { name: 'Water Intake', href: `${PREFIX}/water-intake` },
    ],
  },
  {
    icon: '🔢', name: 'Math & Numbers', color: '#7C3AED', colorLight: 'rgba(124, 58, 237, 0.08)',
    tools: [
      { name: 'Percentage', href: `${PREFIX}/percentage` },
      { name: 'Fraction', href: `${PREFIX}/fraction` },
      { name: 'Scientific', href: `${PREFIX}/scientific` },
      { name: 'Prime', href: `${PREFIX}/prime` },
      { name: 'GCD/LCM', href: `${PREFIX}/gcd-lcm` },
    ],
  },
  {
    icon: '🔬', name: 'Science', color: '#D97706', colorLight: 'rgba(217, 119, 6, 0.08)',
    tools: [
      { name: 'Pressure', href: `${PREFIX}/pressure` },
      { name: 'Energy', href: `${PREFIX}/energy` },
      { name: 'Force', href: `${PREFIX}/force` },
      { name: 'Data Storage', href: `${PREFIX}/data-storage` },
      { name: 'Number Base', href: `${PREFIX}/number-base` },
      { name: 'Color', href: `${PREFIX}/color` },
    ],
  },
  {
    icon: '🍳', name: 'Cooking & Everyday', color: '#EC4899', colorLight: 'rgba(236, 72, 153, 0.08)',
    tools: [
      { name: 'Cooking', href: `${PREFIX}/cooking` },
      { name: 'Recipe Scaler', href: `${PREFIX}/recipe-scaler` },
      { name: 'Fuel Cost', href: `${PREFIX}/fuel` },
      { name: 'Age', href: `${PREFIX}/age` },
      { name: 'Shoe Size', href: `${PREFIX}/shoe-size` },
      { name: 'Paper Size', href: `${PREFIX}/paper-size` },
    ],
  },
];

const TOOL_ICONS: Record<string, string> = {
  'Length': '📏', 'Weight': '⚖️', 'Volume': '🧪', 'Temperature': '🌡️',
  'Speed': '🏎️', 'Area': '📐',
  'Loan': '🏦', 'Mortgage': '🏠', 'Compound Interest': '📈', 'Tip': '💵',
  'Salary': '💼', 'Discount': '🏷️', 'ROI': '📊',
  'BMI': '💪', 'Calorie': '🔥', 'Body Fat': '🩺', 'Heart Rate': '❤️',
  'Water Intake': '💧',
  'Percentage': '％', 'Fraction': '🔢', 'Scientific': '🔬', 'Prime': '🎯',
  'GCD/LCM': '🧮',
  'Pressure': '🎈', 'Energy': '⚡', 'Force': '🏋️', 'Data Storage': '💾',
  'Number Base': '🔣', 'Color': '🎨',
  'Cooking': '🍳', 'Recipe Scaler': '📋', 'Fuel Cost': '⛽', 'Age': '🎂',
  'Shoe Size': '👟', 'Paper Size': '📄', 'Time': '⏱️',
};

const quickConverters = [
  { label: 'km', label2: 'miles', factor: 0.621371, icon: '📏' },
  { label: 'kg', label2: 'lbs', factor: 2.20462, icon: '⚖️' },
  { label: '°C', label2: '°F', factor: 0, icon: '🌡️', custom: true },
  { label: 'cm', label2: 'inches', factor: 0.393701, icon: '📐' },
];

function QuickConverter({ label, label2, factor, icon, custom }: { label: string; label2: string; factor: number; icon: string; custom?: boolean }) {
  const [val1, setVal1] = useState('');
  const [val2, setVal2] = useState('');

  const convert1to2 = (v: string) => {
    setVal1(v);
    const n = parseFloat(v);
    if (isNaN(n) || v === '') { setVal2(''); return; }
    if (custom) setVal2((n * 9 / 5 + 32).toFixed(2));
    else setVal2((n * factor).toFixed(4).replace(/\.?0+$/, ''));
  };

  const convert2to1 = (v: string) => {
    setVal2(v);
    const n = parseFloat(v);
    if (isNaN(n) || v === '') { setVal1(''); return; }
    if (custom) setVal1(((n - 32) * 5 / 9).toFixed(2));
    else setVal1((n / factor).toFixed(4).replace(/\.?0+$/, ''));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{icon}</span>
        <span className="text-sm font-bold text-[#111827]">{label} ↔ {label2}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <input type="number" value={val1} onChange={(e) => convert1to2(e.target.value)} placeholder={label}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#7C3AED] bg-white text-[#111827]" />
          <span className="text-xs text-[#6B7280] mt-1 block text-center">{label}</span>
        </div>
        <span className="text-[#7C3AED] font-bold text-lg">=</span>
        <div className="flex-1">
          <input type="number" value={val2} onChange={(e) => convert2to1(e.target.value)} placeholder={label2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#7C3AED] bg-white text-[#111827]" />
          <span className="text-xs text-[#6B7280] mt-1 block text-center">{label2}</span>
        </div>
      </div>
    </div>
  );
}

export default function CalcIndexPage() {
  const [heroSearch, setHeroSearch] = useState('');
  const [showAllCalcs, setShowAllCalcs] = useState(false);
  const [allCalcSearch, setAllCalcSearch] = useState('');

  const heroResults = heroSearch.trim()
    ? allCalculators.filter(c => c.name.toLowerCase().includes(heroSearch.toLowerCase())).slice(0, 6)
    : [];

  const filteredAllCalcs = allCalcSearch.trim()
    ? allCalculators.filter(c => c.name.toLowerCase().includes(allCalcSearch.toLowerCase()))
    : allCalculators;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#2563EB] py-10 md:py-12 px-4">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-3 tracking-tight">
            Every Calculation, Every Conversion
          </h1>
          <p className="text-base md:text-lg text-white/80 mb-6 max-w-2xl mx-auto">
            35+ free calculators and converters — instant results, no sign-up
          </p>

          {/* Search Bar */}
          <div className="max-w-lg mx-auto relative mb-6">
            <div className="relative">
              <svg className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search: km to miles, BMI, mortgage, tip..."
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                className="w-full pl-14 pr-6 py-4 rounded-full text-lg bg-white text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-white/30 shadow-2xl"
              />
            </div>
            {heroSearch && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden z-50">
                {heroResults.length > 0 ? (
                  heroResults.map((calc) => (
                    <Link key={calc.href} href={calc.href}
                      className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 text-sm text-[#111827] border-b border-gray-100 last:border-b-0"
                      onClick={() => setHeroSearch('')}>
                      <span className="text-[#7C3AED] font-bold">→</span>
                      <span>{calc.name}</span>
                    </Link>
                  ))
                ) : (
                  <div className="px-5 py-3 text-sm text-[#6B7280]">No calculators found for &quot;{heroSearch}&quot;</div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="bg-white/15 backdrop-blur-sm rounded-full px-5 py-2 text-sm font-semibold text-white border border-white/20">35+ Tools</div>
            <div className="bg-white/15 backdrop-blur-sm rounded-full px-5 py-2 text-sm font-semibold text-white border border-white/20">100% Free</div>
            <div className="bg-white/15 backdrop-blur-sm rounded-full px-5 py-2 text-sm font-semibold text-white border border-white/20">No Sign-up</div>
          </div>
        </div>
      </section>

      {/* Most Popular */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#111827] mb-2 text-center">Most Popular</h2>
        <p className="text-[#6B7280] text-center mb-10">The tools people use the most</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularCards.map((card) => (
            <Link key={card.href} href={card.href}
              className="group bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-200 hover:-translate-y-1"
              style={{ borderLeftWidth: '4px', borderLeftColor: card.color }}>
              <div className="text-3xl mb-3">{card.icon}</div>
              <h3 className="text-lg font-bold text-[#111827] mb-2 group-hover:text-[#7C3AED] transition-colors">{card.title}</h3>
              <p className="text-sm text-[#6B7280] mb-4">{card.description}</p>
              <span className="text-sm font-semibold text-[#7C3AED] group-hover:underline">Calculate →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Conversions */}
      <section className="bg-[#F9FAFB] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#111827] mb-2 text-center">Quick Conversions</h2>
          <p className="text-[#6B7280] text-center mb-10">Convert instantly without leaving this page</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickConverters.map((qc) => (
              <QuickConverter key={qc.label} {...qc} />
            ))}
          </div>
        </div>
      </section>

      {/* All Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#111827] mb-2 text-center">All Categories</h2>
        <p className="text-[#6B7280] text-center mb-10">Browse by category to find the right tool</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryCards.map((cat) => (
            <div key={cat.name} className="rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
              style={{ backgroundColor: cat.colorLight, borderLeftWidth: '4px', borderLeftColor: cat.color }}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{cat.icon}</span>
                <h3 className="text-lg font-bold text-[#111827]">{cat.name}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {cat.tools.map((tool) => (
                  <Link key={tool.href} href={tool.href}
                    className="px-3 py-1.5 bg-white rounded-full text-sm font-medium text-[#374151] hover:text-white transition-colors shadow-sm"
                    onMouseEnter={(e) => { (e.target as HTMLElement).style.backgroundColor = cat.color; (e.target as HTMLElement).style.color = '#FFFFFF'; }}
                    onMouseLeave={(e) => { (e.target as HTMLElement).style.backgroundColor = '#FFFFFF'; (e.target as HTMLElement).style.color = ''; }}>
                    {TOOL_ICONS[tool.name] && <span className="mr-1">{TOOL_ICONS[tool.name]}</span>}{tool.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* All Calculators (Collapsible) */}
      <section className="bg-[#F9FAFB] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <button onClick={() => setShowAllCalcs(!showAllCalcs)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#7C3AED] text-white font-semibold rounded-full hover:bg-[#6D28D9] transition-colors shadow-md">
              {showAllCalcs ? 'Hide' : 'View'} All 35+ Calculators
              <svg className={`w-4 h-4 transition-transform ${showAllCalcs ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
          {showAllCalcs && (
            <div>
              <div className="max-w-md mx-auto mb-6">
                <input type="text" placeholder="Filter calculators..." value={allCalcSearch} onChange={(e) => setAllCalcSearch(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED] bg-white text-[#111827] placeholder:text-gray-400" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredAllCalcs.map((calc) => (
                  <Link key={calc.href} href={calc.href}
                    className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium text-[#111827] hover:border-[#7C3AED] hover:text-[#7C3AED] transition-all shadow-sm hover:shadow">
                    <span className="text-[#7C3AED]">→</span>
                    <span>{calc.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-14 h-14 bg-[#7C3AED]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-[#7C3AED]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-bold text-[#111827] mb-2">Instant Results</h3>
            <p className="text-sm text-[#6B7280]">Calculations happen as you type. No submit buttons needed.</p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 bg-[#F97316]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-bold text-[#111827] mb-2">Accurate Formulas</h3>
            <p className="text-sm text-[#6B7280]">Every conversion shows the formula used for full transparency.</p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 bg-[#7C3AED]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-[#7C3AED]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-bold text-[#111827] mb-2">Mobile Friendly</h3>
            <p className="text-sm text-[#6B7280]">Responsive design works perfectly on any device.</p>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-gradient-to-r from-[#7C3AED] to-[#2563EB] py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-4">
            Your free toolkit for calculations and conversions
          </h2>
          <p className="text-white/80 mb-8">Jump straight to the most popular tools</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href={`${PREFIX}/home-loan`} className="px-5 py-2.5 bg-white text-[#7C3AED] font-semibold rounded-full hover:bg-gray-100 transition-colors shadow-lg text-sm">
              Mortgage Calculator
            </Link>
            <Link href={`${PREFIX}/bmi`} className="px-5 py-2.5 bg-white/15 text-white font-semibold rounded-full hover:bg-white/25 transition-colors border border-white/30 text-sm">
              BMI Calculator
            </Link>
            <Link href={`${PREFIX}/percentage`} className="px-5 py-2.5 bg-white/15 text-white font-semibold rounded-full hover:bg-white/25 transition-colors border border-white/30 text-sm">
              Percentage Calculator
            </Link>
            <Link href={`${PREFIX}/length`} className="px-5 py-2.5 bg-white/15 text-white font-semibold rounded-full hover:bg-white/25 transition-colors border border-white/30 text-sm">
              Length Converter
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
