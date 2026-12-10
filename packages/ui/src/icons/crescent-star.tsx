import { forwardRef, useId, type SVGProps } from 'react';

export type CrescentStarIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const CrescentStarIcon = forwardRef<SVGSVGElement, CrescentStarIconProps>(function CrescentStarIcon(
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
      <path d="M19.5 12.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
      <path d="M12 8l2 4 5 1-3 3 1 5-4-3-4 3 1-5 5-1Z" />
    </svg>
  );
});

CrescentStarIcon.displayName = 'CrescentStarIcon';

export { CrescentStarIcon };