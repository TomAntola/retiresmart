import { useState } from 'react';

import type { GenerateRetirementBenefitMatrixRequest } from './retirement-analysis-matrix/application/models/GenerateRetirementBenefitMatrixModels';
import { BenefitInputForm } from './retirement-analysis-matrix/presentation/components/BenefitInputForm';
import {
  CLAIMING_AGES,
  DEFAULT_ANALYSIS_END_AGE,
  MINIMUM_CLAIMING_AGE,
} from './retirement-analysis-matrix/domain/rules/BenefitRules';
import { RetirementBenefitMatrixPage } from './retirement-analysis-matrix/presentation/pages/RetirementBenefitMatrixPage';
import { ClaimingStrategyAdvantagePage } from './claiming-strategy-advantage/presentation/pages/ClaimingStrategyAdvantagePage';
import './shared/presentation/styles/application-shell.css';
import './shared/presentation/styles/analysis-pages.css';
import './shared/presentation/styles/analysis-tables.css';
import './claiming-strategy-advantage/presentation/ClaimingStrategyAdvantage.css';
import './retirement-analysis-matrix/presentation/RetirementBenefitMatrix.css';

function App() {
  const [benefitAmounts, setBenefitAmounts] = useState<Record<number, string>>(
    () =>
      Object.fromEntries(CLAIMING_AGES.map((age) => [age, ''])) as Record<
        number,
        string
      >,
  );
  const [expectedLifeExpectancyAge, setExpectedLifeExpectancyAge] = useState(
    String(DEFAULT_ANALYSIS_END_AGE),
  );
  const [analysisRequest, setAnalysisRequest] =
    useState<GenerateRetirementBenefitMatrixRequest | null>(null);
  const [activePage, setActivePage] = useState<
    'retirement-benefits' | 'claiming-strategy-advantage'
  >('retirement-benefits');
  const [baselineClaimingAge, setBaselineClaimingAge] =
    useState(MINIMUM_CLAIMING_AGE);
  const [advantageClaimingAges, setAdvantageClaimingAges] = useState<number[]>([
    ...CLAIMING_AGES,
  ]);

  const handleBenefitAmountChange = (age: number, amount: string) => {
    setBenefitAmounts((currentAmounts) => ({
      ...currentAmounts,
      [age]: amount,
    }));
    setAnalysisRequest(null);
  };

  const handleExpectedLifeExpectancyAgeChange = (age: string) => {
    setExpectedLifeExpectancyAge(age);
    setAnalysisRequest(null);
  };

  return (
    <div className="advantage-app">
      <header className="advantage-app__header">
        <h1>RetireSmart</h1>
        <p>Understand your retirement claiming choices.</p>
      </header>

      <div className="advantage-app__layout">
        <section
          className="analysis-inputs"
          aria-labelledby="shared-retirement-inputs-heading"
        >
          <h2 id="shared-retirement-inputs-heading">
            Shared Retirement Inputs
          </h2>
          <BenefitInputForm
            benefitAmounts={benefitAmounts}
            expectedLifeExpectancyAge={expectedLifeExpectancyAge}
            onBenefitAmountChange={handleBenefitAmountChange}
            onExpectedLifeExpectancyAgeChange={
              handleExpectedLifeExpectancyAgeChange
            }
            onCalculate={setAnalysisRequest}
          />
        </section>

        <div className="advantage-app__analysis">
          <nav
            className="advantage-app__navigation"
            aria-label="Retirement planning analyses"
          >
            <button
              type="button"
              aria-current={
                activePage === 'retirement-benefits' ? 'page' : undefined
              }
              onClick={() => setActivePage('retirement-benefits')}
            >
              Retirement benefit matrix
            </button>
            <button
              type="button"
              aria-current={
                activePage === 'claiming-strategy-advantage'
                  ? 'page'
                  : undefined
              }
              onClick={() => setActivePage('claiming-strategy-advantage')}
            >
              Claiming strategy advantage
            </button>
          </nav>

          <main className="advantage-app__content">
            {activePage === 'retirement-benefits' ? (
              <RetirementBenefitMatrixPage request={analysisRequest} />
            ) : (
              <ClaimingStrategyAdvantagePage
                request={analysisRequest}
                baselineClaimingAge={baselineClaimingAge}
                advantageClaimingAges={advantageClaimingAges}
                onBaselineClaimingAgeChange={setBaselineClaimingAge}
                onAdvantageClaimingAgesChange={setAdvantageClaimingAges}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
