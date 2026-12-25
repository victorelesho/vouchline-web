import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppThemeProvider } from '../../theme';
import { DateField } from './DateField';

describe('sec. 5.8: a picked day becomes UTC midnight', () => {
  it('sends the picked day as 00:00:00.000Z whatever the device zone is', () => {
    const onChange = vi.fn();
    render(
      <AppThemeProvider>
        <DateField label="From" value={undefined} onChange={onChange} />
      </AppThemeProvider>,
    );
    fireEvent.change(screen.getByLabelText('From', { selector: 'input' }), { target: { value: '2026-03-10' } });
    expect(onChange).toHaveBeenCalledWith('2026-03-10T00:00:00.000Z');
  });

  it('sends nothing when cleared', () => {
    const onChange = vi.fn();
    render(
      <AppThemeProvider>
        <DateField label="From" value="2026-03-10T00:00:00.000Z" onChange={onChange} />
      </AppThemeProvider>,
    );
    fireEvent.change(screen.getByLabelText('From', { selector: 'input' }), { target: { value: '' } });
    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});
