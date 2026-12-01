import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "@moonwitness/ui/components/error-state";

export type SectionErrorBoundaryProps = {
  sectionId: string;
  sectionTitle: string;
  children: ReactNode;
};

type SectionErrorBoundaryState = { error: Error | null };

/**
 * Isolates a catalog section (ISS-0026): a render crash degrades to an inline
 * ErrorState with a retry, instead of blanking the entire catalog.
 *
 * The fallback renders with `fx={false}` on purpose — the recovery surface must
 * not depend on the PixelFX machinery that may be involved in the failure.
 */
export class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  state: SectionErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): SectionErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(
      `[catalog] section "${this.props.sectionId}" failed to render`,
      error,
      info.componentStack,
    );
  }

  private handleRetry = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    if (this.state.error) {
      return (
        <ErrorState
          stateSlug="unexpected-failure"
          basePath={import.meta.env.BASE_URL}
          code="Section error"
          title={`The “${this.props.sectionTitle}” section hit an error`}
          description="The rest of the catalog keeps working. Retry this section; if the problem persists, reload the page."
          onRetry={this.handleRetry}
          retryLabel="Retry section"
          fx={false}
        />
      );
    }
    return this.props.children;
  }
}
