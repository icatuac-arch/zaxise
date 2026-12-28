"use client";

import Image from "next/image";

interface Props {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

const HEIGHTS = {
  sm: 36,
  md: 46,
  lg: 56,
};

export default function JayotiLogo({
  size = "md",
  showTagline = false,
  className = "",
}: Props) {
  const h = HEIGHTS[size];

  return (
    <Image
      src={showTagline ? "/brand/logo-full.png" : "/brand/logo-full.png"}
      alt="Jayoti — Life. Simplified."
      width={1300}
      height={500}
      className={className}
      style={{ height: h, width: "auto" }}
      priority
    />
  );
}
