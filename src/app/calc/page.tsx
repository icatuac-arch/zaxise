'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Search,
  Calculator,
  ArrowRight,
  Zap,
  Shield,
  Activity,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Data arrays (with /calc/ prefix on all hrefs)
// ---------------------------------------------------------------------------
const PREFIX = '/calc'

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
  { name: 'Rent or Buy Calculator', href: '/rent-or-buy' },
]

const popularCards = [
  { icon: '🏠', title: 'Mortgage Calculator', description: 'Calculate monthly payments, amortization, and total interest for your home loan.', href: `${PREFIX}/home-loan`, color: '#059669' },
  { icon: '💪', title: 'BMI Calculator', description: 'Check your Body Mass Index and see where you fall on the healthy weight scale.', href: `${PREFIX}/bmi`, color: '#DC2626' },
  { icon: '%', title: 'Percentage Calculator', description: 'Find percentages, percentage change, and percentage of a number instantly.', href: `${PREFIX}/percentage`, color: '#7C3AED' },
  { icon: '📏', title: 'Length Converter', description: 'Convert between km, miles, meters, feet, inches, and more unit types.', href: `${PREFIX}/length`, color: '#2563EB' },
  { icon: '🔥', title: 'Calorie Calculator', description: 'Calculate your daily calorie needs based on age, weight, height, and activity.', href: `${PREFIX}/calorie`, color: '#DC2626' },
  { icon: '💰', title: 'Loan Calculator', description: 'Estimate monthly payments and total cost for any type of personal loan.', href: `${PREFIX}/loan`, color: '#059669' },
]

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
]

// ---------------------------------------------------------------------------
// Per-tool icons so each tool gets a unique visual
// ---------------------------------------------------------------------------
const TOOL_ICONS: Record<string, string> = {
  // Unit Converters
  'Length': '📏', 'Weight': '⚖️', 'Volume': '🧪', 'Temperature': '🌡️',
  'Speed': '🏎️', 'Area': '📐',
  // Finance
  'Loan': '🏦', 'Mortgage': '🏠', 'Compound Interest': '📈', 'Tip': '💵',
  'Salary': '💼', 'Discount': '🏷️', 'ROI': '📊',
  // Health & Fitness
  'BMI': '💪', 'Calorie': '🔥', 'Body Fat': '🩺', 'Heart Rate': '❤️',
  'Water Intake': '💧',
  // Math & Numbers
  'Percentage': '％', 'Fraction': '🔢', 'Scientific': '🔬', 'Prime': '🎯',
  'GCD/LCM': '🧮',
  // Science
  'Pressure': '🎈', 'Energy': '⚡', 'Force': '🏋️', 'Data Storage': '💾',
  'Number Base': '🔣', 'Color': '🎨',
  // Cooking & Everyday
  'Cooking': '🍳', 'Recipe Scaler': '📋', 'Fuel Cost': '⛽', 'Age': '🎂',
  'Shoe Size': '👟', 'Paper Size': '📄', 'Time': '⏱️',
}

// ---------------------------------------------------------------------------
// QuickConverter — small inline converter widget (Ocean style)
// ---------------------------------------------------------------------------
type ConversionPair = {
  labelA: string
  labelB: string
  toB: (v: number) => number
  toA: (v: number) => number
}

const conversions: Record<string, ConversionPair> = {
  'km↔mi': {
    labelA: 'km',
    labelB: 'mi',
    toB: (v) => v * 0.621371,
    toA: (v) => v * 1.60934,
  },
  'kg↔lbs': {
    labelA: 'kg',
    labelB: 'lbs',
    toB: (v) => v * 2.20462,
    toA: (v) => v * 0.453592,
  },
  '°C↔°F': {
    labelA: '°C',
    labelB: '°F',
    toB: (v) => v * 1.8 + 32,
    toA: (v) => (v - 32) / 1.8,
  },
  'cm↔in': {
    labelA: 'cm',
    labelB: 'in',
    toB: (v) => v / 2.54,
    toA: (v) => v * 2.54,
  },
}

