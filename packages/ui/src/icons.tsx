import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

export function ActivityIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Activity</title><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2m-11-9 2-1.5m13 1.5-2-1.5"/>
    </svg>
  );
}

export function AddIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Add</title><circle cx="12" cy="12" r="8.5"/><path d="M12 7v10m-5-5h10"/>
    </svg>
  );
}

export function AddonIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Addon module</title><path d="M4 4h6v3a2 2 0 1 0 4 0V4h6v6h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H4v-6h3a2 2 0 1 0 0-4H4V4Z"/>
    </svg>
  );
}

export function AnimeAngerIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Anime anger mark</title><path d="M9 4v4a2 2 0 0 1-2 2H3M15 4v4a2 2 0 0 0 2 2h4M9 20v-4a2 2 0 0 0-2-2H3M15 20v-4a2 2 0 0 1 2-2h4"/>
    </svg>
  );
}

export function AnimeShockIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Anime shock lines</title><path d="m6 3 2.5 7.5L5.5 12 9 21M12 2.5v13m0 4v1.5M18 3l-2.5 7.5 3 1.5L15 21"/>
    </svg>
  );
}

export function AnimeSparkleIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Anime sparkle</title><path d="m12 2 2 6.5L20.5 10.5 14 12.5 12 19l-2-6.5-6.5-2L10 8.5 12 2Z"/><path d="M18.5 16.5v4M16.5 18.5h4"/>
    </svg>
  );
}

export function AnimeSweatdropIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Anime sweatdrop</title><path d="M12 3c2.5 4.6 6 8.3 6 12.2a6 6 0 0 1-12 0C6 11.3 9.5 7.6 12 3Z"/><path d="M9.8 14.2c0 1.4.8 2.4 2 2.8"/>
    </svg>
  );
}

export function ArchiveIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Archive</title><path d="M4 5h16v4H4zM6 9v11h12V9m-8 4h4"/>
    </svg>
  );
}

export function ArrowLeftIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Arrow left</title><path d="M20 12H5m6 6-6-6 6-6"/>
    </svg>
  );
}

export function ArrowRightIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Arrow right</title><path d="M4 12h15m-6-6 6 6-6 6"/>
    </svg>
  );
}

export function AttachmentIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Attachment</title><path d="m8.5 12.5 6.8-6.8a3.2 3.2 0 0 1 4.5 4.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6"/><path d="m7.1 13.9 7.8-7.8"/>
    </svg>
  );
}

export function BankIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Bank</title><path d="m3 9 9-5 9 5M4 10h16M5 10v9m4-9v9m6-9v9m4-9v9M3 20h18M2.5 22h19"/>
    </svg>
  );
}

export function BoltIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Model action</title><path d="m13 2-8 11h6l-1 9 9-12h-6l1-8Z"/>
    </svg>
  );
}

export function BookOpenIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Open book</title><path d="M12 6c-2-2-5-2.5-9-1v14c4-1.5 7-1 9 1m0-14c2-2 5-2.5 9-1v14c-4-1.5-7-1-9 1m0-14v14"/>
    </svg>
  );
}

export function BookmarkIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Bookmark</title><path d="M6 3.5h12v17l-6-4-6 4v-17Z"/>
    </svg>
  );
}

export function BossSkullIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Boss skull</title><path d="M5 10.5a7 7 0 0 1 14 0c0 2.7-1.4 4.8-3 5.8V19a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 19v-2.7c-1.6-1-3-3.1-3-5.8Z"/><circle cx="9.5" cy="11" r="1.4"/><circle cx="14.5" cy="11" r="1.4"/><path d="M12 14v1.5M10 17.5v3M14 17.5v3"/>
    </svg>
  );
}

export function CalendarClockIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Scheduled activity</title><rect x="3.5" y="5" width="17" height="16" rx="1.5"/><path d="M7.5 3v4m9-4v4m-13 2h8"/><circle cx="16.5" cy="16" r="3.5"/><path d="M16.5 14.5V16l1.1.7"/>
    </svg>
  );
}

export function CalendarIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Calendar</title><rect x="3.5" y="5" width="17" height="16" rx="1.5"/><path d="M7.5 3v4m9-4v4m-13 2h17m-12 4h.1m4.9 0h.1m-5.1 4h.1m4.9 0h.1"/>
    </svg>
  );
}

