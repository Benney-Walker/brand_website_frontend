export interface MoreMenuItem {
  readonly label: string
  readonly onSelect: () => void
  // Shown in red, for actions that block people.
  readonly isDanger?: boolean
}
