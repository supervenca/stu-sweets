import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import NavArrowLeftIcon from '@/assets/icons/nav-arrow-left.svg?react'
import NavArrowRightIcon from '@/assets/icons/nav-arrow-right.svg?react'
import { Button } from '@/components/Button/Button'
import Container from '@/components/Container/Container'
import FeaturedProductCard from '@/components/ProductCard/FeaturedProductCard'
import { useProducts } from '@/queries/catalog.queries'
import s from './Bestsellers.module.scss'

export default function Bestsellers() {
  const { t } = useTranslation()
  const products = useProducts()
  const bestsellers = products.data?.filter((product) => product.isBestseller) ?? []
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [canScroll, setCanScroll] = useState({ back: false, forward: false })

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    setCanScroll({
      back: el.scrollLeft > 1,
      forward: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    })
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    updateArrows()
    const observer = new ResizeObserver(updateArrows)
    observer.observe(el)
    return () => observer.disconnect()
  }, [updateArrows, bestsellers.length])

  function scrollByCard(direction: 1 | -1) {
    const el = scrollerRef.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' })
  }

  if (products.isError || (!products.isPending && bestsellers.length === 0)) return null

  return (
    <section className={s.section} id="bestsellers" aria-labelledby="bestsellers-title">
      <Container className={s.inner}>
        <div className={s.heading}>
          <h2 id="bestsellers-title" className={s.title}>
            {t('home.bestsellers')}
          </h2>
          <p className={s.subtitle}>{t('home.bestsellersSubtitle')}</p>
        </div>

        <div className={s.carousel}>
          <div ref={scrollerRef} className={s.scroller} onScroll={updateArrows}>
            {products.isPending
              ? [0, 1, 2].map((i) => <div key={i} className={s.skeleton} aria-hidden />)
              : bestsellers.map((product) => <FeaturedProductCard key={product.id} product={product} />)}
          </div>

          {(canScroll.back || canScroll.forward) && (
            <>
              <Button
                variant="secondary"
                className={`${s.arrow} ${s.prev}`}
                icon={<NavArrowLeftIcon />}
                aria-label={t('common.previous')}
                disabled={!canScroll.back}
                onClick={() => scrollByCard(-1)}
              />
              <Button
                variant="secondary"
                className={`${s.arrow} ${s.next}`}
                icon={<NavArrowRightIcon />}
                aria-label={t('common.next')}
                disabled={!canScroll.forward}
                onClick={() => scrollByCard(1)}
              />
            </>
          )}
        </div>
      </Container>
    </section>
  )
}
