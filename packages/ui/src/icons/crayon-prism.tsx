import { forwardRef, useId, type SVGProps } from 'react';

export type CrayonPrismIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const CrayonPrismIcon = forwardRef<SVGSVGElement, CrayonPrismIconProps>(function CrayonPrismIcon(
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
      <path d="M19 3l-1 1-4 4-3 3-2 2-1 1" />
      <path d="M5 19l1-1 4-4 3-3 2-2 1-1" />
      <polygon points="8 16 12 12 16 16 12 20" />
    </svg>
  );
});

CrayonPrismIcon.displayName = 'CrayonPrismIcon';

export { CrayonPrismIcon };