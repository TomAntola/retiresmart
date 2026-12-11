import { useMemo } from 'react';

import type { GenerateRetirementBenefitMatrixRequest } from '../../application/models/GenerateRetirementBenefitMatrixModels';
import { generateRetirementBenefitMatrix } from '../../application/services/GenerateRetirementBenefitMatrix';
import { AnalysisEmptyState } from '../../../shared/presentation/components/AnalysisEmptyState';
import { RetirementBenefitMatrixTable } from '../components/RetirementBenefitMatrixTable';

interface RetirementBenefitMatrixPageProps {
  request: GenerateRetirementBenefitMatrixRequest | null;
}

export function RetirementBenefitMatrixPage({
  request,
}: RetirementBenefitMatrixPageProps) {
  const response = useMemo(
    () => (request ? generateRetirementBenefitMatrix(request) : null),
    [request],
  );

  return (
    <section
      className="analysis-page"
      aria-label="Retirement benefit matrix results"
    >
      <header className="analysis-page__heading">
        <p className="analysis-page__eyebrow">Retirement planning analysis</p>
        <h2>Retirement Benefit Matrix</h2>
        <p>
          Compare cumulative Social Security benefits across claiming strategies
          and projection ages.
        </p>
      </header>

      {!response && (
        <AnalysisEmptyState message="Enter your retirement inputs in the Shared Retirement Inputs panel and click the Calculate button to generate the retirement benefit matrix." />
      )}

      {response && !response.isSuccessful && (
        <div className="analysis-validation-errors" role="alert">
          <ul>
            {response.validationErrors.map((error, index) => (
              <li key={`${error}-${index}`}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {response?.isSuccessful && (
        <div className="analysis-results">
          <div className="analysis-explanation">
            <h3>Understanding This Matrix</h3>

            <p>
              <strong>Projection Age:</strong> Each row represents the age at
              which cumulative retirement benefits are evaluated.
            </p>

            <p>
              <strong>Claiming Age:</strong> Each column represents the age at
              which Social Security benefits begin.
            </p>

            <p>
              <strong>Cell Values:</strong> Each value shows the total
              cumulative Social Security benefits collected by the projection
              age and claiming strategy shown.
            </p>

            <p>
              <strong>Row maximum:</strong> The highest cumulative benefit at
              each projection age is highlighted in green and bold. Tied values
              share the highlight.
            </p>

            <p>
              <strong>How to read the matrix:</strong> Earlier claiming ages
              generally produce higher cumulative benefits at younger ages
              because payments start sooner. Delayed claiming ages may
              eventually overtake earlier strategies as larger monthly benefit
              amounts accumulate over time.
            </p>
          </div>
          <RetirementBenefitMatrixTable matrix={response.matrix} />
        </div>
      )}
    </section>
  );
}
