import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import ArrowDownIcon from '@/assets/icons/arrow-down.svg?react'
import ArrowUpIcon from '@/assets/icons/arrow-up.svg?react'
import FormField from '@/components/FormField/FormField'
import { useFieldIds } from '@/components/FormField/useFieldIds'
import s from './Select.module.scss'

export type SelectOption<V extends string> = {
  value: V
  label: ReactNode
  disabled?: boolean
}

type Props<V extends string> = {
  label: ReactNode
  options: SelectOption<V>[]
  value: V | null
  onChange: (value: V) => void
  placeholder?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  required?: boolean
  disabled?: boolean
  /** Icon at the start of the box (24px), e.g. calendar / clock */
  leadingIcon?: ReactNode
  /** Muted caption at the top of the open panel (Dropdown / Time panel: «Доступное время самовывоза») */
  panelTitle?: ReactNode
  /** Adds a hidden <input name=… value=…> for plain form submits */
  name?: string
  id?: string
  className?: string
}

// UI Kit → Form Field (Type=Select) + Dropdown / Select + Dropdown / Options panel.
// A custom listbox (the native <select> popup can't be styled like the design).
// ARIA "select-only combobox" pattern: focus stays on the button, the active
// option is announced via aria-activedescendant.
// Keyboard: ↓/↑ open & move, Enter/Space choose, Esc close, Home/End, Tab leaves.
export default function Select<V extends string>({
  label,
  options,
  value,
  onChange,
  placeholder,
  hint,
  error,
  required,
  disabled = false,
  leadingIcon,
  panelTitle,
  name,
  id,
  className,
}: Props<V>) {
  const ids = useFieldIds(id)
  const labelId = `${ids.controlId}-label`
  const valueId = `${ids.controlId}-value`
  const listboxId = useId()
  const rootRef = useRef<HTMLDivElement>(null)

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null
  const optionId = (index: number) => `${listboxId}-opt-${index}`

  // Close on click outside.
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // Keep the active option visible when the list scrolls.
  useEffect(() => {
    if (!open || activeIndex < 0) return
    document.getElementById(`${listboxId}-opt-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex, listboxId])

  function step(from: number, direction: 1 | -1): number {
    for (let i = 1; i <= options.length; i++) {
      const index = (from + direction * i + options.length) % options.length
      if (!options[index].disabled) return index
    }
    return from
  }

  function firstEnabled(direction: 1 | -1 = 1): number {
    const start = direction === 1 ? -1 : options.length
    return step(start, direction)
  }

  function openList() {
    if (disabled) return
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled())
    setOpen(true)
  }

  function choose(index: number) {
    const option = options[index]
    if (!option || option.disabled) return
    onChange(option.value)
    setOpen(false)
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        const direction = event.key === 'ArrowDown' ? 1 : -1
        if (!open) openList()
        else setActiveIndex((i) => step(i, direction))
        break
      }
      case 'Home':
      case 'End':
        if (open) {
          event.preventDefault()
          setActiveIndex(firstEnabled(event.key === 'Home' ? 1 : -1))
        }
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (open) choose(activeIndex)
        else openList()
        break
      case 'Escape':
        if (open) {
          event.preventDefault()
          setOpen(false)
        }
        break
      case 'Tab':
        setOpen(false)
        break
    }
  }

  return (
    <FormField
      {...ids}
      label={label}
      hint={hint}
      required={required}
      error={error}
      labelAs="span"
      labelId={labelId}
      className={className}
    >
      <div ref={rootRef} className={s.root}>
        <button
          type="button"
          id={ids.controlId}
          className={s.box}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.errorId : undefined}
          aria-required={required || undefined}
          disabled={disabled}
          data-open={open ? '' : undefined}
          data-invalid={error ? '' : undefined}
          data-disabled={disabled ? '' : undefined}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={onKeyDown}
        >
          {leadingIcon && <span className={s.leadingIcon} aria-hidden>{leadingIcon}</span>}
          <span id={valueId} className={selected ? s.value : `${s.value} ${s.placeholder}`}>
            {selected ? selected.label : placeholder}
          </span>
          <span className={s.trailingIcon} aria-hidden>
            {open ? <ArrowUpIcon /> : <ArrowDownIcon />}
          </span>
        </button>

        <ul id={listboxId} className={s.panel} role="listbox" aria-labelledby={labelId} hidden={!open}>
          {panelTitle && (
            <li className={s.panelTitle} role="presentation" aria-hidden>
              {panelTitle}
            </li>
          )}
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              className={s.option}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              data-active={index === activeIndex ? '' : undefined}
              // Keep focus on the combobox button while clicking an option.
              onPointerDown={(event) => event.preventDefault()}
              onPointerEnter={() => !option.disabled && setActiveIndex(index)}
              onClick={() => choose(index)}
            >
              <span className={s.optionLabel}>{option.label}</span>
            </li>
          ))}
        </ul>

        {name && <input type="hidden" name={name} value={value ?? ''} />}
      </div>
    </FormField>
  )
}
