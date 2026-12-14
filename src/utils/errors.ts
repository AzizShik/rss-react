export function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError';
}

export function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Unexpected error';
}
