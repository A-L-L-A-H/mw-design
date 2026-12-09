import { forwardRef, useId, type SVGProps } from 'react';

export type QalamNibIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const QalamNibIcon = forwardRef<SVGSVGElement, QalamNibIconProps>(function QalamNibIcon(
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
      <path d="M21 3L7 17l-4 1 1-4L17 7 21 3z" />
      <path d="M13 11l4-4" />
    </svg>
  );
});

QalamNibIcon.displayName = 'QalamNibIcon';

export { QalamNibIcon };