// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { GenerateRetirementBenefitMatrixRequest } from '../../application/models/GenerateRetirementBenefitMatrixModels';
import { CLAIMING_AGES } from '../../domain/rules/BenefitRules';
import { RetirementBenefitMatrixPage } from './RetirementBenefitMatrixPage';

afterEach(cleanup);

describe('RetirementBenefitMatrixPage', () => {
  it('renders a page-specific empty-state card before analysis is generated', () => {
    render(<RetirementBenefitMatrixPage request={null} />);

    expect(screen.getByRole('region', { name: 'Next steps' })).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('renders matrix results from the shared request without rendering inputs', () => {
    const request: GenerateRetirementBenefitMatrixRequest = {
      expectedLifeExpectancyAge: 70,
      estimates: CLAIMING_AGES.map((age) => ({
        age,
        monthlyBenefitAmount: 1500 + (age - 62) * 100,
      })),
    };
    const { container } = render(
      <RetirementBenefitMatrixPage request={request} />,
    );

    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByText('Retirement planning analysis')).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Retirement Benefit Matrix',
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Compare cumulative Social Security benefits across claiming strategies and projection ages.',
      ),
    ).toBeTruthy();
    const explanationHeading = screen.getByRole('heading', {
      name: 'Understanding This Matrix',
    });
    const resultsCard = explanationHeading.closest('.analysis-results');
    expect(resultsCard).not.toBeNull();
    expect(resultsCard?.querySelector('table')).not.toBeNull();
    expect(container.querySelector('form')).toBeNull();
    expect(
      screen.getByRole('region', {
        name: 'Retirement benefit matrix results',
      }),
    ).toBeTruthy();
  });
});
