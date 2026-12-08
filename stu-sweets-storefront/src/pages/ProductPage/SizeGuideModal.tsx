import { useTranslation } from 'react-i18next'
import { Button } from '@/components/Button/Button'
import Modal from '@/components/Modal/Modal'
import { useLocalized } from '@/i18n/useLocalized'
import { CAKE_SIZE_DIMENSIONS, type OfferedSize } from '@/shared/utils/cakeSize'
import CakeSizeDiagram from './CakeSizeDiagram'
import s from './SizeGuideModal.module.scss'

type Props = {
  open: boolean
  onClose: () => void
  sizes: OfferedSize[]
}

export default function SizeGuideModal({ open, onClose, sizes }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()

  return (
    <Modal open={open} onClose={onClose} title={t('sizeGuide.title')} showClose size="l">
      <ul className={s.sizes}>
        {sizes.map(({ size, price }) => {
          const dimensions = CAKE_SIZE_DIMENSIONS[size]
          return (
            <li key={size} className={s.item}>
              {dimensions ? <CakeSizeDiagram {...dimensions} /> : <span className={s.diagram} aria-hidden />}
              <div className={s.info}>
                <p className={s.name}>{t(`cakeSizeNames.${size}`)}</p>
                <p className={s.pieces}>{t(`cakeSizes.${size}`)}</p>
                {dimensions && <p className="visually-hidden">{t('sizeGuide.dimensions', dimensions)}</p>}
                <p className={s.price}>{l.price(price)}</p>
              </div>
            </li>
          )
        })}
      </ul>
      <Button onClick={onClose} fullWidth>
        {t('sizeGuide.ok')}
      </Button>
    </Modal>
  )
}
