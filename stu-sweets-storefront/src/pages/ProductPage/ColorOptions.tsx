import CheckIcon from '@/assets/icons/check.svg?react'
import { useLocalized } from '@/i18n/useLocalized'
import type { CakeColorOption } from '@/types/api.types'
import s from './ColorOptions.module.scss'

type Props = {
  name: string
  legend: string
  options: CakeColorOption[]
  value: string | null
  onChange: (id: string) => void
}

export default function ColorOptions({ name, legend, options, value, onChange }: Props) {
  const l = useLocalized()
  return (
    <fieldset className={s.group}>
      <legend className={s.legend}>{legend}</legend>
      <div className={s.options}>
        {options.map((option) => (
          <label key={option.id} className={s.option}>
            <input
              type="radio"
              className={s.input}
              name={name}
              value={option.id}
              checked={option.id === value}
              onChange={() => onChange(option.id)}
            />
            <span className={s.swatch} aria-hidden>
              <span className={s.color} style={{ background: option.hex }} />
              <CheckIcon className={s.check} style={{ color: isDark(option.hex) ? '#fffdfc' : '#271f1d' }} />
            </span>
            <span className={s.name}>{l.name(option)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Dark swatch (e.g. black) → white check mark */
function isDark(hex: string): boolean {
  const match = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex.trim())
  if (!match) return false
  const [r, g, b] = match.slice(1).map((part) => parseInt(part, 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.45
}
