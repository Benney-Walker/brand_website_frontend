import { useContext } from 'react'
import { ConsoleNoticeSlotContext } from './ConsoleNoticeSlotContext'

export function useConsoleNoticeSlot(): HTMLElement | null {
  return useContext(ConsoleNoticeSlotContext)
}
