"use client";

import { useState } from "react";
import { cn } from "cn";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  className?: string;
}

const PLACEHOLDER_AVATAR = "/images/avatar-placeholder.svg";

export function UserAvatar({ src, name, className }: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = src?.trim() || null;
  const resolvedSrc =
    trimmedSrc && trimmedSrc !== failedSrc ? trimmedSrc : PLACEHOLDER_AVATAR;

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={resolvedSrc}
      alt={name ? `${name}'s profile picture` : "User profile picture"}
      onError={() => {
        if (trimmedSrc) {
          setFailedSrc(trimmedSrc);
        }
      }}
      className={cn(
        "size-7 shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover",
        className
      )}
    />
  );
}
