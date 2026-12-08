import { forwardRef, useId, type SVGProps } from "react";

type ImperiumIconProps = Omit<SVGProps<SVGSVGElement>, "children" | "title"> & {
  title?: string;
  size?: number | string;
};

function useImperiumIcon(title: string | undefined) {
  return { titleId: useId(), decorative: !title };
}

export type ScriptureFolioProps = ImperiumIconProps;

const ScriptureFolio = forwardRef<SVGSVGElement, ScriptureFolioProps>(function ScriptureFolio(
  { size = 24, title, ...props },
  ref,
) {
  const { titleId, decorative } = useImperiumIcon(title);
  return (
    <svg
      ref={ref}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : titleId}
      fill="none"
      height={size}
      role={decorative ? undefined : "img"}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      {decorative ? null : <title id={titleId}>{title}</title>}
      <path d="M12 5c-2-1.5-5-2-8-1v14c3-1 6-.5 8 1m0-14c2-1.5 5-2 8-1v14c-3-1-6-.5-8 1m0-14v14M7 9h2m6 0h2M7 13h2m6 0h2" />
    </svg>
  );
});

ScriptureFolio.displayName = "ScriptureFolio";
export { ScriptureFolio };

export type MtimeHorizonProps = ImperiumIconProps;

const MtimeHorizon = forwardRef<SVGSVGElement, MtimeHorizonProps>(function MtimeHorizon(
  { size = 24, title, ...props },
  ref,
) {
  const { titleId, decorative } = useImperiumIcon(title);
  return (
    <svg
      ref={ref}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : titleId}
      fill="none"
      height={size}
      role={decorative ? undefined : "img"}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      {decorative ? null : <title id={titleId}>{title}</title>}
      <path d="M3 18h18M5 15a7 7 0 0 1 14 0M12 4v3m-5 1 2 2m8-2-2 2" />
    </svg>
  );
});

MtimeHorizon.displayName = "MtimeHorizon";
export { MtimeHorizon };
