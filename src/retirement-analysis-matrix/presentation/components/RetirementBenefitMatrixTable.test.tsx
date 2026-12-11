// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { RetirementBenefitMatrix } from '../../domain/models/RetirementBenefitModels';
import { RetirementBenefitMatrixTable } from './RetirementBenefitMatrixTable';

describe('RetirementBenefitMatrixTable', () => {
  it('highlights every maximum in each projection-age row', () => {
    const matrix: RetirementBenefitMatrix = {
      claimingAgeBenefits: {
        62: {
          claimingAge: 62,
          cumulativeBenefitAmountByAge: {
            70: 120,
            71: 300,
          },
        },
        67: {
          claimingAge: 67,
          cumulativeBenefitAmountByAge: {
            70: 250,
            71: 300,
          },
        },
        70: {
          claimingAge: 70,
          cumulativeBenefitAmountByAge: {
            70: 200,
          },
        },
      },
    };

    render(<RetirementBenefitMatrixTable matrix={matrix} />);

    expect(screen.getByText('$250').className).toContain(
      'matrix-cell--row-maximum',
    );
    expect(
      screen
        .getAllByText('$300')
        .every((cell) => cell.className.includes('matrix-cell--row-maximum')),
    ).toBe(true);
    expect(screen.getByText('$120').className).not.toContain(
      'matrix-cell--row-maximum',
    );
    expect(screen.getByText('$200').className).not.toContain(
      'matrix-cell--row-maximum',
    );
  });

  it('renders only the matrix table without page-level content', () => {
    const matrix: RetirementBenefitMatrix = {
      claimingAgeBenefits: {
        62: {
          claimingAge: 62,
          cumulativeBenefitAmountByAge: {
            70: 120,
          },
        },
      },
    };

    const { container } = render(
      <RetirementBenefitMatrixTable matrix={matrix} />,
    );

    expect(container.querySelector('table')).not.toBeNull();
    expect(
      screen.queryByRole('heading', { name: 'Retirement Benefit Matrix' }),
    ).toBeNull();
    expect(screen.queryByText('Understanding This Matrix')).toBeNull();
  });
});
