import { forwardRef, useId, type SVGProps } from 'react';

export type SidraPolyhedronIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const SidraPolyhedronIcon = forwardRef<SVGSVGElement, SidraPolyhedronIconProps>(function SidraPolyhedronIcon(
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
      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
      <path d="M12 22V12" />
      <path d="M22 8.5L12 12" />
      <path d="M2 8.5L12 12" />
      <path d="M12 12L12 2" />
      <path d="M12 12L22 15.5" />
      <path d="M12 12L2 15.5" />
    </svg>
  );
});

SidraPolyhedronIcon.displayName = 'SidraPolyhedronIcon';

export { SidraPolyhedronIcon };