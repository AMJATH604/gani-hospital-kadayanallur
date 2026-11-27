"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  children?: ReactNode;
  className?: string;
  /** Optional small text above the title — no uppercase treatment */
  label?: string;
}

export default function SectionHeading({
  title,
  subtitle,
  align = "center",
  children,
  className,
  label,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 md:mb-14",
        align === "center" && "text-center",
        className
      )}
    >
      {label && (
        <p className="text-primary text-sm font-medium font-heading mb-2 tracking-wide">
          {label}
        </p>
      )}
      <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-dark leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-3 text-muted text-base md:text-lg leading-relaxed max-w-xl",
            align === "center" && "mx-auto"
          )}
        >
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
}
