import { forwardRef, useId, type SVGProps } from 'react';

export type WorldEmblemIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
  variant?: 'earth' | 'mars' | 'moon' | 'saturn' | 'jupiter';
};

const WorldEmblemIcon = forwardRef<SVGSVGElement, WorldEmblemIconProps>(function WorldEmblemIcon(
  { size = 24, title, variant = 'earth', ...props },
  ref
) {
  const titleId = useId();
  
  const variants = {
    earth: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a10 10 0 0 1 0 20" />
        <path d="M2 12a10 10 0 0 0 20 0" />
        <path d="M7 12c0-2.5 3-4.5 5-4.5s5 2 5 4.5" />
      </>
    ),
    mars: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v8" />
        <path d="M8 12h8" />
      </>
    ),
    moon: (
      <>
        <path d="M19.5 12.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
      </>
    ),
    saturn: (
      <>
        <circle cx="12" cy="12" r="6" />
        <ellipse cx="12" cy="12" rx="13" ry="3" />
      </>
    ),
    jupiter: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M4 12c0-3 5-5 8-5s8 2 8 5" />
        <path d="M12 4v16" />
        <ellipse cx="12" cy="12" rx="8" ry="2" />
      </>
    ),
  };

  return (
    <svg
      ref={ref}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
      height={size}
      role={title ? 'img' : undefined}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      {variants[variant]}
    </svg>
  );
});

WorldEmblemIcon.displayName = 'WorldEmblemIcon';

export { WorldEmblemIcon };

// Factory function for dynamic emblem by ID
export function WorldEmblemById(id: string) {
  const map: Record<string, 'earth' | 'mars' | 'moon' | 'saturn' | 'jupiter'> = {
    earth: 'earth',
    mars: 'mars',
    moon: 'moon',
    saturn: 'saturn',
    jupiter: 'jupiter',
  };
  return WorldEmblemIcon;
}