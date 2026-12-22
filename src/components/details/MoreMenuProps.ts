import type { MoreMenuItem } from './MoreMenuItem'

export interface MoreMenuProps {
  // Names what the menu is for, for screen readers ("More actions for …").
  readonly label: string
  readonly items: readonly MoreMenuItem[]
}
