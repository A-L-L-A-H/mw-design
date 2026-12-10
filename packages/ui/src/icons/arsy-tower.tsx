import { forwardRef, useId, type SVGProps } from 'react';

export type ArsyTowerIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const ArsyTowerIcon = forwardRef<SVGSVGElement, ArsyTowerIconProps>(function ArsyTowerIcon(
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
      <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" />
      <path d="M12 7v10" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  );
});

ArsyTowerIcon.displayName = 'ArsyTowerIcon';

export { ArsyTowerIcon };