export function CheckCircleIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Confirmed</title><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>
    </svg>
  );
}

export function CheckSquareIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Task complete</title><rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="m7.5 12.5 3 3 6-7"/>
    </svg>
  );
}

export function CheckIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Check</title><path d="m5 12.5 4.5 4.5L19 7"/>
    </svg>
  );
}

export function ChevronRightIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Chevron right</title><path d="m9 5 7 7-7 7"/>
    </svg>
  );
}

export function ChevronsLeftIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Previous page group</title><path d="m17 5-7 7 7 7M9 5l-7 7 7 7"/>
    </svg>
  );
}

export function ChevronsRightIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Next page group</title><path d="m7 5 7 7-7 7m8-14 7 7-7 7"/>
    </svg>
  );
}

export function ClapperboardIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Animation clapperboard</title><rect x="3" y="9" width="18" height="11.5" rx="1.5"/><path d="M3 9 20.5 4.5 21.5 8 3.5 12.5M8 7.8l2 3.2M13.5 6.3l2 3.2"/>
    </svg>
  );
}

export function ClockIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Clock</title><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
    </svg>
  );
}

export function CloseIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Close</title><path d="m6 6 12 12M18 6 6 18"/>
    </svg>
  );
}

export function CodeIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Code</title><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>
    </svg>
  );
}

export function ColumnsIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Table columns</title><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M9 4v16m6-16v16"/>
    </svg>
  );
}

export function ComboFlameIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Combo flame</title><path d="M13 3c2 2.8 5.5 4.8 5.5 9.5A6.5 6.5 0 0 1 12 19a6.5 6.5 0 0 1-6.5-6.5c0-2.5 1.2-4.6 3-6-.2 2 .8 3.2 2.2 3.5C10.5 7 11.4 4.8 13 3Z"/><path d="m9.5 15 2.5-3.5L14.5 15"/>
    </svg>
  );
}

export function CompanyIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Company</title><path d="M3.5 20V8.5L10 5.5V20Z M10 11L20.5 7V20H10Z M3.5 20H20.5"/><path d="M6.5 10.5v1m0 3v1m6-2v1m0 3v1m4.5-8v1m0 3v1m0 3v1"/>
    </svg>
  );
}

export function CreditCardIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Credit card</title><rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3 9h18m-15 6h4m-4 2h2"/>
    </svg>
  );
}

export function CriticalStarIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Critical hit star</title><polygon points="12 2 14.3 8.2 21 6.5 16.4 11.8 21.5 16.5 14.8 15.8 12 22 9.2 15.8 2.5 16.5 7.6 11.8 3 6.5 9.7 8.2"/>
    </svg>
  );
}

export function CurrencyIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Currency</title><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5c-.7-.7-1.8-1-3-1-1.8 0-3 .9-3 2.2 0 3.2 5.8 1.2 5.8 4.4 0 1.3-1.2 2.4-3.2 2.4-1.2 0-2.5-.4-3.4-1.3M12 6v12"/>
    </svg>
  );
}

export function DeleteIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Delete</title><path d="M4 7h16m-10-3h4m-8 3 1 13h10l1-13m-8 3v7m4-7v7"/>
    </svg>
  );
}

export function DocumentIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Document</title><path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M14 3.5v5h5M8 12h8m-8 3.5h8"/>
    </svg>
  );
}

export function DownloadIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Download</title><path d="M12 4v12m-5-5 5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>
    </svg>
  );
}

export function DpadIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Directional pad</title><path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6v-6Z"/><circle cx="12" cy="12" r="1.2"/>
    </svg>
  );
}

export function EditIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Edit</title><path d="m14.5 5.5 4 4M4 20l4.5-1 10.8-10.8a2.8 2.8 0 0 0-4-4L4.5 15 4 20Z"/><path d="M13 20h7"/>
    </svg>
  );
}

export function ElementFireIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Fire element</title><path d="M12.5 2.5c.8 3.2-1.8 4.8-2.2 7.2-.2 1.2.4 2.2 1.5 2.5-.2-1.6.9-2.8 2.2-3.7 2.5 2 4.5 4.4 4.5 7.2a6.5 6.5 0 1 1-13 0c0-3.4 2.4-6.3 5-9 .8-.8 1.5-2.1 2-4.2Z"/>
    </svg>
  );
}

