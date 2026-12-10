import { forwardRef, useId, type SVGProps } from 'react';

export type OctagramMandalaIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const OctagramMandalaIcon = forwardRef<SVGSVGElement, OctagramMandalaIconProps>(function OctagramMandalaIcon(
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
      <polygon points="12 2 15 8 22 9 15 10 12 16 15 22 9 22 2 16 9 10 16 2 9 10 16 16 22 9" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
});

OctagramMandalaIcon.displayName = 'OctagramMandalaIcon';

export { OctagramMandalaIcon };