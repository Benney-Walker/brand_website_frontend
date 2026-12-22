// Answer of POST /credit-unions/{id}/setup-codes. The code is only ever in this answer.
export interface NewSetupCode {
  readonly setupCode: string
  // False when the SMS to the administrator couldn't be sent: staff must pass the code on.
  readonly setupCodeSmsSent: boolean
}
