import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import LoaderIcon from '@/assets/icons/loader.svg?react'
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs'
import Container from '@/components/Container/Container'
import LoadError from '@/components/LoadError/LoadError'
import { ProductCard, ProductCardSkeleton } from '@/components/ProductCard/ProductCard'
import { useLocalized } from '@/i18n/useLocalized'
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage'
import { useCategoryTree, useProducts } from '@/queries/catalog.queries'
import CatalogSideNav from './CatalogSideNav'
import s from './SubCategoryPage.module.scss'

export default function SubCategoryPage() {
  const { t } = useTranslation()
  const l = useLocalized()
  const subCategoryId = Number(useParams().subCategoryId)
  const tree = useCategoryTree()
  const products = useProducts()

  const subCategory = tree.data?.flatMap((category) => category.subCategories).find((sub) => sub.id === subCategoryId)
  if (tree.data && !subCategory) return <NotFoundPage />

  const items = products.data?.filter((product) => product.subCategoryId === subCategoryId) ?? []

  return (
    <Container className={s.page}>
      <Breadcrumbs items={subCategory ? [{ label: l.name(subCategory) }] : []} />

      <div className={s.layout}>
        <aside className={s.aside}>{tree.data && <CatalogSideNav categories={tree.data} />}</aside>

        <section className={s.products} aria-busy={products.isPending}>
          <h1 className={s.title}>{subCategory ? l.name(subCategory) : ' '}</h1>

          {products.isError || tree.isError ? (
            <LoadError onRetry={() => void Promise.all([products.refetch(), tree.refetch()])} />
          ) : products.isPending ? (
            <>
              <div className={s.grid}>
                {[0, 1, 2].map((i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
              <p className={s.loading} role="status">
                <LoaderIcon className={s.spinner} aria-hidden />
                {t('common.loadingProducts')}
              </p>
            </>
          ) : items.length === 0 ? (
            <p className={s.empty}>{t('catalog.empty')}</p>
          ) : (
            <div className={s.grid}>
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </Container>
  )
}
