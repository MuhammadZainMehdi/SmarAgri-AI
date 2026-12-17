import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Droplets,
  Gauge,
  Loader2,
  PlugZap,
  RefreshCw,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react'
import StatusBadge from '../components/common/StatusBadge'
import { useAppContext } from '../hooks/useAppContext'
import { irrigationService } from '../services/api'

export default function SmartIrrigationPage() {
  const { addActivity } = useAppContext()

  const [statusData, setStatusData] = useState(null)
  const [loadingStatus, setLoadingStatus] = useState(true)
  const [statusError, setStatusError] = useState(null)
  const [autoPoll, setAutoPoll] = useState(false)
  const inFlightRef = useRef(false)

  // Manual ML model verification form (explicitly separated from live Arduino readings)
  const [manualInput, setManualInput] = useState(() => ({
    temperature: '',
    humidity: '',
    light_value: '',
    soil_value: '',
    hour: String(new Date().getHours()),
  }))
  const [manualLoading, setManualLoading] = useState(false)
  const [manualResult, setManualResult] = useState(null)
  const [manualError, setManualError] = useState(null)

  const fetchLiveStatus = useCallback(async ({ silent = false } = {}) => {
    if (inFlightRef.current) return
    inFlightRef.current = true
    if (!silent) {
      setLoadingStatus(true)
    }
    setStatusError(null)
    try {
      const response = await irrigationService.getStatus()
      setStatusData(response.data)
    } catch (err) {
      setStatusError(
        err?.message || 'Unable to fetch irrigation status from backend.',
      )
    } finally {
      inFlightRef.current = false
      if (!silent) {
        setLoadingStatus(false)
      }
    }
  }, [])

  useEffect(() => {
    let active = true
    inFlightRef.current = true

    irrigationService
      .getStatus()
      .then((response) => {
        if (active) {
          setStatusData(response.data)
          setStatusError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setStatusError(
            err?.message || 'Unable to fetch irrigation status from backend.',
          )
        }
      })
      .finally(() => {
        inFlightRef.current = false
        if (active) setLoadingStatus(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!autoPoll) return undefined
    let active = true
    let timerId = null

    const scheduleNext = () => {
      if (!active) return
      timerId = setTimeout(async () => {
        await fetchLiveStatus({ silent: true })
        scheduleNext()
      }, 2000)
    }

    scheduleNext()

    return () => {
      active = false
      if (timerId !== null) clearTimeout(timerId)
    }
  }, [autoPoll, fetchLiveStatus])

  const handleManualPredict = async (event) => {
    event.preventDefault()
    setManualLoading(true)
    setManualError(null)
    setManualResult(null)

    try {
      const payload = {
        temperature: Number(manualInput.temperature),
        humidity: Number(manualInput.humidity),
        light_value: Number(manualInput.light_value),
        soil_value: Number(manualInput.soil_value),
        hour:
          manualInput.hour === '' ? null : Number.parseInt(manualInput.hour, 10),
      }
      const response = await irrigationService.predictIrrigation(payload)
      const data = response.data
      setManualResult(data)
      addActivity({
        module: 'Smart Irrigation (Manual Test)',
        summary: `Decision: ${data.decision}`,
      })
    } catch (err) {
      setManualError(
        err?.message || 'Failed to compute irrigation prediction.',
      )
    } finally {
      setManualLoading(false)
    }
  }

  const isConnected = Boolean(statusData?.connected)
  const readings = statusData?.readings || null
  const livePrediction = statusData?.prediction || null
  const arduinoCommand = statusData?.arduino_command || null
  const hardwareState = statusData?.hardware_state || {
    relay_pin: 'D9',
    relay_state: 'OFF',
    led_pins: ['D6', 'D7'],
    water_on_led: 'OFF',
    water_off_led: 'OFF',
  }

  const sensorCards = [
    {
      label: 'Temperature',
      value:
        readings?.temperature !== undefined && readings?.temperature !== null
          ? `${readings.temperature} °C`
          : '—',
      icon: Thermometer,
      note: isConnected ? 'Live DHT22 reading' : 'Awaiting Arduino',
    },
    {
      label: 'Humidity',
      value:
        readings?.humidity !== undefined && readings?.humidity !== null
          ? `${readings.humidity} %`
          : '—',
      icon: Wind,
      note: isConnected ? 'Live DHT22 reading' : 'Awaiting Arduino',
    },
    {
      label: 'Soil Moisture',
      value:
        readings?.soil_moisture !== undefined &&
        readings?.soil_moisture !== null
          ? `${readings.soil_moisture}`
          : '—',
      icon: Gauge,
      note: isConnected ? 'Live soil sensor reading' : 'Awaiting Arduino',
    },
    {
      label: 'Light Intensity',
      value:
        readings?.light_intensity !== undefined &&
        readings?.light_intensity !== null
          ? `${readings.light_intensity}`
          : '—',
      icon: Sun,
      note: isConnected ? 'Live analog LDR reading' : 'Awaiting Arduino',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Hardware & API Status Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800 ring-1 ring-forest-200/70">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Arduino Sensor Monitoring &amp; Irrigation ML
            </h2>
            <p className="text-xs text-slate-500">
              Serial port:{' '}
              <span className="font-mono font-medium text-slate-700">
                {statusData?.serial_port || 'COM10'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge
            label={
              loadingStatus
                ? 'Checking Arduino...'
                : isConnected
                  ? 'Arduino Connected'
                  : 'Arduino Disconnected'
            }
            variant={
              loadingStatus ? 'neutral' : isConnected ? 'forest' : 'amber'
            }
          />

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={autoPoll}
              onChange={(e) => setAutoPoll(e.target.checked)}
              className="accent-forest-800"
            />
            <span>Auto-poll (2s)</span>
          </label>

          <button
            type="button"
            onClick={() => fetchLiveStatus()}
            disabled={loadingStatus}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-forest-900 disabled:bg-slate-300"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingStatus ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Disconnected / Error Notice */}
      {(statusError || statusData?.error) && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900"
        >
          <PlugZap className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-medium">
              {statusError
                ? 'Backend API Error'
                : 'Arduino Hardware Not Connected'}
            </p>
            <p className="mt-0.5 text-xs text-amber-800">
              {statusError || statusData?.error}
            </p>
          </div>
        </div>
      )}

      {/* Live Sensor Telemetry Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sensorCards.map(({ label, value, icon: Icon, note }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{label}</span>
              <Icon className="h-4 w-4 text-forest-700" />
            </div>
            <p
              className={`mt-3 text-2xl font-bold tracking-tight ${
                value === '—' ? 'text-slate-300' : 'text-slate-900'
              }`}
            >
              {value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{note}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live ML Prediction & Hardware Control Card */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <h3 className="text-base font-semibold text-slate-900">
            Live Irrigation &amp; Hardware Control
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            ML prediction synced to Arduino Mega (Relay D9 &amp; LEDs D6/D7)
          </p>

          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                AI Prediction &amp; Arduino Command
              </p>

              {livePrediction ? (
                <div className="mt-2.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-lg px-3 py-1.5 font-mono text-sm font-bold ${
                        livePrediction.decision === 'WATER_ON'
                          ? 'bg-forest-800 text-white'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {livePrediction.decision}
                    </span>
                    <span className="font-mono text-xs text-slate-600">
                      Sent: {arduinoCommand || '—'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Features [Temp, Humidity, Light, Soil, Hour]:{' '}
                    <span className="font-mono">
                      {JSON.stringify(livePrediction.input_features)}
                    </span>
                  </p>
                </div>
              ) : (
                <div className="mt-2.5">
                  <span className="inline-flex rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-400">
                    NO LIVE PREDICTION
                  </span>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Connect the Arduino Mega 2560 on{' '}
                    <code className="font-mono">
                      {statusData?.serial_port || 'COM10'}
                    </code>{' '}
                    and click <strong>Refresh</strong> to stream live readings
                    and predictions.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  Relay &amp; LED Indicators
                </p>
                <span className="font-mono text-[11px] text-slate-400">
                  D9 · D6/D7
                </span>
              </div>

              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-600">
                    Irrigation Relay ({hardwareState.relay_pin})
                  </dt>
                  <dd>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        hardwareState.relay_state === 'ON'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          hardwareState.relay_state === 'ON'
                            ? 'bg-emerald-600'
                            : 'bg-slate-400'
                        }`}
                      />
                      {hardwareState.relay_state}
                    </span>
                  </dd>
                </div>

                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <dt className="font-medium text-slate-600">
                    Water ON LED
                  </dt>
                  <dd>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        hardwareState.water_on_led === 'ON'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          hardwareState.water_on_led === 'ON'
                            ? 'bg-emerald-600'
                            : 'bg-slate-400'
                        }`}
                      />
                      {isConnected ? hardwareState.water_on_led : 'OFF'}
                    </span>
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="font-medium text-slate-600">
                    Water OFF / Standby LED
                  </dt>
                  <dd>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        hardwareState.water_off_led === 'ON'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          hardwareState.water_off_led === 'ON'
                            ? 'bg-amber-500'
                            : 'bg-slate-400'
                        }`}
                      />
                      {isConnected ? hardwareState.water_off_led : 'OFF'}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Manual ML Model Test Form */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Manual ML Prediction Test
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Test the Random Forest model directly using your own input
                values (not live sensor data)
              </p>
            </div>
            <StatusBadge label="Manual Input" variant="neutral" />
          </div>

          {manualError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{manualError}</span>
            </div>
          )}

          <form
            onSubmit={handleManualPredict}
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <label
                htmlFor="manual-temp"
                className="block text-xs font-medium text-slate-600"
              >
                Temperature (°C)
              </label>
              <input
                id="manual-temp"
                type="number"
                step="any"
                required
                placeholder="e.g. 25"
                value={manualInput.temperature}
                onChange={(e) =>
                  setManualInput((p) => ({ ...p, temperature: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="manual-humidity"
                className="block text-xs font-medium text-slate-600"
              >
                Humidity (%)
              </label>
              <input
                id="manual-humidity"
                type="number"
                step="any"
                required
                placeholder="e.g. 60"
                value={manualInput.humidity}
                onChange={(e) =>
                  setManualInput((p) => ({ ...p, humidity: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="manual-light"
                className="block text-xs font-medium text-slate-600"
              >
                Light Intensity (LDR)
              </label>
              <input
                id="manual-light"
                type="number"
                step="any"
                required
                placeholder="e.g. 450"
                value={manualInput.light_value}
                onChange={(e) =>
                  setManualInput((p) => ({ ...p, light_value: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="manual-soil"
                className="block text-xs font-medium text-slate-600"
              >
                Soil Moisture
              </label>
              <input
                id="manual-soil"
                type="number"
                step="any"
                required
                placeholder="e.g. 30"
                value={manualInput.soil_value}
                onChange={(e) =>
                  setManualInput((p) => ({ ...p, soil_value: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="manual-hour"
                className="block text-xs font-medium text-slate-600"
              >
                Hour (0–23)
              </label>
              <input
                id="manual-hour"
                type="number"
                min="0"
                max="23"
                value={manualInput.hour}
                onChange={(e) =>
                  setManualInput((p) => ({ ...p, hour: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={manualLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-forest-900 disabled:bg-slate-300"
              >
                {manualLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Droplets className="h-4 w-4" />
                )}
                <span>Predict</span>
              </button>
            </div>
          </form>

          {manualResult && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-forest-200 bg-forest-50/60 px-4 py-3">
              <div>
                <p className="text-xs font-medium text-forest-800">
                  Manual Test Prediction
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-600">
                  Inputs: {JSON.stringify(manualResult.input_features)}
                </p>
              </div>
              <span
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold ${
                  manualResult.decision === 'WATER_ON'
                    ? 'bg-forest-800 text-white'
                    : 'bg-slate-200 text-slate-800'
                }`}
              >
                {manualResult.decision}
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