export function ElementIceIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Ice element</title><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8"/><path d="m9.5 5 2.5 2 2.5-2M9.5 19l2.5-2 2.5 2M5 10.2l2.6.8-.6 2.6M19 10.2l-2.6.8.6 2.6"/>
    </svg>
  );
}

export function ElementSolarIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Solar element</title><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3m-15.1-7.1 2.1 2.1m8 8 2.1 2.1m0-12.2-2.1 2.1m-8 8-2.1 2.1"/>
    </svg>
  );
}

export function ElementVoidIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Void element</title><circle cx="12" cy="12" r="4"/><path d="M12 3a9 9 0 0 1 9 9M12 21a9 9 0 0 1-9-9M4.5 7.5a9 9 0 0 1 13-2M19.5 16.5a9 9 0 0 1-13 2"/>
    </svg>
  );
}

export function ElementVoltIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Volt element</title><polygon points="13.5 2.5 5.5 13 11.5 13 10.5 21.5 18.5 11 12.5 11"/><path d="M4 6.5 6.5 8M18 16l2.5 1.5"/>
    </svg>
  );
}

export function ElementWindIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Wind element</title><path d="M3 9h11.5a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h7.5a2 2 0 1 1-2 2"/>
    </svg>
  );
}

export function ErrorIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Error</title><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>
    </svg>
  );
}

export function ExternalLinkIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Open external link</title><path d="M13 4h7v7m0-7-9 9"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>
    </svg>
  );
}

export function FieldIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Model field</title><path d="M4 5h16M4 9h9m-9 4h16m-16 4h10"/><circle cx="18" cy="9" r="1"/>
    </svg>
  );
}

export function FileSpreadsheetIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Spreadsheet</title><path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M14 3.5v5h5M8 12h8M8 16h8M12 12v7"/>
    </svg>
  );
}

export function FilterIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Filter</title><path d="M3.5 5h17l-6.5 7v5l-4 2v-7L3.5 5Z"/>
    </svg>
  );
}

export function GachaTicketIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Summon ticket</title><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Z"/><path d="M9 5v14M13.5 9.5l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4 2-.3 1-2Z"/>
    </svg>
  );
}

export function GamepadIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Game controller</title><path d="M6.5 7h11a4 4 0 0 1 3.9 4.8l-.9 4.5a2.6 2.6 0 0 1-4.5 1.2L14.2 15.5H9.8L8 17.5a2.6 2.6 0 0 1-4.5-1.2l-.9-4.5A4 4 0 0 1 6.5 7Z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="15.5" cy="11" r="0.8"/><circle cx="17.5" cy="12.8" r="0.8"/>
    </svg>
  );
}

export function GlobeIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Globe</title><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c2.5 2.4 3.8 5.4 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3Z"/>
    </svg>
  );
}

export function GridIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Grid view</title><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>
    </svg>
  );
}

export function HashIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Sequence number</title><path d="M9 3 6.5 21M17.5 3 15 21M4 9h16M3 15h16"/>
    </svg>
  );
}

export function HeartHpIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Health heart</title><path d="M12 20.5 4.8 13.8a4.7 4.7 0 0 1 6.7-6.6L12 7.8l.5-.6a4.7 4.7 0 0 1 6.7 6.6L12 20.5Z"/><path d="M8.5 11.5h2l1-2 1.2 4 1-2h1.8"/>
    </svg>
  );
}

export function HistoryIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>History</title><path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 7.5v4.5l3 2"/>
    </svg>
  );
}

export function HomeIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Home</title><path d="m3 11 9-7 9 7v9h-6v-6H9v6H3v-9Z"/>
    </svg>
  );
}

export function ImageIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Image</title><rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="9" r="1.5"/><path d="m5 17 5-5 3.5 3 2.5-2 3 4"/>
    </svg>
  );
}

export function ImpactSlashIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Impact slash</title><path d="M4 20 20 4M8.5 19.5 19.5 8.5M4.5 15.5 15.5 4.5"/><path d="M3 10h4M17 14h4"/>
    </svg>
  );
}

export function InboxIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Notification inbox</title><path d="M4 4.5h16l2 10v5H2v-5l2-10Z"/><path d="M2.5 14h5l1.7 3h5.6l1.7-3h5"/>
    </svg>
  );
}

export function InfoIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Information</title><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>
    </svg>
  );
}