function QuickConverter({ id }: { id: string }) {
  const conv = conversions[id]
  const [valA, setValA] = useState('')
  const [valB, setValB] = useState('')

  const handleA = (raw: string) => {
    setValA(raw)
    if (raw.trim() === '') { setValB(''); return }
    const n = parseFloat(raw)
    setValB(isNaN(n) ? '' : conv.toB(n).toFixed(2))
  }

  const handleB = (raw: string) => {
    setValB(raw)
    if (raw.trim() === '') { setValA(''); return }
    const n = parseFloat(raw)
    setValA(isNaN(n) ? '' : conv.toA(n).toFixed(2))
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-[#4A8BDF]/10 px-4 py-3 min-w-[240px]">
      <p className="text-[10px] text-center text-[#4A8BDF] font-semibold mb-2 uppercase tracking-wider">Type in either field</p>
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-0.5">
            {conv.labelA}
          </label>
          <input
            type="number"
            value={valA}
            onChange={(e) => handleA(e.target.value)}
            placeholder="0"
            className="w-full text-sm font-semibold text-gray-800 bg-white border-2 border-[#4A8BDF]/30 rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-[#4A8BDF] focus:border-[#4A8BDF] transition"
          />
        </div>
        <div className="flex flex-col items-center justify-center gap-0 shrink-0 w-6 self-end mb-1">
          <span className="text-[#4A8BDF] text-[10px]">◀</span>
          <span className="text-[#4A8BDF] font-bold text-xs select-none">=</span>
          <span className="text-[#4A8BDF] text-[10px]">▶</span>
        </div>
        <div className="flex-1">
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-0.5">
            {conv.labelB}
          </label>
          <input
            type="number"
            value={valB}
            onChange={(e) => handleB(e.target.value)}
            placeholder="0"
            className="w-full text-sm font-semibold text-gray-800 bg-white border-2 border-[#4A8BDF]/30 rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-[#4A8BDF] focus:border-[#4A8BDF] transition"
          />
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// BMI helpers
// ---------------------------------------------------------------------------
function getBmiCategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: '#4A8BDF' }
  if (bmi < 25) return { label: 'Normal', color: '#22c55e' }
  if (bmi < 30) return { label: 'Overweight', color: '#f59e0b' }
  return { label: 'Obese', color: '#ef4444' }
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function CalcIndexPage() {
  // Hero mini BMI calculator state
  const [bmiUnit, setBmiUnit] = useState<'metric' | 'imperial'>('imperial')
  const [heightCm, setHeightCm] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [heightFt, setHeightFt] = useState('5')
  const [heightIn, setHeightIn] = useState('7')
  const [weightLbs, setWeightLbs] = useState('154')
  const bmiResult = useMemo(() => {
    if (bmiUnit === 'metric') {
      const h = parseFloat(heightCm)
      const w = parseFloat(weightKg)
      if (isNaN(h) || isNaN(w) || h <= 0) return null
      const heightM = h / 100
      return w / (heightM * heightM)
    } else {
      const ft = parseFloat(heightFt) || 0
      const inches = parseFloat(heightIn) || 0
      const totalIn = ft * 12 + inches
      const w = parseFloat(weightLbs)
      if (isNaN(w) || totalIn <= 0) return null
      return (w / (totalIn * totalIn)) * 703
    }
  }, [bmiUnit, heightCm, weightKg, heightFt, heightIn, weightLbs])

  // Search state
  const [heroSearch, setHeroSearch] = useState('')

  const heroFiltered = useMemo(() => {
    if (!heroSearch.trim()) return []
    const q = heroSearch.toLowerCase()
    return allCalculators.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 6)
  }, [heroSearch])

  // -----------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-white">
      {/* ================================================================= */}
      {/* 1. HERO */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#4A8BDF] via-[#3B7DD8] to-[#2E6BC4] py-10 md:py-14">
        {/* Subtle wave pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 50% 0%, white 0%, transparent 60%), radial-gradient(circle at 3px 3px, white 1px, transparent 0)',
            backgroundSize: '100% 200%, 28px 28px',
          }}
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Left */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 backdrop-blur-sm px-4 py-1.5 mb-5">
                <Calculator className="h-3.5 w-3.5 text-white" />
                <span className="text-xs text-white/90 font-medium">35+ Free Tools</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight tracking-tight">
                Calculate Anything.
                <br />
                <span className="text-yellow-300">
                  Convert Everything.
                </span>
              </h1>
              <p className="mt-4 text-lg text-blue-100 max-w-md">
                Free online calculators and unit converters for everyday math,
                finance, health, cooking, and more.
              </p>

              {/* Search bar */}
              <div className="mt-6 relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search: BMI, mortgage, km to miles..."
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white shadow-2xl shadow-black/20 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:ring-4 focus:ring-white/30 transition"
                />
                {heroFiltered.length > 0 && (
                  <div className="absolute z-20 left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                    {heroFiltered.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2 px-5 py-3 text-sm text-[#374151] hover:bg-[#EFFAFD] transition border-b border-gray-50 last:border-b-0"
                      >
                        <Calculator className="w-4 h-4 text-[#4A8BDF]" />
                        <span className="font-medium">{item.name}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right — mini BMI calculator */}
            <div className="flex justify-center md:justify-end">
              <div className="bg-white rounded-2xl shadow-2xl shadow-black/10 p-6 w-full max-w-xs border border-white/50">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#4A8BDF] to-[#2E6BC4] flex items-center justify-center">
                    <Activity className="w-4.5 h-4.5 text-white" />
                  </div>
                  <h3 className="font-bold text-[#1a1a2e] text-sm">
                    BMI Calculator
                  </h3>
                </div>
                {/* Unit toggle */}
                <div className="flex gap-1 mb-3 bg-[#EFFAFD] rounded-lg p-0.5">
                  <button
                    onClick={() => setBmiUnit('imperial')}
                    className={`flex-1 text-xs font-semibold py-1.5 rounded-md transition-all ${
                      bmiUnit === 'imperial' ? 'bg-[#4A8BDF] text-white shadow-sm' : 'text-[#374151] hover:text-[#4A8BDF]'
                    }`}
                  >
                    ft / lbs
                  </button>
                  <button
                    onClick={() => setBmiUnit('metric')}
                    className={`flex-1 text-xs font-semibold py-1.5 rounded-md transition-all ${
                      bmiUnit === 'metric' ? 'bg-[#4A8BDF] text-white shadow-sm' : 'text-[#374151] hover:text-[#4A8BDF]'
                    }`}
                  >
                    cm / kg
                  </button>
                </div>
                <div className="space-y-2">
                  {bmiUnit === 'imperial' ? (
                    <>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-wide mb-1">Height</label>
                        <div className="flex gap-1.5">
                          <div className="relative flex-1">
                            <input type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} placeholder="5"
                              className="w-full text-sm font-bold bg-white border-2 border-[#4A8BDF]/20 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#4A8BDF] focus:border-[#4A8BDF] text-[#1a1a2e]" />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium">ft</span>
                          </div>
                          <div className="relative flex-1">
                            <input type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} placeholder="7"
                              className="w-full text-sm font-bold bg-white border-2 border-[#4A8BDF]/20 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#4A8BDF] focus:border-[#4A8BDF] text-[#1a1a2e]" />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium">in</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-wide mb-1">Weight</label>
                        <div className="relative">
                          <input type="number" value={weightLbs} onChange={(e) => setWeightLbs(e.target.value)} placeholder="154"
                            className="w-full text-sm font-bold bg-white border-2 border-[#4A8BDF]/20 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#4A8BDF] focus:border-[#4A8BDF] text-[#1a1a2e]" />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium">lbs</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-wide mb-1">Height</label>
                        <div className="relative">
                          <input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} placeholder="170"
                            className="w-full text-sm font-bold bg-white border-2 border-[#4A8BDF]/20 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#4A8BDF] focus:border-[#4A8BDF] text-[#1a1a2e]" />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium">cm</span>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-wide mb-1">Weight</label>
                        <div className="relative">
                          <input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="70"
                            className="w-full text-sm font-bold bg-white border-2 border-[#4A8BDF]/20 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#4A8BDF] focus:border-[#4A8BDF] text-[#1a1a2e]" />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 font-medium">kg</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="mt-4 bg-gradient-to-r from-[#4A8BDF] to-[#2E6BC4] rounded-xl py-3.5 text-center shadow-lg shadow-[#4A8BDF]/30">
                  {bmiResult !== null ? (
                    <div>
                      <span className="text-white text-2xl font-extrabold">
                        {bmiResult.toFixed(1)}
                      </span>
                      <span
                        className="block text-xs font-semibold mt-0.5 rounded-full"
                        style={{ color: getBmiCategory(bmiResult).color === '#22c55e' ? '#bbf7d0' : getBmiCategory(bmiResult).color === '#4A8BDF' ? '#bfdbfe' : getBmiCategory(bmiResult).color === '#f59e0b' ? '#fde68a' : '#fecaca' }}
                      >
                        {getBmiCategory(bmiResult).label}
                      </span>
                    </div>
                  ) : (
                    <span className="text-white text-2xl font-extrabold">&mdash;</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. QUICK CONVERT STRIP */}
      {/* ================================================================= */}
      <section className="bg-[#EFFAFD] border-y border-[#4A8BDF]/10 py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide">
            {Object.keys(conversions).map((id) => (
              <QuickConverter key={id} id={id} />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. CATEGORY CARDS GRID (2x3) */}
      {/* ================================================================= */}
      <section id="all-tools-section" className="py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-[#1a1a2e] mb-8">
            Browse by Category
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryCards.slice(0, 6).map((cat) => (
              <div
                key={cat.name}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow p-6"
                style={{ borderLeftWidth: '4px', borderLeftColor: cat.color }}
              >
                {/* Card header */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{cat.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-bold text-[#1a1a2e] text-lg">{cat.name}</h3>
                    <span className="text-sm text-[#374151]">{cat.tools.length} tools</span>
                  </div>
                </div>
                {/* Tool pills */}
                <div className="flex flex-wrap gap-2">
                  {cat.tools.map((tool) => {
                    const icon = TOOL_ICONS[tool.name] || cat.icon
                    return (
                      <Link
                        key={tool.href}
                        href={tool.href}
                        className="inline-flex items-center gap-1.5 text-sm font-medium bg-[#EFFAFD] text-[#374151] hover:bg-[#4A8BDF] hover:text-white rounded-full px-3.5 py-1.5 transition-colors shadow-sm"
                      >
                        <span>{icon}</span>
                        {tool.name}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. POPULAR TOOLS — HORIZONTAL SCROLL */}
      {/* ================================================================= */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-[#1a1a2e] mb-6">
            Most Popular
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularCards.slice(0, 6).map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
              >
                {/* Eggplant gradient accent stripe */}
                <div className="h-1.5 bg-gradient-to-r from-[#A0006D] to-[#C4408F]" />
                <div className="p-5">
                  <span className="text-4xl block mb-3">{card.icon}</span>
                  <h3 className="font-bold text-[#1a1a2e] text-lg mb-1">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#374151] mb-4 line-clamp-2">
                    {card.description}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[#4A8BDF] group-hover:gap-2 transition-all">
                    Calculate <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. TRUST BADGES */}
      {/* ================================================================= */}
      <section className="py-10 md:py-12 bg-[#EFFAFD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                emoji: '⚡',
                icon: <Zap className="w-5 h-5 text-[#4A8BDF]" />,
                title: 'Instant Results',
                desc: 'Get answers the moment you type. No page reloads.',
              },
              {
                emoji: '🧮',
                icon: <Calculator className="w-5 h-5 text-[#4A8BDF]" />,
                title: '35+ Free Tools',
                desc: 'Calculators and converters for every need.',
              },
              {
                emoji: '🔒',
                icon: <Shield className="w-5 h-5 text-[#4A8BDF]" />,
                title: 'No Sign-up',
                desc: 'Use every tool instantly. No accounts required.',
              },
            ].map((badge) => (
              <div
                key={badge.title}
                className="flex items-center gap-4 bg-white rounded-xl border border-[#4A8BDF]/10 shadow-sm px-5 py-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#4A8BDF]/10 flex items-center justify-center text-2xl flex-shrink-0">
                  {badge.emoji}
                </div>
                <div>
                  <h3 className="font-bold text-[#1a1a2e] text-sm">{badge.title}</h3>
                  <p className="text-xs text-[#374151]">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. ALL TOOLS — GROUPED BY CATEGORY */}
      {/* ================================================================= */}
      <section id="all-tools-full" className="py-12 md:py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-[#1a1a2e] mb-8">All Tools</h2>

          <div className="space-y-6">
            {categoryCards.map((cat) => (
              <div
                key={cat.name}
                className="rounded-xl overflow-hidden border border-gray-100 shadow-sm"
              >
                {/* Category header bar */}
                <div className="bg-[#4A8BDF] px-5 py-3 flex items-center gap-3">
                  <span className="text-xl">{cat.icon}</span>
                  <h3 className="font-bold text-white text-sm flex-1">{cat.name}</h3>
                  <span className="text-xs text-blue-100">{cat.tools.length} tools</span>
                </div>

                {/* Tools grid */}
                <div className="bg-white px-5 py-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1">
                  {cat.tools.map((tool) => {
                    const toolIcon = TOOL_ICONS[tool.name] || cat.icon
                    return (
                      <Link
                        key={tool.href}
                        href={tool.href}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#374151] hover:bg-[#EFFAFD] hover:text-[#4A8BDF] transition"
                      >
                        <span className="text-base">{toolIcon}</span>
                        {tool.name}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. CTA BANNER */}
      {/* ================================================================= */}
      <section className="py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-[#4A8BDF] to-[#A0006D] rounded-3xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Start Calculating
            </h2>
            <p className="text-blue-100 mb-6 max-w-md mx-auto">
              Pick a tool and get your answer in seconds. No sign-up required.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {popularCards.slice(0, 4).map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="inline-flex items-center gap-2 bg-white text-[#1a1a2e] hover:bg-white/90 text-sm font-semibold px-5 py-2.5 rounded-full shadow-lg shadow-black/10 transition"
                >
                  <span>{card.icon}</span>
                  {card.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
