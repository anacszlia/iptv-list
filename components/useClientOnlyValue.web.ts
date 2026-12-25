// During static rendering, use the server value so hydration stays consistent.
export function useClientOnlyValue<S, C>(server: S, client: C): S | C {
  return typeof window === 'undefined' ? server : client;
}
