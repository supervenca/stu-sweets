import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/Button/Button'
import Modal, { ModalActions } from '@/components/Modal/Modal'
import OrderItem from '@/components/OrderItem/OrderItem'
import { useItemDetails } from '@/components/OrderItem/useItemDetails'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import type { CartItem } from '@/stores/useCartItems'

type Props = {
  /** The line just added (null = closed) */
  item: CartItem | null
  onClose: () => void
}

export default function AddedToCartModal({ item, onClose }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const details = useItemDetails()

  return (
    <Modal open={item !== null} onClose={onClose} title={t('product.addedTitle')} showClose size="m">
      {item && (
        <>
          <OrderItem
            product={item.product}
            title={l.name(item.product ?? item.line.name)}
            details={details(item)}
            price={item.unitPrice !== null ? l.price(item.unitPrice) : '—'}
          />
          <ModalActions>
            <Button variant="secondary" size="l" onClick={onClose}>
              {t('common.continueShopping')}
            </Button>
            <ButtonLink variant="primary" size="l" to={localize('/cart')}>
              {t('common.goToCart')}
            </ButtonLink>
          </ModalActions>
        </>
      )}
    </Modal>
  )
}
