export default function Loading() {
  return (
    <div className="min-h-screen p-8">
      <div className="animate-pulse h-10 w-64 rounded mb-4" style={{ background: 'var(--line)' }} />
      <div className="animate-pulse h-6 w-96 rounded" style={{ background: 'var(--line)' }} />
    </div>
  );
}
