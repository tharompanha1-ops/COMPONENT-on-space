import type { Lesson } from './types'

/** Lessons 16–19: lines, planes, physics applications */
export const LESSONS_3: Lesson[] = [
  {
    id: 'lines-3d',
    num: 16,
    unit: 3,
    vizMode: 'line3d',
    title: { km: 'បន្ទាត់ក្នុងលំហ 3D', en: 'Lines in 3D' },
    sections: [
      {
        heading: { km: 'សមីការប៉ារ៉ាម៉ែត្រ', en: 'Parametric equation' },
        body: {
          km: 'បន្ទាត់ក្នុងលំហត្រូវកំណត់ដោយចំណុចមួយ r₀ និងវ៉ិចទ័រទិស d។ គ្រប់ចំណុចលើបន្ទាត់ស្ថិតក្នុងទម្រង់ r(t) = r₀ + t·d ដែល t ជាប៉ារ៉ាម៉ែត្រពិត។',
          en: 'A line in space is defined by a point r₀ and a direction vector d. Every point on the line is r(t) = r₀ + t·d for a real parameter t.',
        },
        formulas: ['\\vec{r}(t) = \\vec{r}_0 + t\\,\\vec{d}', '\\dfrac{x-x_0}{d_x} = \\dfrac{y-y_0}{d_y} = \\dfrac{z-z_0}{d_z}'],
      },
      {
        heading: { km: 'ទម្រង់ស៊ីមេទ្រី', en: 'Symmetric form' },
        body: {
          km: 'ពេលសមាសភាគទិសទាំងអស់មិនសូន្យ យើងអាចសរសេរទម្រង់ស៊ីមេទ្រី។ បើសមាសភាគណាមួយសូន្យ ត្រូវប្រើទម្រង់ប៉ារ៉ាម៉ែត្រដាច់ដោយឡែក។',
          en: 'When all direction components are non-zero we can write the symmetric form. If a component is zero, keep the parametric form.',
        },
      },
    ],
    keyFormulas: ['\\vec{r}(t) = \\vec{r}_0 + t\\,\\vec{d}'],
    worked: {
      problem: { km: 'សរសេរសមីការបន្ទាត់តាម (1, 2, 0) ទិស d = (2, −1, 1)។', en: 'Write the line through (1, 2, 0) with direction d = (2, −1, 1).' },
      steps: [{ latex: 'x = 1 + 2t,\\ y = 2 - t,\\ z = t' }],
      answerLatex: '\\vec{r}(t) = (1{+}2t,\\ 2{-}t,\\ t)',
    },
    quiz: [
      {
        prompt: { km: 'បន្ទាត់ត្រូវកំណត់ដោយអ្វីខ្លះ?', en: 'A line is defined by…' },
        choices: [
          { text: { km: 'ចំណុច + វ៉ិចទ័រទិស', en: 'a point + a direction vector' } },
          { text: { km: 'វ៉ិចទ័រទិសតែប៉ុណ្ណោះ', en: 'only a direction vector' } },
        ],
        answer: 0,
      },
    ],
    summary: [{ km: 'r(t) = r₀ + t·d', en: 'r(t) = r₀ + t·d' }],
  },
  {
    id: 'planes-3d',
    num: 17,
    unit: 3,
    vizMode: 'plane3d',
    title: { km: 'ប្លង់ក្នុងលំហ 3D', en: 'Planes in 3D' },
    sections: [
      {
        heading: { km: 'សមីការទូទៅ', en: 'General equation' },
        body: {
          km: 'ប្លង់ត្រូវកំណត់ដោយចំណុចមួយ និងវ៉ិចទ័រកែង (normal) n។ គ្រប់ចំណុច (x, y, z) លើប្លង់ឆ្លើយតបនឹងសមីការ n·(r − r₀) = 0 ឬ ax + by + cz = d។',
          en: 'A plane is defined by a point and a normal vector n. Every point (x, y, z) on the plane satisfies n·(r − r₀) = 0, i.e. ax + by + cz = d.',
        },
        formulas: ['\\vec{n}\\cdot(\\vec{r} - \\vec{r}_0) = 0', 'ax + by + cz = d'],
      },
      {
        heading: { km: 'ប្លង់តាមចំណុចបី', en: 'Plane through three points' },
        body: {
          km: 'ចំណុចបីមិនស្ថិតលើបន្ទាត់តែមួយកំណត់ប្លង់តែមួយ។ វ៉ិចទ័រកែងរកបានដោយផលគុណវ៉ិចទ័រនៃវ៉ិចទ័រពីរក្នុងប្លង់។',
          en: 'Three non-collinear points define a unique plane. The normal comes from the cross product of two in-plane vectors.',
        },
      },
    ],
    keyFormulas: ['ax + by + cz = d', '\\vec{n} = (\\vec{b}-\\vec{a})\\times(\\vec{c}-\\vec{a})'],
    worked: {
      problem: { km: 'រកសមីការប្លង់ xy។', en: 'Find the equation of the xy-plane.' },
      steps: [
        { text: { km: 'ចំណុចណាមួយ (x, y, 0) និង normal (0, 0, 1)។', en: 'Any point (x, y, 0) with normal (0, 0, 1).' } },
      ],
      answerLatex: 'z = 0',
    },
    quiz: [
      {
        prompt: { km: 'ប្លង់ត្រូវកំណត់ដោយចំណុចប៉ុន្មាន (មិនស្ថិតលើបន្ទាត់តែមួយ)?', en: 'How many non-collinear points define a plane?' },
        choices: [{ text: '2' }, { text: '3' }, { text: '4' }],
        answer: 1,
      },
    ],
    summary: [{ km: 'n·(r − r₀) = 0', en: 'n·(r − r₀) = 0' }],
  },
  {
    id: 'mechanics',
    num: 18,
    unit: 4,
    title: { km: 'ការអនុវត្តក្នុងមេកានិច', en: 'Applications in Mechanics' },
    sections: [
      {
        heading: { km: 'បរិមាណវ៉ិចទ័រក្នុងមេកានិច', en: 'Vector quantities in mechanics' },
        body: {
          km: 'មេកានិចប្រើវ៉ិចទ័រជាច្រើន៖ ទីតាំង r ការផ្លាស់ទី Δr = r₂ − r₁ វ៉េឡូស៊ីតេ v = dr/dt អាសេលេរ៉ាស៊ីយ៉ុង a = dv/dt កម្លាំង F និងម៉ូម៉ង់តុម p = mv។ ទាំងអស់មានទិស។',
          en: 'Mechanics is full of vectors: position r, displacement Δr = r₂ − r₁, velocity v = dr/dt, acceleration a = dv/dt, force F and momentum p = mv — all with direction.',
        },
        formulas: ['\\Delta\\vec{r} = \\vec{r}_2 - \\vec{r}_1', '\\vec{v} = \\dfrac{d\\vec{r}}{dt}', '\\vec{F} = m\\vec{a}', '\\vec{p} = m\\vec{v}'],
      },
      {
        heading: { km: 'ឧទាហរណ៍', en: 'Example' },
        body: {
          km: 'ចលនាគ្រាប់បាញ់៖ វ៉េឡូស៊ីតេដើម v₀ បំបែកជាសមាសភាគផ្តេក (មិនប្តូរ) និងបញ្ឈរ (ប្តូរដោយ g)។ នេះជាការប្រើសមាសភាគវ៉ិចទ័រផ្ទាល់។',
          en: 'Projectile motion: the initial velocity v₀ splits into a horizontal component (unchanged) and a vertical component (changed by g) — a direct use of vector components.',
        },
      },
    ],
    keyFormulas: ['\\vec{F} = m\\vec{a}', '\\vec{p} = m\\vec{v}', 'W = \\vec{F}\\cdot\\vec{d}'],
    worked: {
      problem: { km: 'កម្លាំង 10 N ដើរតាម x អូសវត្ថុ 3 m តាម x។ រកការងារ។', en: 'A 10 N force along x pulls an object 3 m along x. Find the work.' },
      steps: [{ latex: 'W = \\vec{F}\\cdot\\vec{d} = 10\\cdot3 = 30\\ \\text{J}' }],
      answerLatex: 'W = 30\\ \\text{J}',
    },
    quiz: [
      {
        prompt: { km: 'ម៉ូម៉ង់តុម p = ?', en: 'Momentum p = ?' },
        choices: [{ text: 'mv' }, { text: 'ma' }, { text: 'mgh' }],
        answer: 0,
      },
      {
        prompt: { km: 'ការងារ W គណនាដោយផលគុណប្រភេទអ្វី?', en: 'Work W is computed with which product?' },
        choices: [{ text: { km: 'Dot product', en: 'Dot product' } }, { text: { km: 'Cross product', en: 'Cross product' } }],
        answer: 0,
      },
    ],
    summary: [{ km: 'មេកានិច = វ៉ិចទ័រទីតាំង ល្បឿន កម្លាំង', en: 'Mechanics = position, velocity, force vectors' }],
  },
  {
    id: 'em',
    num: 19,
    unit: 4,
    title: { km: 'ការអនុវត្តក្នុងអគ្គិសនី និងម៉ាញេទិក', en: 'Applications in Electricity & Magnetism' },
    sections: [
      {
        heading: { km: 'វាល និងកម្លាំង', en: 'Fields and forces' },
        body: {
          km: 'វាលអគ្គិសនី E គឺជាវ៉ិចទ័រ៖ F = qE សម្រាប់បន្ទុក q។ វាលម៉ាញេទិក B ក៏ជាវ៉ិចទ័រដែរ។ កម្លាំងម៉ាញេទិកលើបន្ទុកចល័តគឺ F = q(v × B) — ផលគុណវ៉ិចទ័រ! កម្លាំងនេះកែងទាំង v និង B ហើយសូន្យពេល v ស្របនឹង B។',
          en: 'The electric field E is a vector: F = qE for charge q. The magnetic field B is a vector too. The magnetic force on a moving charge is F = q(v × B) — a cross product! This force is perpendicular to both v and B and vanishes when v is parallel to B.',
        },
        formulas: ['\\vec{F} = q\\vec{E}', '\\vec{F} = q(\\vec{v}\\times\\vec{B})', '|\\vec{F}| = |q|\\,|\\vec{v}||\\vec{B}|\\sin\\theta'],
      },
      {
        heading: { km: 'ឯកតារូបវិទ្យា', en: 'Physical units' },
        body: {
          km: 'គួរចាំថា វ៉ិចទ័រជាគោលគំនិតគណិត — ឯកតាវាស់ជាការពិត៖ កម្លាំងជាន្យូតុន (N) វាលអគ្គិសនីជា N/C វាលម៉ាញេទិកជា Tesla (T) បន្ទុកជា Coulomb (C)។ គណិតមិនប្តូរ ប៉ុន្តែឯកតាមកជាមួយរូបវិទ្យា។',
          en: 'Remember: vectors are the mathematical objects; the units come from physics — force in newtons (N), electric field in N/C, magnetic field in tesla (T), charge in coulombs (C). The math is the same; physics supplies the units.',
        },
      },
    ],
    keyFormulas: ['\\vec{F} = q(\\vec{v}\\times\\vec{B})'],
    worked: {
      problem: { km: 'បន្ទុក q = 2 C (វិជ្ជមាន) ដើរតាម x ល្បឿន v = (3, 0, 0) m/s ក្នុងវាល B = (0, 0, 0.5) T។ រក F។', en: 'A charge q = 2 C moves with v = (3, 0, 0) m/s in a field B = (0, 0, 0.5) T. Find F.' },
      steps: [
        { latex: '\\vec{v}\\times\\vec{B} = (3,0,0)\\times(0,0,0.5) = (0\\cdot0.5{-}0\\cdot0,\\ 0\\cdot0{-}3\\cdot0.5,\\ 0) = (0,\\ -1.5,\\ 0)' },
        { latex: '\\vec{F} = 2\\cdot(0,\\ -1.5,\\ 0)' },
      ],
      answerLatex: '\\vec{F} = (0,\\ -3,\\ 0)\\ \\text{N}',
    },
    quiz: [
      {
        prompt: { km: 'កម្លាំងម៉ាញេទិកគណនាដោយផលគុណប្រភេទអ្វី?', en: 'The magnetic force uses which product?' },
        choices: [{ text: 'v · B' }, { text: 'v × B' }, { text: '|v||B|' }],
        answer: 1,
      },
      {
        prompt: { km: 'តើ F ជាអ្វី បើ v ស្របនឹង B?', en: 'What is F when v is parallel to B?' },
        choices: [{ text: { km: 'សូន្យ', en: 'Zero' } }, { text: { km: 'អតិបរមា', en: 'Maximum' } }],
        answer: 0,
        explain: { km: 'sin(0°) = 0 → |F| = 0', en: 'sin(0°) = 0 → |F| = 0' },
      },
    ],
    summary: [{ km: 'F = q(v × B) — ផលគុណវ៉ិចទ័រក្នុងរូបវិទ្យាពិត', en: 'F = q(v × B) — cross products in real physics' }],
  },
]
