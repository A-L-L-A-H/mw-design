import { forwardRef, useId, type SVGProps } from 'react';

export type AwsScalesIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const AwsScalesIcon = forwardRef<SVGSVGElement, AwsScalesIconProps>(function AwsScalesIcon(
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
      <path d="M12 3v6" />
      <path d="M5 12l7 7 7-7" />
      <path d="M8 19h8" />
      <circle cx="8" cy="19" r="1.5" />
      <circle cx="16" cy="19" r="1.5" />
    </svg>
  );
});

AwsScalesIcon.displayName = 'AwsScalesIcon';

export { AwsScalesIcon };