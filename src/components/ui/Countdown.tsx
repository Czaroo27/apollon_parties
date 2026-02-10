"use client";

import { useState, useEffect } from "react";

function getTimeLeft(revealAt: string | Date) {
  const end = new Date(revealAt).getTime();
  const now = Date.now();
  const diff = Math.max(0, end - now);
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
  const seconds = Math.floor((diff % (60 * 1000)) / 1000);
  return { days, hours, minutes, seconds, total: diff };
}

interface CountdownProps {
  revealAt: string | Date;
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Countdown({ revealAt, label = "Odsłonięcie za:", className = "", size = "md" }: CountdownProps) {
  const [left, setLeft] = useState(() => getTimeLeft(revealAt));

  useEffect(() => {
    const t = setInterval(() => setLeft(getTimeLeft(revealAt)), 1000);
    return () => clearInterval(t);
  }, [revealAt]);

  if (left.total <= 0) return null;

  const sizeClass = size === "sm" ? "text-xs" : size === "lg" ? "text-lg md:text-xl" : "text-sm md:text-base";

  return (
    <div className={className}>
      {label && (
        <div className={`text-white/50 uppercase tracking-wider ${sizeClass} mb-1`}>
          {label}
        </div>
      )}
      <div className={`flex items-center gap-1.5 md:gap-2 flex-wrap ${sizeClass} font-light text-white`}>
        {left.days > 0 && (
          <span className="bg-white/10 px-2 py-0.5 md:px-2.5 md:py-1">
            {left.days}d
          </span>
        )}
        <span className="bg-white/10 px-2 py-0.5 md:px-2.5 md:py-1">
          {String(left.hours).padStart(2, "0")}h
        </span>
        <span className="bg-white/10 px-2 py-0.5 md:px-2.5 md:py-1">
          {String(left.minutes).padStart(2, "0")}m
        </span>
        <span className="bg-white/10 px-2 py-0.5 md:px-2.5 md:py-1">
          {String(left.seconds).padStart(2, "0")}s
        </span>
      </div>
    </div>
  );
}

export function isEventSecret(event: { isSecret?: boolean; revealAt?: string | null }): boolean {
  if (!event.isSecret || !event.revealAt) return false;
  return new Date(event.revealAt) > new Date();
}
