import { forwardRef, useId, type SVGProps } from 'react';

export type MythosArchIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const MythosArchIcon = forwardRef<SVGSVGElement, MythosArchIconProps>(function MythosArchIcon(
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
      <path d="M8 20V8a4 4 0 0 1 8 0v12" />
      <path d="M12 4v4" />
    </svg>
  );
});

MythosArchIcon.displayName = 'MythosArchIcon';

export { MythosArchIcon };