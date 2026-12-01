import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Snapshot } from '../types'

const snapshot = atom({ plugin: 'usage-meter', key: 'snapshot' } as const, null, {
  shape: 'snapshot-1',
})
const now = atom({ plugin: 'usage-meter', key: 'now' } as const, 0)

const LABELS: Record<string, string> = {
  five_hour: '5h',
  seven_day: '7d',
  spend_limit: 'spend',
}

const compact = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M`
    : n >= 1000
      ? `${Math.round(n / 1000)}k`
      : String(n)

const bar = (pct: number | undefined, width = 20) => {
  const filled = Math.round((Math.min(100, Math.max(0, pct ?? 0)) / 100) * width)
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const stamp = (iso: string, at: number) => {
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  const time = `${p(d.getHours())}:${p(d.getMinutes())}`
  const isToday = d.toDateString() === new Date(at).toDateString()
  return isToday ? time : `${DAYS[d.getDay()]} ${time}`
}

const until = (iso: string | undefined, at: number) => {
  if (!iso) return ''
  const ms = Date.parse(iso) - at
  if (!(ms > 0)) return 'resetting'
  const mins = Math.ceil(ms / 60_000)
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`
}

const toSnapshot = (u: {
  context: { tokens?: number; window: number; percent?: number }
  rateLimits: { kind: string; percentUsed: number; resetsAt?: string }[]
}): Snapshot => ({
  tokens: u.context.tokens,
  window: u.context.window,
  percent: u.context.percent,
  limits: u.rateLimits.map(l => ({
    kind: l.kind,
    percentUsed: l.percentUsed,
    resetsAt: l.resetsAt,
  })),
})

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await update($, now, () => Date.now())
    const usage = await $.session.usage()
    await update($, snapshot, () => toSnapshot(usage))
    // Tick so the countdown moves between API responses.
    $.clock.every(30_000, async () => {
      await update($, now, () => Date.now())
    })

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, snapshot, () => toSnapshot(e))

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const s = await read($, snapshot)
    if (e.props.hasSurvey || s === null) return next(e)

    const at = (await read($, now)) || Date.now()
    const { Box, Text } = $.ui.resolve(e)
    const rows: { label: string; pct?: number; detail: string }[] = [
      {
        label: 'ctx',
        pct: s.percent,
        detail:
          s.tokens === undefined ? '' : `${compact(s.tokens)}/${compact(s.window)}`,
      },
      ...s.limits.map(l => ({
        label: LABELS[l.kind] ?? l.kind,
        pct: l.percentUsed,
        detail: l.resetsAt
          ? `resets in ${until(l.resetsAt, at)} [${stamp(l.resetsAt, at)}]`
          : '',
      })),
    ]

    return (
      <Box flexDirection="column">
        {rows.map(r => (
          <Text
            dimColor={(r.pct ?? 0) < 80}
            color={(r.pct ?? 0) >= 90 ? 'red' : undefined}
          >
            {r.label.padEnd(5)}
            {bar(r.pct)} {r.pct === undefined ? '–' : `${Math.round(r.pct)}%`.padStart(4)}
            {r.detail ? `  ${r.detail}` : ''}
          </Text>
        ))}
      </Box>
    )
  })
}
