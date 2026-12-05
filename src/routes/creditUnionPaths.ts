import { ROUTE_PATHS } from './routePaths'

const CREDIT_UNION_ID_PARAM = ':creditUnionId'

export function creditUnionDetailsPath(creditUnionId: string): string {
  return ROUTE_PATHS.creditUnionDetails.replace(CREDIT_UNION_ID_PARAM, encodeURIComponent(creditUnionId))
}

export function setUpAdministratorPath(creditUnionId: string): string {
  return ROUTE_PATHS.setUpAdministrator.replace(CREDIT_UNION_ID_PARAM, encodeURIComponent(creditUnionId))
}
