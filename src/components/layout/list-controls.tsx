import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import type { SearchSortParams } from '../../entities/team/member.interface';

export interface SortState {
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

const SEARCH_DELAY_MS = 300;

/**
 * The search text and the sort of one list. The text is applied after a short pause in typing, so the
 * list asks the server once for a phrase and not once for every key. `params` is what the list sends.
 */
export function useListControls() {
  const [typed, setTyped] = useState('');
  const [applied, setApplied] = useState('');
  const [sort, setSort] = useState<SortState>({});
  useEffect(() => {
    const timer = setTimeout(() => setApplied(typed.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [typed]);
  const params: SearchSortParams = {
    ...(applied ? { search: applied } : {}),
    ...(sort.sortBy ? { sortBy: sort.sortBy, sortDirection: sort.sortDirection ?? 'asc' } : {}),
  };
  return { typed, setTyped, sort, setSort, params, key: `${applied}|${sort.sortBy ?? ''}|${sort.sortDirection ?? ''}` };
}

interface SearchBoxProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** One search field for every list: a magnifier at the start and a clear button once something is typed. */
export function SearchBox({ label, value, onChange }: SearchBoxProps) {
  return (
    <TextField
      size="small"
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={label}
      slotProps={{
        htmlInput: { 'aria-label': label, maxLength: 80, inputMode: 'search', enterKeyHint: 'search' },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
          endAdornment: value ? (
            <InputAdornment position="end">
              <IconButton size="small" aria-label="Clear search" edge="end" onClick={() => onChange('')}>
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ) : null,
        },
      }}
      sx={{ minWidth: { sm: 260 }, width: { xs: '100%', sm: 'auto' }, '& input::-webkit-search-cancel-button': { display: 'none' } }}
    />
  );
}