export function JobsIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Background jobs</title><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M9 4V2.5h6V4m-7 5h8m-8 4h8m-8 4h4"/>
    </svg>
  );
}

export function KatanaIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Katana blade</title><path d="M20.5 3.5c-4.5 1.8-9.3 6.2-13 11.4l2.2 2.2c5.2-3.7 9.6-8.5 10.8-13.6Z"/><path d="m6.2 13.6 4.2 4.2M7.5 16.5 4 20l1.5 1.5 3.5-3.5"/>
    </svg>
  );
}

export function KeyIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Access token</title><circle cx="8" cy="15.5" r="4.5"/><path d="m11.2 12.3 9.3-9.3m-3.5 3.5 2.5 2.5m-5-0 2.5 2.5"/>
    </svg>
  );
}

export function KeyboardIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Keyboard shortcuts</title><rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M6 9h.01m3 0h.01m3 0h.01m3 0h.01m3 0h.01M6 12h.01m3 0h.01m3 0h.01m3 0h.01m3 0h.01M7 15h10"/>
    </svg>
  );
}

export function KeyframeDiamondIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Animation keyframe</title><polygon points="12 3 21 12 12 21 3 12"/><polygon points="12 8 16 12 12 16 8 12"/>
    </svg>
  );
}

export function KnowledgeIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Knowledge</title><path d="M4 5.5c3.2-1.2 5.8-.8 8 1.2 2.2-2 4.8-2.4 8-1.2v14c-3.2-1.2-5.8-.8-8 1.2-2.2-2-4.8-2.4-8-1.2v-14Z"/><path d="M12 6.7v14m-5-11h2m6 0h2"/>
    </svg>
  );
}

export function LanguageIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Language</title><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3c2.5 2.4 3.8 5.4 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3Z"/><path d="m16 4 4 4m-1-4-4 4"/>
    </svg>
  );
}

export function LockIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Password</title><rect x="4.5" y="10" width="15" height="11" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>
    </svg>
  );
}

export function LogoutIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Sign out</title><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m4-4 4-4-4-4m4 4H8"/>
    </svg>
  );
}

export function LootChestIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Loot chest</title><rect x="3" y="8" width="18" height="12" rx="1.5"/><path d="M3 11.5h18M5 8V6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5V8"/><rect x="10.2" y="10" width="3.6" height="4" rx="0.6"/>
    </svg>
  );
}

export function MailIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Email</title><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m4 6 8 6 8-6"/>
    </svg>
  );
}

export function ManaCrystalIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Mana crystal</title><polygon points="12 2.5 18.5 9.5 12 21.5 5.5 9.5"/><path d="M5.5 9.5h13M12 2.5l-2.5 7 2.5 12 2.5-12-2.5-7Z"/>
    </svg>
  );
}

export function MapPinIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Location</title><path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>
    </svg>
  );
}

export function MechaHelmIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Mecha visor helm</title><path d="M4.5 11.5a7.5 7.5 0 0 1 15 0V17l-4 3.5h-7L4.5 17v-5.5Z"/><path d="M5.5 12h13l-1.5 3.5h-10L5.5 12ZM12 4V2m-5.5 3.5L4.5 3M17.5 5.5 19.5 3"/>
    </svg>
  );
}

export function MenuIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Menu</title><path d="M4 6h16M4 12h16M4 18h16"/>
    </svg>
  );
}

export function MessageIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Message</title><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-3.4-.7L4 20l1.5-3.6A7.1 7.1 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z"/><path d="M8.5 12h.01m3.5 0h.01m3.5 0h.01"/>
    </svg>
  );
}

export function ModelIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Data model</title><rect x="3.5" y="4" width="17" height="16" rx="1"/><path d="M3.5 9h17M9 9v11m6-11v11M3.5 14.5h17"/>
    </svg>
  );
}

export function MoonIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Moon</title><path d="M19.5 15.5A8.5 8.5 0 0 1 8.5 4.5a8.5 8.5 0 1 0 11 11Z"/>
    </svg>
  );
}

export function NotificationIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Notification</title><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 12h4"/><path d="M12 3V1.8"/>
    </svg>
  );
}

