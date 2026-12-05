// People often type phone numbers with spaces or dashes ("024 123 4567"); the backend wants digits only.
export function normalizePhoneNumber(phoneNumber: string): string {
  return phoneNumber.replace(/[\s-]/g, '')
}
