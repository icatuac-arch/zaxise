"use client";

interface Props {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: string;
}

export default function Skeleton({ className = "", width, height, rounded = "8px" }: Props) {
  return (
    <div
      className={`animate-pulse ${className}`}
      style={{
        width: width ?? "100%",
        height: height ?? 20,
        borderRadius: rounded,
        background: "var(--line)",
      }}
    />
  );
}

export function SkeletonCard({ height = 160 }: { height?: number }) {
  return (
    <div
      className="animate-pulse rounded-[16px] border p-4"
      style={{ borderColor: "var(--line)", background: "var(--surface)" }}
    >
      <Skeleton height={height - 80} rounded="12px" />
      <Skeleton height={16} width="70%" className="mt-3" />
      <Skeleton height={12} width="40%" className="mt-2" />
    </div>
  );
}

export function SkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton width={42} height={42} rounded="10px" />
          <div className="flex-1">
            <Skeleton height={14} width="60%" />
            <Skeleton height={10} width="40%" className="mt-1" />
          </div>
        </div>
      ))}
    </div>
  );
}