export function PartnerIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Partner contact</title><circle cx="9" cy="8" r="3"/><path d="M3.5 19c.5-2.9 2.5-4.5 5.5-4.5 2.2 0 3.8.9 4.7 2.6"/><rect x="14" y="5" width="6.5" height="11" rx="1"/><path d="M15.7 8h3.1m-3.1 2.7h3.1m-3.1 2.7h1.7"/><path d="M15.5 20h4"/>
    </svg>
  );
}

export function PauseIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Pause</title><path d="M8 5h3v14H8zm5 0h3v14h-3z"/>
    </svg>
  );
}

export function PhoneIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Phone call</title><path d="M7.2 3.5h3l1.4 4.1-2.1 1.8a15.6 15.6 0 0 0 5.1 5.1l1.8-2.1 4.1 1.4v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 5.2 5.7a2 2 0 0 1 2-2.2Z"/>
    </svg>
  );
}

export function PlayIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Play</title><path d="m8 5 11 7-11 7V5Z"/>
    </svg>
  );
}

export function PotionFlaskIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Potion flask</title><path d="M9.5 3h5M10.5 3v4.5L5.2 16a3.5 3.5 0 0 0 3 5.2h7.6a3.5 3.5 0 0 0 3-5.2L13.5 7.5V3"/><path d="M7.2 14.5h9.6"/><circle cx="10.5" cy="17.5" r="0.9"/><circle cx="14" cy="16.5" r="0.7"/>
    </svg>
  );
}

export function QuestScrollIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Quest scroll</title><path d="M6.5 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-11"/><path d="M6.5 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2 2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z"/><path d="M11 9h5.5M11 12.5h5.5M11 16h3.5"/>
    </svg>
  );
}

export function RadarPingIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Tactical radar</title><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12 18.2 5.8"/><circle cx="15.5" cy="14.5" r="1"/>
    </svg>
  );
}

export function RefreshIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Refresh</title><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2"/>
    </svg>
  );
}

export function RelationIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Model relation</title><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m7.4 11 9.2-4m-9.2 6 9.2 4"/>
    </svg>
  );
}

export function SaveIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Save</title><path d="M5 3.5h12l3.5 3.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M8 3.5v5h8v-5M8 21v-8h8v8"/>
    </svg>
  );
}

export function SearchIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Search</title><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>
    </svg>
  );
}

export function SecurityIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Security policy</title><path d="M12 3 20 6v5.5c0 4.6-3 7.6-8 9.5-5-1.9-8-4.9-8-9.5V6l8-3Z"/><path d="m8.5 12 2.3 2.3 4.8-5"/>
    </svg>
  );
}

export function SendIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Send message</title><path d="m21.5 2.5-7 19-4-8-8-4 19-7Z"/><path d="m10.5 13.5 5-5"/>
    </svg>
  );
}

export function SettingsIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Settings</title><path d="M12 3.5v2m0 13v2m8.5-8.5h-2m-13 0h-2m14.5-6-1.4 1.4m-9.2 9.2L6 18m12 0-1.4-1.4m-9.2-9.2L6 6"/><circle cx="12" cy="12" r="6.3"/><circle cx="12" cy="12" r="2"/>
    </svg>
  );
}

export function ShieldCrestIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Shield crest</title><path d="M12 2.5 19.5 5.5v6c0 4.6-3.1 8-7.5 10-4.4-2-7.5-5.4-7.5-10v-6L12 2.5Z"/><path d="M12 6.5v11M8.5 10.5h7"/>
    </svg>
  );
}

export function ShurikenIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Shuriken star</title><path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/><circle cx="12" cy="12" r="2"/>
    </svg>
  );
}

export function SignalOffIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Signal disconnected</title><path d="m3 3 18 18M8.5 8.5A11 11 0 0 0 4 18m5.5-5.5a7 7 0 0 0-2.4 2.4m6.2-6.2a7 7 0 0 1 4.7 2.2m-1.5-5.4A11 11 0 0 1 20 18m-8-1v.1"/>
    </svg>
  );
}

export function SignalIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Signal</title><path d="M4 18a11 11 0 0 1 16 0M7 15a7 7 0 0 1 10 0m-7-3a3 3 0 0 1 4 0m-2 6v.1"/>
    </svg>
  );
}

export function SkillNodeIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Skill tree node</title><circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M10.7 7.7 6.8 15.8M13.3 7.7l3.9 8.1M8 18h8"/>
    </svg>
  );
}

export function SmartphoneIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Smartphone</title><rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M10 5h4m-4 13h4"/>
    </svg>
  );
}

