// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { GenerateRetirementBenefitMatrixRequest } from '../../../retirement-analysis-matrix/application/models/GenerateRetirementBenefitMatrixModels';
import { CLAIMING_AGES } from '../../../retirement-analysis-matrix/domain/rules/BenefitRules';
import { ClaimingStrategyAdvantagePage } from './ClaimingStrategyAdvantagePage';

afterEach(cleanup);

function createRequest(): GenerateRetirementBenefitMatrixRequest {
  return {
    expectedLifeExpectancyAge: 90,
    estimates: CLAIMING_AGES.map((age) => ({
      age,
      monthlyBenefitAmount: 1500 + (age - 62) * 100,
    })),
  };
}

describe('ClaimingStrategyAdvantagePage', () => {
  it('renders a page-specific empty-state card before analysis is generated', () => {
    render(
      <ClaimingStrategyAdvantagePage
        request={null}
        baselineClaimingAge={62}
        advantageClaimingAges={CLAIMING_AGES}
        onBaselineClaimingAgeChange={vi.fn()}
        onAdvantageClaimingAgesChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('region', { name: 'Next steps' })).toBeTruthy();
  });

  it('renders the shared request results and emits advantage control changes', () => {
    const onBaselineClaimingAgeChange = vi.fn();
    const onAdvantageClaimingAgesChange = vi.fn();
    const { container } = render(
      <ClaimingStrategyAdvantagePage
        request={createRequest()}
        baselineClaimingAge={62}
        advantageClaimingAges={CLAIMING_AGES}
        onBaselineClaimingAgeChange={onBaselineClaimingAgeChange}
        onAdvantageClaimingAgesChange={onAdvantageClaimingAgesChange}
      />,
    );

    expect(container.querySelector('.analysis-page')).not.toBeNull();
    expect(container.querySelector('.analysis-results')).not.toBeNull();
    expect(
      container.querySelector('.analysis-results.advantage-results'),
    ).not.toBeNull();
    expect(
      (screen.getByLabelText('Baseline claiming age') as HTMLSelectElement)
        .value,
    ).toBe('62');
    expect(
      screen
        .getAllByRole('checkbox')
        .every((checkbox) => (checkbox as HTMLInputElement).checked),
    ).toBe(true);
    expect(screen.getByRole('table')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Largest lifetime advantage' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        name: 'Best claiming strategy at age 90',
      }),
    ).toBeTruthy();
    expect(
      container.querySelectorAll('.advantage-insights article'),
    ).toHaveLength(2);
    expect(
      screen.getByRole('columnheader', { name: /Claim at age 62.*Break-even/ }),
    ).toBeTruthy();
    expect(screen.getByText(/Break-even transitions:/)).toBeTruthy();
    expect(container.querySelector('form')).toBeNull();

    fireEvent.change(screen.getByLabelText('Baseline claiming age'), {
      target: { value: '67' },
    });
    fireEvent.click(screen.getByLabelText('Claim at age 62'));

    expect(onBaselineClaimingAgeChange).toHaveBeenCalledWith(67);
    expect(onAdvantageClaimingAgesChange).toHaveBeenCalledWith(
      CLAIMING_AGES.filter((age) => age !== 62),
    );
  });

  it('displays all tied optimal strategies at life expectancy', () => {
    const request = createRequest();
    const monthlyBenefitsByAge: Record<number, number> = {
      62: 168,
      63: 175,
      64: 182,
      65: 189,
      66: 196,
      67: 203,
      68: 213,
      69: 222,
      70: 232,
    };
    request.estimates = request.estimates.map((estimate) => ({
      ...estimate,
      monthlyBenefitAmount: monthlyBenefitsByAge[estimate.age],
    }));

    const { container } = render(
      <ClaimingStrategyAdvantagePage
        request={request}
        baselineClaimingAge={62}
        advantageClaimingAges={[67, 70]}
        onBaselineClaimingAgeChange={vi.fn()}
        onAdvantageClaimingAgesChange={vi.fn()}
      />,
    );

    const insights = within(
      within(container).getByRole('region', { name: 'Key insights' }),
    );

    expect(insights.getByText('Tied optimal strategies')).toBeTruthy();
    expect(insights.getByText('Claim at age 62')).toBeTruthy();
    expect(insights.getByText('Claim at age 67')).toBeTruthy();
    expect(insights.getByText('Claim at age 70')).toBeTruthy();
  });
});
