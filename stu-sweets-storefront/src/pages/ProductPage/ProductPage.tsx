import { useTranslation } from 'react-i18next'
import { useParams, useSearchParams } from 'react-router'
import LoaderIcon from '@/assets/icons/loader.svg?react'
import { ApiError } from '@/api/httpClient'
import AddOns from '@/components/AddOns/AddOns'
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs'
import Container from '@/components/Container/Container'
import LoadError from '@/components/LoadError/LoadError'
import { useLocalized } from '@/i18n/useLocalized'
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage'
import { useCakeConfig, useProduct } from '@/queries/catalog.queries'
import { useCartStore } from '@/stores/cart.store'
import ProductForm from './ProductForm'
import ProductGallery from './ProductGallery'
import s from './ProductPage.module.scss'

export default function ProductPage() {
  const { t } = useTranslation()
  const l = useLocalized()
  const productId = Number(useParams().productId)
  const [searchParams] = useSearchParams()
  const product = useProduct(productId)
  const isCake = Boolean(product.data?.category?.requiresCakeOptions)
  const config = useCakeConfig(productId, { enabled: isCake })

  const editId = searchParams.get('edit')
  const editLine = useCartStore((state) => state.lines.find((line) => line.id === editId && line.productId === productId))

  if (!Number.isInteger(productId) || (product.error instanceof ApiError && product.error.status === 404)) {
    return <NotFoundPage />
  }

  const data = product.data
  const name = data ? l.name(data) : ''

  return (
    <Container className={s.page}>
      <div className={s.main}>
        <Breadcrumbs
          items={
            data?.subCategory
              ? [{ label: l.name(data.subCategory), to: `/catalog/${data.subCategory.id}` }, { label: name }]
              : [{ label: name || ' ' }]
          }
        />

        {product.isError && !data ? (
          <LoadError onRetry={() => void product.refetch()} />
        ) : !data ? (
          <div className={s.layout} aria-busy>
            <div className={s.gallerySkeleton} />
            <p className={s.loading} role="status">
              <LoaderIcon className={s.spinner} aria-hidden />
              {t('common.loading')}
            </p>
          </div>
        ) : (
          <div className={s.layout}>
            <ProductGallery key={data.id} product={data} name={name} />
            {isCake && config.isPending ? (
              <p className={s.loading} role="status">
                <LoaderIcon className={s.spinner} aria-hidden />
                {t('common.loading')}
              </p>
            ) : isCake && config.isError ? (
              <LoadError onRetry={() => void config.refetch()} />
            ) : (
              <ProductForm
                // fresh form for another product / another cart line
                key={`${data.id}-${editLine?.id ?? 'new'}`}
                product={data}
                config={isCake ? (config.data ?? null) : null}
                editLine={editLine}
              />
            )}
          </div>
        )}
      </div>

      <AddOns excludeProductId={productId} />
    </Container>
  )
}
