export interface UseStatusSyncRetryResult {
  readonly isRetrying: boolean
  readonly retryError: string | null
  readonly retry: () => void
}
