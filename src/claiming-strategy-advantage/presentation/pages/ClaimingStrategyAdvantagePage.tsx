import { useMemo } from 'react';

import type { GenerateRetirementBenefitMatrixRequest } from '../../../retirement-analysis-matrix/application/models/GenerateRetirementBenefitMatrixModels';
import { CLAIMING_AGES } from '../../../retirement-analysis-matrix/domain/rules/BenefitRules';
import { AnalysisEmptyState } from '../../../shared/presentation/components/AnalysisEmptyState';
import type { GenerateClaimingStrategyAdvantageMatrixRequest } from '../../application/models/GenerateClaimingStrategyAdvantageMatrixModels';
import { generateClaimingStrategyAdvantageMatrix } from '../../application/services/GenerateClaimingStrategyAdvantageMatrix';
import { ClaimingStrategyAdvantageMatrixTable } from '../components/ClaimingStrategyAdvantageMatrixTable';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
});

interface ClaimingStrategyAdvantagePageProps {
  request: GenerateRetirementBenefitMatrixRequest | null;
  baselineClaimingAge: number;
  advantageClaimingAges: number[];
  onBaselineClaimingAgeChange: (claimingAge: number) => void;
  onAdvantageClaimingAgesChange: (claimingAges: number[]) => void;
}

export function ClaimingStrategyAdvantagePage({
  request,
  baselineClaimingAge,
  advantageClaimingAges,
  onBaselineClaimingAgeChange,
  onAdvantageClaimingAgesChange,
}: ClaimingStrategyAdvantagePageProps) {
  const response = useMemo(() => {
    if (!request) {
      return null;
    }

    const advantageRequest: GenerateClaimingStrategyAdvantageMatrixRequest = {
      ...request,
      baselineClaimingAge,
      advantageClaimingAges,
    };

    return generateClaimingStrategyAdvantageMatrix(advantageRequest);
  }, [request, baselineClaimingAge, advantageClaimingAges]);

  return (
    <section className="analysis-page">
      <header className="analysis-page__heading">
        <p className="analysis-page__eyebrow">Retirement planning analysis</p>
        <h2>Claiming Strategy Advantage</h2>
        <p>
          Compare cumulative retirement benefits at each projection age against
          a baseline claiming age.
        </p>
      </header>

      <section
        className="advantage-settings"
        aria-labelledby="advantage-settings-heading"
      >
        <h3 id="advantage-settings-heading">Comparison settings</h3>
        <div className="advantage-settings__fields">
          <div className="advantage-settings__baseline">
            <label htmlFor="baseline-claiming-age">Baseline claiming age</label>
            <select
              id="baseline-claiming-age"
              value={baselineClaimingAge}
              onChange={(event) =>
                onBaselineClaimingAgeChange(Number(event.target.value))
              }
            >
              {CLAIMING_AGES.map((claimingAge) => (
                <option key={claimingAge} value={claimingAge}>
                  Age {claimingAge}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="advantage-settings__ages">
            <legend>Claiming ages to compare</legend>
            <p>Select the claiming strategies to include in the matrix.</p>
            <div className="advantage-settings__age-options">
              {CLAIMING_AGES.map((claimingAge) => (
                <label key={claimingAge}>
                  <input
                    type="checkbox"
                    checked={advantageClaimingAges.includes(claimingAge)}
                    onChange={() =>
                      onAdvantageClaimingAgesChange(
                        advantageClaimingAges.includes(claimingAge)
                          ? advantageClaimingAges.filter(
                              (age) => age !== claimingAge,
                            )
                          : [...advantageClaimingAges, claimingAge].sort(
                              (first, second) => first - second,
                            ),
                      )
                    }
                  />
                  {claimingAge}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <p className="advantage-settings__hint">
          Set these options, then select Calculate in Shared retirement inputs
          above.
        </p>
      </section>

      {response && !response.isSuccessful && (
        <section
          className="advantage-errors"
          role="alert"
          aria-labelledby="advantage-errors-heading"
        >
          <h3 id="advantage-errors-heading">
            Review your claiming strategy details
          </h3>
          <ul>
            {response.validationErrors.map((error, index) => (
              <li key={`${error}-${index}`}>{error}</li>
            ))}
          </ul>
        </section>
      )}

      {response?.isSuccessful && (
        <section
          className="analysis-results advantage-results"
          aria-labelledby="advantage-results-heading"
        >
          <h3 id="advantage-results-heading">Benefit advantage by age</h3>
          <section className="advantage-insights" aria-label="Key insights">
            <article className="advantage-insight">
              <h4>Largest lifetime advantage</h4>
              {response.insights.largestLifetimeAdvantage ? (
                <>
                  <p className="advantage-insight__amount advantage-positive">
                    {currencyFormatter.format(
                      response.insights.largestLifetimeAdvantage
                        .advantageAmount,
                    )}
                  </p>
                  <ul>
                    {response.insights.largestLifetimeAdvantage.positions.map(
                      ({ claimingAge, projectionAge }) => (
                        <li key={`${claimingAge}-${projectionAge}`}>
                          Claim at age {claimingAge} by age {projectionAge}
                        </li>
                      ),
                    )}
                  </ul>
                </>
              ) : (
                <p>No advantage over the baseline was observed.</p>
              )}
            </article>
            <article className="advantage-insight">
              <h4>
                Best claiming strategy at age{' '}
                {request?.expectedLifeExpectancyAge}
              </h4>
              <p className="advantage-insight__strategy-label">
                {response.insights.bestStrategiesAtLifeExpectancy.claimingAges
                  .length > 1
                  ? 'Tied optimal strategies'
                  : 'Optimal strategy'}
              </p>
              <ul className="advantage-insight__strategies">
                {response.insights.bestStrategiesAtLifeExpectancy.claimingAges.map(
                  (claimingAge) => (
                    <li key={claimingAge}>Claim at age {claimingAge}</li>
                  ),
                )}
              </ul>
              <p className="advantage-insight__detail">
                {currencyFormatter.format(
                  response.insights.bestStrategiesAtLifeExpectancy
                    .advantageAmount,
                )}{' '}
                compared with the baseline at age{' '}
                {request?.expectedLifeExpectancyAge}.
              </p>
            </article>
          </section>
          <div className="analysis-explanation">
            <h3>Understanding This Matrix</h3>

            <p>
              <strong>Negative values:</strong> Claiming earlier has produced
              more total lifetime income so far.
            </p>

            <p>
              <strong>Positive values:</strong> Delaying benefits has recovered
              the missed payments and is now producing more total lifetime
              income.
            </p>

            <p>
              <strong>Zero values:</strong> The selected strategy and the
              baseline strategy are tied.
            </p>

            <p>
              <strong>Row maximum:</strong> The highest value at each projection
              age is highlighted in green and bold. Tied values share the
              highlight.
            </p>

            <p>
              <strong>Break-even transitions:</strong> For each strategy, the
              first transition from negative to positive marks the age at which
              delaying benefits becomes financially advantageous. The transition
              is highlighted in that strategy's column. A dashed outline
              distinguishes it from the row-maximum highlight.
            </p>
          </div>
          <ClaimingStrategyAdvantageMatrixTable
            baselineClaimingAge={baselineClaimingAge}
            matrix={response.claimingStrategyAdvantageMatrix}
            breakEvenTransitions={response.insights.breakEvenTransitions}
          />{' '}
        </section>
      )}
      {!response && (
        <AnalysisEmptyState message="Complete the Shared Retirement Inputs panel and click Calculate to generate claiming strategy analysis." />
      )}
    </section>
  );
}
