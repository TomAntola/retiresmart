// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import App from './App';

describe('App', () => {
  it('shares and preserves retirement inputs across both analysis views', () => {
    const { container } = render(<App />);

    expect(screen.getByRole('heading', { name: 'RetireSmart' })).toBeTruthy();
    expect(
      screen
        .getByRole('button', { name: 'Retirement benefit matrix' })
        .getAttribute('aria-current'),
    ).toBe('page');
    expect(container.querySelectorAll('form')).toHaveLength(1);

    for (let claimingAge = 62; claimingAge <= 70; claimingAge += 1) {
      fireEvent.change(
        screen.getByLabelText(
          new RegExp(`Monthly Benefit at Age ${claimingAge}:`),
        ),
        {
          target: { value: String(1500 + (claimingAge - 62) * 100) },
        },
      );
    }
    fireEvent.change(screen.getByLabelText(/Expected Life Expectancy Age:/), {
      target: { value: '88' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(screen.getByRole('table')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: 'Claiming strategy advantage' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Claiming Strategy Advantage' }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole('button', { name: 'Claiming strategy advantage' })
        .getAttribute('aria-current'),
    ).toBe('page');
    expect(screen.getByRole('table')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Baseline claiming age'), {
      target: { value: '67' },
    });
    fireEvent.click(screen.getByLabelText('62'));

    fireEvent.click(
      screen.getByRole('button', { name: 'Retirement benefit matrix' }),
    );
    expect(
      (screen.getByLabelText(/Monthly Benefit at Age 62:/) as HTMLInputElement)
        .value,
    ).toBe('1500');
    expect(
      (
        screen.getByLabelText(
          /Expected Life Expectancy Age:/,
        ) as HTMLInputElement
      ).value,
    ).toBe('88');

    fireEvent.click(
      screen.getByRole('button', { name: 'Claiming strategy advantage' }),
    );
    expect(
      (screen.getByLabelText('Baseline claiming age') as HTMLSelectElement)
        .value,
    ).toBe('67');
    expect(
      (screen.getByLabelText('62') as HTMLInputElement).checked,
    ).toBe(false);
    expect(container.querySelectorAll('form')).toHaveLength(1);
  });
});
