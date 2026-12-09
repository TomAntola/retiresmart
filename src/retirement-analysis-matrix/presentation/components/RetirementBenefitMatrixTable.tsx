import type { RetirementBenefitMatrix } from '../../domain/models/RetirementBenefitModels';
import { findMaximumValueIndices } from '../../../shared/presentation/findMaximumValueIndices';

interface RetirementBenefitMatrixTableProps {
  matrix: RetirementBenefitMatrix;
}

export function RetirementBenefitMatrixTable({
  matrix,
}: RetirementBenefitMatrixTableProps) {
  const projections = Object.values(matrix.claimingAgeBenefits);

  if (projections.length === 0) {
    return null;
  }

  const projectionAges = Object.keys(
    projections[0].cumulativeBenefitAmountByAge,
  );

  return (
    <>
      <h3>Retirement Benefit Matrix</h3>

      <div className="advantage-explanation">
        <h4>Understanding This Matrix</h4>

        <p>
          <strong>Projection Age:</strong> Each row represents the age at which
          cumulative retirement benefits are evaluated.
        </p>

        <p>
          <strong>Claiming Age:</strong> Each column represents the age at which
          Social Security benefits begin.
        </p>

        <p>
          <strong>Cell Values:</strong> Each value shows the total cumulative Social
          Security benefits collected by the projection age and claiming strategy
          shown.
        </p>

        <p>
          <strong>Row maximum:</strong> The highest cumulative benefit at each
          projection age is highlighted in green and bold. Tied values share the
          highlight.
        </p>

        <p>
          <strong>How to read the matrix:</strong> Earlier claiming ages generally
          produce higher cumulative benefits at younger ages because payments start
          sooner. Delayed claiming ages may eventually overtake earlier strategies as
          larger monthly benefit amounts accumulate over time.
        </p>
      </div>

      <div
        className="retirement-benefit-table-scroll"
        role="region"
        aria-label="Retirement benefit matrix"
        tabIndex={0}
      >
        <table className="retirement-benefit-table">
          <thead>
            <tr>
              <th>Projection</th>
              <th
                colSpan={projections.length}
                style={{ textAlign: 'center' }}
              >
                Claiming Age
              </th>
            </tr>
            <tr>
              <th>Age</th>
              {projections.map((projection) => (
                <th key={projection.claimingAge}>
                  {projection.claimingAge}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projectionAges.map((projectionAge) => {
              const maximumValueIndices = findMaximumValueIndices(
                projections.map(
                  (projection) =>
                    projection.cumulativeBenefitAmountByAge[
                      Number(projectionAge)
                    ],
                ),
              );

              return (
                <tr key={projectionAge}>
                  <td style={{fontWeight: 'bold'}}>{projectionAge}</td>

                  {projections.map((projection, projectionIndex) => {
                    const value =
                      projection.cumulativeBenefitAmountByAge[
                        Number(projectionAge)
                      ];

                    return (
                      <td
                        key={projection.claimingAge}
                        className={
                          maximumValueIndices.has(projectionIndex)
                            ? 'matrix-cell--row-maximum'
                            : undefined
                        }
                      >
                        {value === undefined
                          ? ''
                          : value.toLocaleString('en-US', {
                              style: 'currency',
                              currency: 'USD',
                              maximumFractionDigits: 0,
                            })}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
