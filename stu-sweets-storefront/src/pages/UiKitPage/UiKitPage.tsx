import { useState } from 'react'
import CalendarIcon from '@/assets/icons/calendar.svg?react'
import ClockIcon from '@/assets/icons/clock.svg?react'
import PlusIcon from '@/assets/icons/plus.svg?react'
import { Button, ButtonLink } from '@/components/Button/Button'
import Container from '@/components/Container/Container'
import Checkbox from '@/components/ChoiceControl/Checkbox'
import Radio from '@/components/ChoiceControl/Radio'
import OptionChip from '@/components/OptionChip/OptionChip'
import QuantityStepper from '@/components/QuantityStepper/QuantityStepper'
import Select from '@/components/Select/Select'
import TextArea from '@/components/TextArea/TextArea'
import TextField from '@/components/TextField/TextField'
import ApiCheck from './ApiCheck'
import s from './UiKitPage.module.scss'

// DEV ONLY (route exists only in `npm run dev`): every base component in all
// states, to compare against the UI Kit page in Figma. Texts are hardcoded
// demo values on purpose.

const variants = ['primary', 'secondary', 'tertiary'] as const
const sizes = ['XS', 'S', 'M', 'L', 'XL']
const flavors = [
  { value: 'vanilla', label: 'Ваниль' },
  { value: 'chocolate', label: 'Шоколад' },
  { value: 'berries', label: 'Ягоды' },
  { value: 'pistachio', label: 'Фисташка', disabled: true },
]
const times = [
  { value: '10-12', label: '10:00–12:00' },
  { value: '12-14', label: '12:00–14:00' },
  { value: '14-16', label: '14:00–16:00', disabled: true },
  { value: '16-18', label: '16:00–18:00' },
]

export default function UiKitPage() {
  const [size, setSize] = useState('M')
  const [flavor, setFlavor] = useState<string | null>('vanilla')
  const [time, setTime] = useState<string | null>(null)
  const [certificate, setCertificate] = useState('no')
  const [inscription, setInscription] = useState(true)
  const [quantity, setQuantity] = useState(1)

  return (
    <Container className={s.page}>
      <h1 className={s.title}>UI Kit</h1>

      <section className={s.section}>
        <h2 className={s.heading}>API (данные с бэкенда)</h2>
        <ApiCheck />
      </section>

      <section className={s.section}>
        <h2 className={s.heading}>Button</h2>
        {variants.map((variant) => (
          <div key={variant} className={s.row}>
            <Button variant={variant}>В корзину</Button>
            <Button variant={variant} size="l">В корзину</Button>
            <Button variant={variant} disabled>В корзину</Button>
            <Button variant={variant} loading>В корзину</Button>
            <Button variant={variant} icon={<PlusIcon />}>С иконкой</Button>
            <Button variant={variant} icon={<PlusIcon />} aria-label="Добавить" />
          </div>
        ))}
        <div className={s.row}>
          <ButtonLink to="/" variant="secondary" size="l">ButtonLink → На главную</ButtonLink>
        </div>
        <Button size="l" fullWidth>В корзину за 30 €</Button>
      </section>

      <section className={s.section}>
        <h2 className={s.heading}>Form Field</h2>
        <div className={s.grid}>
          <TextField label="Имя" required placeholder="Введите имя" />
          <TextField label="Email" required placeholder="Введите email" defaultValue="anna@example" error="Проверьте заполнение поля" />
          <TextField label="Телефон" placeholder="Введите телефон" disabled />
          <TextField label="С иконкой" placeholder="Выберите дату" leadingIcon={<CalendarIcon />} />
          <TextArea label="Комментарий" hint="необязательно" placeholder="Ваши пожелания, надписи, особые детали…" />
          <TextArea label="Комментарий" placeholder="Ошибка" error="Проверьте заполнение поля" />
        </div>
      </section>

      <section className={s.section}>
        <h2 className={s.heading}>Select</h2>
        <div className={s.grid}>
          <Select label="Начинка" options={flavors} value={flavor} onChange={setFlavor} placeholder="Выберите начинку" />
          <Select label="Время" options={times} value={time} onChange={setTime} placeholder="Выберите время" leadingIcon={<ClockIcon />} />
          <Select label="С ошибкой" options={flavors} value={null} onChange={setFlavor} placeholder="Выберите" error="Выберите вариант" />
          <Select label="Недоступен" options={flavors} value="vanilla" onChange={setFlavor} disabled />
        </div>
      </section>

      <section className={s.section}>
        <h2 className={s.heading}>Choice Control</h2>
        <div className={s.row}>
          <Checkbox label="Добавить надпись на торт" checked={inscription} onChange={(e) => setInscription(e.target.checked)} />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled checked" disabled defaultChecked />
        </div>
        <fieldset className={s.fieldset}>
          <legend className={s.legend}>Сертификат</legend>
          <div className={s.row}>
            {['yes', 'no'].map((v) => (
              <Radio key={v} name="certificate" value={v} label={v === 'yes' ? 'Да' : 'Нет'} checked={certificate === v} onChange={() => setCertificate(v)} />
            ))}
            <Radio name="certificate-disabled" label="Disabled" disabled />
            <Radio name="certificate-disabled2" label="Disabled checked" disabled defaultChecked />
          </div>
        </fieldset>
        <fieldset className={s.fieldset}>
          <legend className={s.legend}>Размер (Option chip)</legend>
          <div className={s.chips}>
            {sizes.map((v) => (
              <OptionChip key={v} name="size" value={v} label={v} checked={size === v} onChange={() => setSize(v)} disabled={v === 'XL'} />
            ))}
          </div>
        </fieldset>
      </section>

      <section className={s.section}>
        <h2 className={s.heading}>Quantity Stepper</h2>
        <div className={s.row}>
          <QuantityStepper value={quantity} onChange={setQuantity} max={5} itemLabel="Ванильный Прованс" />
          <QuantityStepper value={2} onChange={() => {}} disabled />
        </div>
      </section>
    </Container>
  )
}
