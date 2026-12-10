import { forwardRef, useId, type SVGProps } from 'react';

export type SinCanMirrorIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const SinCanMirrorIcon = forwardRef<SVGSVGElement, SinCanMirrorIconProps>(function SinCanMirrorIcon(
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
      <ellipse cx="12" cy="12" rx="10" ry="8" />
      <path d="M12 4v16" />
      <path d="M4 12h16" />
      <path d="M8 12c0-2 2-3 4-3s4 1 4 3" />
    </svg>
  );
});

SinCanMirrorIcon.displayName = 'SinCanMirrorIcon';

export { SinCanMirrorIcon };