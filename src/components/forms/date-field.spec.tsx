import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppThemeProvider } from '../../theme';
import { fromPickerDay, toPickerDay } from './calendar-day';
import { DateField } from './DateField';

describe('sec. 5.8: a picked day becomes UTC midnight', () => {
  it('turns the picked year, month and day into 00:00:00.000Z, whatever the device zone is', () => {
    expect(fromPickerDay(toPickerDay('2026-03-10T00:00:00.000Z'))).toBe('2026-03-10T00:00:00.000Z');
    expect(fromPickerDay(toPickerDay('2026-12-31T00:00:00.000Z'))).toBe('2026-12-31T00:00:00.000Z');
    expect(fromPickerDay(null)).toBeUndefined();
    expect(toPickerDay(undefined)).toBeNull();
  });

  it('sends the typed day as 00:00:00.000Z', () => {
    const onChange = vi.fn();
    const { container } = render(
      <AppThemeProvider>
        <DateField label="From" value={undefined} onChange={onChange} />
      </AppThemeProvider>,
    );
    const input = container.querySelector('input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '10/03/2026' } });
    expect(onChange).toHaveBeenLastCalledWith('2026-03-10T00:00:00.000Z');
  });

  it('shows the stored day in the field', () => {
    const { container } = render(
      <AppThemeProvider>
        <DateField label="From" value="2026-03-10T00:00:00.000Z" onChange={vi.fn()} />
      </AppThemeProvider>,
    );
    expect((container.querySelector('input') as HTMLInputElement).value).toBe('10/03/2026');
    expect(screen.getByRole('spinbutton', { name: 'Day' }).textContent).toBe('10');
  });
});
