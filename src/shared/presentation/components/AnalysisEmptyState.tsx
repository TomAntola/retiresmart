interface AnalysisEmptyStateProps {
  message: string;
}

export function AnalysisEmptyState({ message }: AnalysisEmptyStateProps) {
  return (
    <section className="analysis-results" aria-label="Next steps">
      <p>{message}</p>
    </section>
  );
}
