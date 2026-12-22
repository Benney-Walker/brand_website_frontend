const GENDER_LABELS: Readonly<Record<string, string>> = { FEMALE: 'Female', MALE: 'Male' }

export function genderLabel(gender: string): string {
  return GENDER_LABELS[gender] ?? gender
}
