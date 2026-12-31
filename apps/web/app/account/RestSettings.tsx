import type { Settings } from '@workout/shared'
import { useState } from 'react'
import { SwitchRow } from '../parts/SwitchRow'
import { changeSettings } from '../phone/storage'
import { useSave } from '../phone/useSave'

/** What happens between sets. */
export function RestSettings({ saved }: { saved: Settings }) {
  const [settings, setSettings] = useState(saved)
  const { save, problem } = useSave()

  const change = (changed: Parameters<typeof changeSettings>[0]) =>
    save(async () => setSettings(await changeSettings(changed)))

  return (
    <div className="mb-6">
      <SwitchRow
        label="Rest timer between sets"
        on={settings.restStartsItself}
        onChange={(restStartsItself) => change({ restStartsItself })}
      />
      <p role="alert" className="font-bold text-error">
        {problem}
      </p>
    </div>
  )
}
