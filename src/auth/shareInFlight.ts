// Returns a function that starts the task only when none is running, and otherwise hands back
// the running one. Two refreshes with the same cookie at once would make the second one look
// like a stolen copy to the backend.
export function shareInFlight<TResult>(start: () => Promise<TResult>): () => Promise<TResult> {
  let running: Promise<TResult> | null = null
  return () => {
    if (running === null) {
      running = start().finally(() => {
        running = null
      })
    }
    return running
  }
}
