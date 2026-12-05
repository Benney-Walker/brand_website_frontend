import { useCallback, useEffect, useState } from 'react'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import type { Device } from './Device'
import { fetchDevices } from './deviceApi'
import { deviceLoadErrorMessage } from './deviceLoadErrorMessage'
import type { UseDevicesResult } from './UseDevicesResult'

export function useDevices(creditUnionId: string): UseDevicesResult {
  const { authorizedRequest } = useAuth()
  const [devices, setDevices] = useState<readonly Device[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    fetchDevices(authorizedRequest, creditUnionId)
      .then((loaded) => {
        if (!isCancelled) {
          setDevices(loaded)
        }
      })
      .catch((error: unknown) => {
        console.warn('Loading devices failed', error)
        if (!isCancelled && !(error instanceof SessionExpiredError)) {
          setLoadError(deviceLoadErrorMessage(error))
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false)
        }
      })
    return () => {
      isCancelled = true
    }
  }, [authorizedRequest, creditUnionId, reloadCount])

  const replaceDevice = useCallback((updated: Device) => {
    setDevices((current) => current.map((device) => (device.id === updated.id ? updated : device)))
  }, [])

  const reload = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)
    setReloadCount((count) => count + 1)
  }, [])

  return { devices, isLoading, loadError, replaceDevice, reload }
}
