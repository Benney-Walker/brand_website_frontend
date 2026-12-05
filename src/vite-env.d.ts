// Types the environment variables this app reads, so a typo is a compile error.
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
}
