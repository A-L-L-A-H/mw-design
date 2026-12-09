import { forwardRef, useId, type SVGProps } from 'react';

export type RocksoulCubeIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
  title?: string;
  size?: number | string;
};

const RocksoulCubeIcon = forwardRef<SVGSVGElement, RocksoulCubeIconProps>(function RocksoulCubeIcon(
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
      <path d="M21 9l-9 5-9-5" />
      <path d="M3 14v5l9 5 9-5v-5" />
      <path d="M12 4v11" />
      <path d="M3 14l9-5 9 5" />
    </svg>
  );
});

RocksoulCubeIcon.displayName = 'RocksoulCubeIcon';

export { RocksoulCubeIcon };