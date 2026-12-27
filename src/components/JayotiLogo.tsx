"use client";

import Image from "next/image";

interface Props {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

const HEIGHTS = {
  sm: 32,
  md: 40,
  lg: 52,
};

export default function JayotiLogo({
  size = "md",
  showTagline = false,
  className = "",
}: Props) {
  const h = HEIGHTS[size];
  const src = showTagline
    ? "/brand/luminous-blue/logo-tagline.png"
    : "/brand/luminous-blue/logo.png";

  return (
    <Image
      src={src}
      alt="Jayoti"
      width={showTagline ? 216 : 160}
      height={84}
      className={className}
      style={{ height: h, width: "auto" }}
      priority
    />
  );
}
