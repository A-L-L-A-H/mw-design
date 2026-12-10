import { forwardRef, useId, type SVGProps } from 'react';

export type CrownEmblemIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const CrownEmblemIcon = forwardRef<SVGSVGElement, CrownEmblemIconProps>(function CrownEmblemIcon(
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
      <path d="M4 20h16" />
      <path d="M6 20V12l4-4 4 4v8" />
      <path d="M14 20V12l4-4 4 4v8" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
});

CrownEmblemIcon.displayName = 'CrownEmblemIcon';

export { CrownEmblemIcon };