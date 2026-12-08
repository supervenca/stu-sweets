import { useTranslation } from 'react-i18next'
import s from './SizeGuideModal.module.scss'

// UI Kit → Product / Cake size diagram (120×100): a cake outline (accent, 1.5px) drawn
// to scale — 3.5px per cm, as in the design — with the diameter above and the height on the right.
const SCALE = 3.5
const BOX_W = 120
const BOX_H = 100

export default function CakeSizeDiagram({ diameter, height }: { diameter: number; height: number }) {
  const { t } = useTranslation()
  const w = diameter * SCALE
  const h = height * SCALE
  const ry = w * 0.12 // flattened top/bottom ellipse
  const bottom = Math.min(BOX_H - 1, Math.max(82, 29 + 2 * ry + h))
  const x0 = Math.max(2.5, (BOX_W - (w + 39)) / 2)
  const cx = x0 + w / 2
  const topY = bottom - ry - h // centre of the top ellipse
  const bottomY = bottom - ry // centre of the bottom ellipse
  const dimY = topY - ry - 9 // diameter line
  const dimX = x0 + w + 11 // height line

  return (
    <svg className={s.diagram} viewBox={`0 0 ${BOX_W} ${BOX_H}`} width={BOX_W} height={BOX_H} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
        <ellipse cx={cx} cy={topY} rx={w / 2} ry={ry} />
        <path d={`M${x0} ${topY} V${bottomY} A${w / 2} ${ry} 0 0 0 ${x0 + w} ${bottomY} V${topY}`} />
        <path d={`M${x0} ${dimY - 3} v6 M${x0} ${dimY} H${x0 + w} M${x0 + w} ${dimY - 3} v6`} />
        <path d={`M${dimX - 3} ${topY} h6 M${dimX} ${topY} V${bottomY} M${dimX - 3} ${bottomY} h6`} />
      </g>
      <text className={s.diagramLabel} x={cx} y={dimY - 6} textAnchor="middle">
        {t('sizeGuide.cm', { value: diameter })}
      </text>
      <text className={s.diagramLabel} x={dimX + 4} y={(topY + bottomY) / 2 - 2}>
        <tspan>{height}</tspan>
        <tspan x={dimX + 4} dy={14}>
          {t('sizeGuide.cmUnit')}
        </tspan>
      </text>
    </svg>
  )
}
