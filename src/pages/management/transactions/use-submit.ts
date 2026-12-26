import { useState } from 'react';
import { useMutation, useQueryClient } from '../../../components/query';
import { notify } from '../../../components/toast';
import { describeChangeError } from '../../../components/transaction/errors';

/** Every list and detail the management transaction screens show is cached under this key. */
export const MANAGEMENT_KEY = 'management-transactions';

interface Options {
  /** The toast shown when the change is saved. */
  done: string;
  onDone: () => void;
}

/**
 * Runs one change to a transaction from a dialog. On success it shows a toast and reloads what the screens show;
 * on a failure it keeps the dialog open with the backend's reason, and reloads too, so a "someone else changed
 * this" clash shows the newer record (CLAUDE.md sec. 5.2).
 */
export function useSubmit<V>(work: (values: V) => Promise<unknown>, { done, onDone }: Options) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: [MANAGEMENT_KEY] });
  const mutation = useMutation({
    mutationFn: work,
    onSuccess: () => {
      notify.success(done);
      void refresh();
      onDone();
    },
    onError: (failure) => {
      setError(describeChangeError(failure));
      void refresh();
    },
  });
  return {
    submit: (values: V) => {
      setError(null);
      mutation.mutate(values);
    },
    busy: mutation.isPending,
    error,
  };
}
