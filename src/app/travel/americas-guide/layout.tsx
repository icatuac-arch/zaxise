'use client';

import React from 'react';

export default function AmericasGuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--paper)', color: 'var(--dark)' }}>
      {children}
    </div>
  );
}
