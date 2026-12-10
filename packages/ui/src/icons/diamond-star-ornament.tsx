import { forwardRef, useId, type SVGProps } from 'react';

export type DiamondStarOrnamentIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const DiamondStarOrnamentIcon = forwardRef<SVGSVGElement, DiamondStarOrnamentIconProps>(function DiamondStarOrnamentIcon(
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
      <polygon points="12 2 19 8 19 16 12 22 5 16 5 8" />
      <polygon points="12 6 16 10 16 14 12 18 8 14 8 10" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
});

DiamondStarOrnamentIcon.displayName = 'DiamondStarOrnamentIcon';

export { DiamondStarOrnamentIcon };