import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Pages load as separate chunks; the first visit to a heavy one (the data grid) takes longer to transform.
configure({ asyncUtilTimeout: 20_000 });

afterEach(() => cleanup());
