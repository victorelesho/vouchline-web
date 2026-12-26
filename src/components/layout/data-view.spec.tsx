import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppThemeProvider } from '../../theme';
import { DataView, RowMenu, type Column } from './DataView';

interface Row {
  id: string;
  name: string;
  role: string;
}
const columns: Column<Row>[] = [
  { key: 'name', header: 'Name', cell: (r) => r.name },
  { key: 'role', header: 'Role', cell: (r) => r.role },
];

function phone(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    onchange: null,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

function view(extra: Partial<Parameters<typeof DataView<Row>>[0]> = {}) {
  const onLoadNext = vi.fn();
  const onCancel = vi.fn();
  render(
    <AppThemeProvider>
      <DataView<Row>
        label="People"
        columns={columns}
        getKey={(r) => r.id}
        actions={(r) => [{ label: `Cancel ${r.name}`, icon: <span />, danger: true, onClick: onCancel }]}
        pages={[[{ id: '1', name: 'Ada', role: 'Reviewer' }]]}
        total={3}
        hasNextPage
        loading={false}
        fetchingNext={false}
        onLoadNext={onLoadNext}
        pageSize={25}
        onPageSizeChange={() => undefined}
        resetKey="a"
        emptyText="Nothing here"
        {...extra}
      />
    </AppThemeProvider>,
  );
  return { onLoadNext, onCancel };
}

afterEach(() => {
  // @ts-expect-error restore the jsdom default of having no matchMedia
  delete window.matchMedia;
});

describe('web.md 7.1e: one list, two screen sizes', () => {
  it('on a phone shows cards with the row actions and a Load more button', async () => {
    phone(true);
    const { onLoadNext, onCancel } = view();
    expect(screen.getByRole('list', { name: 'People' })).toBeTruthy();
    expect(screen.getByText('Ada')).toBeTruthy();
    expect(screen.getByText('Showing 1 of 3')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel Ada' }));
    expect(onCancel).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(onLoadNext).toHaveBeenCalled();
  });

  it('on a large screen shows the data grid, not cards', () => {
    phone(false);
    view();
    expect(screen.getByRole('grid', { name: 'People' })).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'People' })).toBeNull();
  });
});

describe('row actions on a large screen', () => {
  const act = (label: string, onClick = vi.fn()) => ({ label, icon: <span data-testid={`icon-${label}`} />, onClick });

  it('shows a single action as its own icon button, with no menu', async () => {
    const onClick = vi.fn();
    render(
      <AppThemeProvider>
        <RowMenu actions={[act('Reactivate', onClick)]} />
      </AppThemeProvider>,
    );
    expect(screen.queryByRole('button', { name: 'Actions' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Reactivate' }));
    expect(onClick).toHaveBeenCalled();
  });

  it('shows several actions behind a menu, each with its icon and text', async () => {
    const onClick = vi.fn();
    render(
      <AppThemeProvider>
        <RowMenu actions={[act('Change role'), act('Deactivate', onClick)]} />
      </AppThemeProvider>,
    );
    expect(screen.queryByRole('menuitem')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Change role', 'Deactivate']);
    expect(screen.getByTestId('icon-Change role')).toBeTruthy();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Deactivate' }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('a row action that is running', () => {
  it('replaces the row menu with a spinner so nobody clicks twice', () => {
    render(
      <AppThemeProvider>
        <RowMenu busy actions={[{ label: 'Resend', icon: <span />, onClick: vi.fn() }, { label: 'Cancel', icon: <span />, onClick: vi.fn() }]} />
      </AppThemeProvider>,
    );
    expect(screen.getByRole('progressbar', { name: 'Working' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Actions' })).toBeNull();
  });
});
