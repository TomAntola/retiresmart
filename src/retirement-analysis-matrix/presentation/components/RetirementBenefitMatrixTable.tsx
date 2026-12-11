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
            <th colSpan={projections.length} style={{ textAlign: 'center' }}>
              Claiming Age
            </th>
          </tr>
          <tr>
            <th>Age</th>
            {projections.map((projection) => (
              <th key={projection.claimingAge}>{projection.claimingAge}</th>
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
                <td style={{ fontWeight: 'bold' }}>{projectionAge}</td>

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
  );
}
