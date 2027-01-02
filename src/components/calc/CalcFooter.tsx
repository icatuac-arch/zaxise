'use client';

import Link from 'next/link';

const PREFIX = '/calc';

const converters = [
  { name: 'Length', href: `${PREFIX}/length` },
  { name: 'Weight', href: `${PREFIX}/weight` },
  { name: 'Volume', href: `${PREFIX}/volume` },
  { name: 'Temperature', href: `${PREFIX}/temperature` },
  { name: 'Speed', href: `${PREFIX}/speed` },
  { name: 'Area', href: `${PREFIX}/area` },
  { name: 'Time', href: `${PREFIX}/time-converter` },
];

const calculators = [
  { name: 'Mortgage', href: `${PREFIX}/home-loan` },
  { name: 'BMI', href: `${PREFIX}/bmi` },
  { name: 'Percentage', href: `${PREFIX}/percentage` },
  { name: 'Loan', href: `${PREFIX}/loan` },
  { name: 'Calorie', href: `${PREFIX}/calorie` },
  { name: 'Tip', href: `${PREFIX}/tip` },
];

export default function CalcFooter() {
  return (
    <footer className="bg-[#111827] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl font-extrabold text-white">Jayoti<span className="text-[#8B5CF6]">Calc</span></span>
            </div>
            <p className="text-sm text-gray-400">
              Your free toolkit for calculations and conversions. Instant results, no sign-up.
            </p>
          </div>

          {/* Unit Converters */}
          <div>
            <h3 className="font-semibold mb-4 text-white">Unit Converters</h3>
            <ul className="space-y-2">
              {converters.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-gray-400 hover:text-[#8B5CF6] transition-colors">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Calculators */}
          <div>
            <h3 className="font-semibold mb-4 text-white">Calculators</h3>
            <ul className="space-y-2">
              {calculators.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-gray-400 hover:text-[#8B5CF6] transition-colors">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-4 text-white">More</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-sm text-gray-400 hover:text-[#8B5CF6] transition-colors">Jayoti Home</Link></li>
              <li><Link href="/tools" className="text-sm text-gray-400 hover:text-[#8B5CF6] transition-colors">Free Tools</Link></li>
              <li><Link href="/time" className="text-sm text-gray-400 hover:text-[#8B5CF6] transition-colors">Time & Space</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center space-y-2">
          <p className="text-sm text-gray-400">
            &copy; 2027 Jayoti.com. All rights reserved.
          </p>
          <p className="text-xs text-gray-500">
            For informational purposes only. All calculations are estimates and not professional advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
