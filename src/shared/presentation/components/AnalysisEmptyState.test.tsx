// @vitest-environment jsdom

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AnalysisEmptyState } from './AnalysisEmptyState';

describe('AnalysisEmptyState', () => {
  it('renders its message in an accessible shared results card', () => {
    render(
      <AnalysisEmptyState message="Enter your retirement inputs above and select Calculate to generate the retirement benefit matrix." />,
    );

    const region = screen.getByRole('region', { name: 'Next steps' });

    expect(region.tagName).toBe('SECTION');
    expect(region.className).toBe('analysis-results');
    expect(within(region).queryByRole('heading')).toBeNull();
    expect(
      within(region).getByText(
        'Enter your retirement inputs above and select Calculate to generate the retirement benefit matrix.',
      ),
    ).toBeTruthy();
  });
});
