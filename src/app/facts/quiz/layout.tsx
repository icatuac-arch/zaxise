import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facts Quiz',
  description: 'Take interactive quizzes to test and expand your trivia knowledge.',
  alternates: { canonical: '/facts/quiz' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
