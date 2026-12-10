import { forwardRef, useId, type SVGProps } from 'react';

export type MoonwitnessCrestIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const MoonwitnessCrestIcon = forwardRef<SVGSVGElement, MoonwitnessCrestIconProps>(function MoonwitnessCrestIcon(
  { size = 24, title, ...props },
  ref
) {
  const titleId = useId();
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
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
      <path d="M19.5 12.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
});

MoonwitnessCrestIcon.displayName = 'MoonwitnessCrestIcon';

export { MoonwitnessCrestIcon };