// The line under the title after an action. Warning when the action held here but its server
// wasn't told.
export interface PageNotice {
  readonly text: string
  readonly tone: 'success' | 'warning'
}
