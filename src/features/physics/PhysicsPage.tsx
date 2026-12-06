import { lazy, Suspense } from 'react'
import { SectionTitle } from '@/components/ui/Panel'
import { TeX } from '@/components/ui/TeX'
import { useT } from '@/localization'
import { Spinner } from '@/components/ui/Spinner'

const MagneticForceDemo = lazy(() => import('./MagneticForceDemo').then((m) => ({ default: m.MagneticForceDemo })))
const ProjectileDemo = lazy(() => import('./ProjectileDemo').then((m) => ({ default: m.ProjectileDemo })))

/** Route: /physics */
export function PhysicsPage() {
  const t = useT()

  const mechTopics: Array<{ key: string; formula: string }> = [
    { key: 'phys.position', formula: '\\vec{r} = (x,\\ y,\\ z)' },
    { key: 'phys.displacement', formula: '\\Delta\\vec{r} = \\vec{r}_2 - \\vec{r}_1' },
    { key: 'phys.velocity', formula: '\\vec{v} = \\dfrac{d\\vec{r}}{dt}' },
    { key: 'phys.acceleration', formula: '\\vec{a} = \\dfrac{d\\vec{v}}{dt}' },
    { key: 'phys.force', formula: '\\vec{F} = m\\vec{a}' },
    { key: 'phys.momentum', formula: '\\vec{p} = m\\vec{v}' },
  ]
  const emTopics: Array<{ key: string; formula: string }> = [
    { key: 'phys.efield', formula: '\\vec{E} = \\dfrac{\\vec{F}}{q}' },
    { key: 'phys.bfield', formula: '\\vec{B}\\ \\text{(tesla, T)}' },
    { key: 'phys.eforce', formula: '\\vec{F} = q\\vec{E}' },
    { key: 'phys.bforce', formula: '\\vec{F} = q(\\vec{v}\\times\\vec{B})' },
  ]

  return (
    <div className="mx-auto max-w-5xl">
      <SectionTitle title={t('phys.title')} subtitle={t('phys.sub')} className="mt-2" />

      {/* mechanics */}
      <section className="mb-5">
        <h3 className="mb-3 font-khmer text-[16px] font-bold text-ink">⚙ {t('phys.mechanics')}</h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {mechTopics.map((tp) => (
            <div key={tp.key} className="card-link !transform-none">
              <div className="text-[13.5px] font-bold text-ink">{t(tp.key as never)}</div>
              <div className="tex-block mt-1">
                <TeX block>{tp.formula}</TeX>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* E&M */}
      <section className="mb-5">
        <h3 className="mb-3 font-khmer text-[16px] font-bold text-ink">⚡ {t('phys.em')}</h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {emTopics.map((tp) => (
            <div key={tp.key} className="card-link !transform-none">
              <div className="text-[13.5px] font-bold text-ink">{t(tp.key as never)}</div>
              <div className="tex-block mt-1">
                <TeX block>{tp.formula}</TeX>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="acrylic mb-5 rounded-2xl p-4">
        <p className="text-[13.5px] leading-relaxed text-dim">💡 {t('phys.vectorUnits')}</p>
      </div>

      {/* demos */}
      <Suspense fallback={<Spinner />}>
        <div className="mb-5">
          <MagneticForceDemo />
        </div>
        <div className="mb-8">
          <ProjectileDemo />
        </div>
      </Suspense>
    </div>
  )
}
