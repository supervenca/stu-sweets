import { useEffect, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import fallbackImage from '@/assets/hero-fallback.jpg'
import { ButtonLink } from '@/components/Button/Button'
import Container from '@/components/Container/Container'
import { useLocalizedPath } from '@/i18n/useLang'
import { useBannerSlides, useCategoryTree, useProducts } from '@/queries/catalog.queries'
import { getImageUrl } from '@/shared/utils/imageUrl'
import s from './HeroBanner.module.scss'

const AUTOPLAY_MS = 6000

export default function HeroBanner() {
  const { t } = useTranslation()
  const localize = useLocalizedPath()
  const slides = useBannerSlides()
  const tree = useCategoryTree()
  const products = useProducts()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set())

  const slideImages = slides.data?.map((slide) => getImageUrl(slide.imageUrl)).filter((src) => !broken.has(src)) ?? []
  const images = slides.isPending ? [] : slideImages.length ? slideImages : [fallbackImage]
  const current = images.length ? index % images.length : 0

  useEffect(() => {
    if (images.length < 2 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setIndex((i) => i + 1), AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [images.length, paused])


  const hasBestsellers = Boolean(products.data?.some((product) => product.isBestseller))
  const firstSubCategory = tree.data?.find((category) => category.subCategories.length)?.subCategories[0]
  const ctaTarget = hasBestsellers || !firstSubCategory ? '#bestsellers' : localize(`/catalog/${firstSubCategory.id}`)

  function onCtaClick(event: MouseEvent<HTMLAnchorElement>) {
    if (ctaTarget !== '#bestsellers') return
    const target = document.getElementById('bestsellers')
    if (!target) return
    event.preventDefault()
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section className={s.hero}>
      <div
        className={s.stage}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {images.map((src, i) => (
          <img
            key={src}
            className={s.slide}
            data-active={i === current || undefined}
            src={src}
            alt=""
            fetchPriority={i === 0 ? 'high' : undefined}
            onError={() => src !== fallbackImage && setBroken((current) => new Set(current).add(src))}
          />
        ))}
        <div className={s.overlay} />

        <Container className={s.content}>
          <div className={s.text}>
            <h1 className={s.title}>{t('home.heroTitle')}</h1>
            <p className={s.lead}>{t('home.heroText')}</p>
          </div>
          <ButtonLink to={ctaTarget} variant="secondary" size="l" onClick={onCtaClick}>
            {t('home.heroCta')}
          </ButtonLink>
        </Container>
      </div>

      <div className={s.pagination}>
        {images.length > 1 &&
          images.map((src, i) => (
            <button
              key={src}
              type="button"
              className={s.dot}
              aria-label={t('home.slide', { current: i + 1, total: images.length })}
              aria-current={i === current || undefined}
              onClick={() => setIndex(i)}
            >
              <span className={s.indicator} />
            </button>
          ))}
      </div>
    </section>
  )
}