export function SortAscendingIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Sort ascending</title><path d="M12 19V5m-6 6 6-6 6 6"/>
    </svg>
  );
}

export function SortDescendingIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Sort descending</title><path d="M12 5v14m-6-6 6 6 6-6"/>
    </svg>
  );
}

export function SortIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Sort</title><path d="M8 5v14m-4-4 4 4 4-4M16 19V5m-4 4 4-4 4 4"/>
    </svg>
  );
}

export function SparkleIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Sparkle</title><path d="m12 2 1.8 7.2L21 12l-7.2 1.8L12 21l-1.8-7.2L3 12l7.2-2.8L12 2Z"/><path d="m19 14 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z"/>
    </svg>
  );
}

export function SpeechBurstIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Manga shout bubble</title><polygon points="4 6 8 7.5 11.5 3.5 14.5 7 20 5 18.5 10.5 22 13.5 17.5 15.5 18.5 20 13 17.5 8 20.5 8.5 16 3 15 6 11"/>
    </svg>
  );
}

export function StoryIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Story</title><path d="M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5"/>
    </svg>
  );
}

export function SunIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Sun</title><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>
    </svg>
  );
}

export function TagIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Tag</title><path d="m20.5 13.5-7 7a2 2 0 0 1-2.8 0l-7.2-7.2V3.5h9.8l7.2 7.2a2 2 0 0 1 0 2.8Z"/><circle cx="8" cy="8" r="1.25"/>
    </svg>
  );
}

export function TeamIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Team</title><circle cx="12" cy="7" r="2.8"/><circle cx="5" cy="9" r="2.1"/><circle cx="19" cy="9" r="2.1"/><path d="M7 19c.4-3.2 2-4.8 5-4.8s4.6 1.6 5 4.8m-14.5-.5c.3-2.3 1.3-3.5 3.2-3.8m13.8 3.8c-.3-2.3-1.3-3.5-3.2-3.8"/>
    </svg>
  );
}

export function TrophyCrownIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Trophy crown</title><path d="M3.5 18.5h17l1-10.5-5 4-4.5-6.5L7.5 12l-5-4 1 10.5Z"/><path d="M5 21h14"/><circle cx="12" cy="4.5" r="1"/>
    </svg>
  );
}

export function UploadIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Upload</title><path d="M12 16V4m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>
    </svg>
  );
}

export function UserIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>User</title><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.7-3.4 3.4-5.5 7.5-5.5s6.8 2.1 7.5 5.5"/>
    </svg>
  );
}

export function UsersIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Users</title><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3.5 20c.4-3.2 2.2-5 5.5-5s5.1 1.8 5.5 5m.5-4.5c3.3 0 5 1.6 5.5 4.5"/>
    </svg>
  );
}

export function VisibilityOffIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Hide password</title><path d="m3 3 18 18M10.6 6.6c.5-.1.9-.1 1.4-.1 6.3 0 9.5 5.5 9.5 5.5a16 16 0 0 1-3 3.7M6.2 6.8C3.8 8.3 2.5 12 2.5 12s3.2 5.5 9.5 5.5c.8 0 1.6-.1 2.3-.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>
    </svg>
  );
}

export function VisibilityIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Show password</title><path d="M2.5 12s3.2-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.2 5.5-9.5 5.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.5"/>
    </svg>
  );
}

export function VolumeOffIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Mute sound</title><path d="M4 10v4h4l5 4V6l-5 4H4Zm11-1 6 6m0-6-6 6"/>
    </svg>
  );
}

export function VolumeIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Volume</title><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-1a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/>
    </svg>
  );
}

export function WarningIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Warning</title><path d="M12 3.5 22 20H2L12 3.5Z"/><path d="M12 9v5m0 3h.01"/>
    </svg>
  );
}

export function WorkflowIcon({ size = 18, width, height, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={width ?? size} height={height ?? size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <title>Workflow</title><rect x="3.5" y="3.5" width="6" height="5" rx="1"/><rect x="14.5" y="15.5" width="6" height="5" rx="1"/><circle cx="17.5" cy="6" r="2.5"/><path d="M9.5 6h3.5a4.5 4.5 0 0 1 4.5 4.5v5m-14-7v4.5a3.5 3.5 0 0 0 3.5 3.5h7.5"/>
    </svg>
  );
}
