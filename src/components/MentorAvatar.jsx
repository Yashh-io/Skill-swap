import React from 'react';

const AVATAR_GRADIENTS = {
  m1: 'from-teal-500 to-emerald-600 ring-teal-500/25 dark:from-indigo-500 dark:to-violet-500 dark:ring-indigo-400/30',
  m2: 'from-blue-500 to-indigo-600 ring-blue-500/25 dark:from-violet-500 dark:to-fuchsia-500 dark:ring-violet-400/30',
  m3: 'from-emerald-500 to-teal-600 ring-emerald-500/25 dark:from-emerald-400 dark:to-teal-500 dark:ring-emerald-400/30',
  m4: 'from-amber-500 to-orange-600 ring-amber-500/25 dark:from-amber-400 dark:to-orange-500 dark:ring-amber-400/30',
  m5: 'from-indigo-500 to-blue-600 ring-indigo-500/25 dark:from-sky-400 dark:to-indigo-500 dark:ring-sky-400/30',
};

const SIZES = {
  sm: 'h-7 w-7 text-[10px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-10 w-10 text-xs',
};

export default function MentorAvatar({
  member,
  size = 'sm',
  showOnlineDot = true,
  titlePrefix = 'Active Mentor',
}) {
  const gradient = AVATAR_GRADIENTS[member?.id] || AVATAR_GRADIENTS.m1;
  const sizeClass = SIZES[size] || SIZES.sm;

  return (
    <span
      className="relative inline-flex shrink-0"
      title={`${titlePrefix}: ${member?.name || 'Member'}`}
    >
      <span
        className={`flex items-center justify-center rounded-full bg-gradient-to-br font-mono font-bold text-white shadow-sm ring-2 ${gradient} ${sizeClass}`}
      >
        {member?.initials || 'SS'}
      </span>
      {showOnlineDot && (
        <span
          aria-label="Active Mentor online"
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[#131A2A] dark:bg-emerald-400"
        />
      )}
    </span>
  );
}
