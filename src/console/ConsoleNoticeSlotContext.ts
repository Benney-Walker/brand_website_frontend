import { createContext } from 'react'

// The strip under the top bar where a page can put a page-wide notice, such as "deactivated".
export const ConsoleNoticeSlotContext = createContext<HTMLElement | null>(null)
