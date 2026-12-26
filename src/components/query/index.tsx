import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMemo, type ReactNode } from 'react';
import { ApiError } from '../http';

export {
  useInfiniteQuery,
  useIsFetching,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

/** One place for how server data is cached and retried. */
export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // A refused request will be refused again; only retry when the network failed.
        retry: (count, error) => (error instanceof ApiError && error.status !== 0 ? false : count < 2),
      },
      mutations: { retry: false },
    },
  });
}

export function AppQueryProvider({ client, children }: { client?: QueryClient; children: ReactNode }) {
  const queryClient = useMemo(() => client ?? createAppQueryClient(), [client]);
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
