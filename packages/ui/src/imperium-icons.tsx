import { forwardRef, useId, type SVGProps } from "react";

export type SearchLensIconProps = Omit<SVGProps<SVGSVGElement>, "children" | "title"> & {
  title?: string;
  size?: number | string;
};

const SearchLensIcon = forwardRef<SVGSVGElement, SearchLensIconProps>(function SearchLensIcon(
  { size = 24, title, ...props },
  ref,
) {
  const titleId = useId();
  return (
    <svg
      ref={ref}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
      fill="none"
      height={size}
      role={title ? "img" : undefined}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <circle cx="11" cy="11" r="7" />
      <path d="m16 16 5 5M8 11h6" />
    </svg>
  );
});

SearchLensIcon.displayName = "SearchLensIcon";
export { SearchLensIcon };
