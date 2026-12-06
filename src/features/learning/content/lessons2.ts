import type { Lesson } from './types'

/** Lessons 08–14: operations, products, angles, projection, direction cosines */
export const LESSONS_2: Lesson[] = [
  {
    id: 'addition',
    num: 8,
    unit: 2,
    vizMode: 'addition',
    title: { km: 'ផលបូកវ៉ិចទ័រ', en: 'Vector Addition' },
    sections: [
      {
        heading: { km: 'វិធីពីរ', en: 'Two constructions' },
        body: {
          km: 'ផលបូកវ៉ិចទ័រអាចធ្វើបានពីរវិធី៖ (1) ច្បាប់ត្រីកោណ — ដាក់វ៉ិចទ័រ b បន្តពីចំណុចបញ្ចប់របស់ a រួចផ្លូវពីដើម a ដល់ចុង b ជាផលបូក។ (2) ច្បាប់ប្រជ្រុងផ្តួលកំរង (parallelogram) — ដាក់វ៉ិចទ័រទាំងពីរពីចំណុចដូចគ្នា ហើយផលបូកជាម្រាមឆ្នូតរបស់ប្រជ្រុងផ្តួលកំរង។',
          en: 'Two classic constructions: (1) the triangle law — place b after the tip of a; the result runs from the tail of a to the tip of b. (2) the parallelogram law — place both vectors at the same tail; the diagonal of the parallelogram is the sum.',
        },
        formulas: ['\\vec{a}+\\vec{b} = (a_x{+}b_x,\\ a_y{+}b_y,\\ a_z{+}b_z)'],
      },
      {
        heading: { km: 'លក្ខណៈសម្បត្តិ', en: 'Properties' },
        body: {
          km: 'ផលបូកវ៉ិចទ័រអាចប្តូរទីតាំងបាន៖ a + b = b + a ហើយជាក្រុម៖ (a + b) + c = a + (b + c)។',
          en: 'Vector addition is commutative (a + b = b + a) and associative ((a + b) + c = a + (b + c)).',
        },
      },
    ],
    keyFormulas: ['\\vec{a}+\\vec{b} = (a_x{+}b_x,\\ a_y{+}b_y,\\ a_z{+}b_z)'],
    worked: {
      problem: { km: 'បូក a = (2, −1, 3) និង b = (1, 4, −2)។', en: 'Add a = (2, −1, 3) and b = (1, 4, −2).' },
      steps: [{ latex: '\\vec{a}+\\vec{b} = (2{+}1,\\ -1{+}4,\\ 3{+}(-2))' }],
      answerLatex: '\\vec{a}+\\vec{b} = (3,\\ 3,\\ 1)',
    },
    quiz: [
      {
        prompt: { km: 'a + b = ? ដែល a = (1, 0, 2), b = (3, 2, −1)', en: 'a + b = ? with a = (1, 0, 2), b = (3, 2, −1)' },
        choices: [{ text: '(4, 2, 1)' }, { text: '(4, 2, 3)' }, { text: '(2, 2, 1)' }, { text: '(4, 0, 1)' }],
        answer: 0,
      },
    ],
    summary: [{ km: 'បូកសមាសភាគតីមួយៗ', en: 'Add components pairwise' }],
  },
  {
    id: 'subtraction',
    num: 9,
    unit: 2,
    vizMode: 'subtraction',
    title: { km: 'ផលដកវ៉ិចទ័រ', en: 'Vector Subtraction' },
    sections: [
      {
        heading: { km: 'ដក = បូកនឹងវ៉ិចទ័រវិជ្ជមាន', en: 'Subtract = add the opposite' },
        body: {
          km: 'a − b = a + (−b)។ ក្នុងទិដ្ឋភាពធរណីមាត្រ វ៉ិចទ័រ a − b គឺជាព្រួញពីចំណុចបញ្ចប់របស់ b ទៅចំណុចបញ្ចប់របស់ a។',
          en: 'a − b = a + (−b). Geometrically, a − b is the arrow from the tip of b to the tip of a.',
        },
        formulas: ['\\vec{a}-\\vec{b} = (a_x{-}b_x,\\ a_y{-}b_y,\\ a_z{-}b_z)'],
      },
    ],
    keyFormulas: ['\\vec{a}-\\vec{b} = \\vec{a} + (-\\vec{b})'],
    worked: {
      problem: { km: 'ដក b = (2, 5, 1) ពី a = (7, 3, 4)។', en: 'Subtract b = (2, 5, 1) from a = (7, 3, 4).' },
      steps: [{ latex: '\\vec{a}-\\vec{b} = (7{-}2,\\ 3{-}5,\\ 4{-}1)' }],
      answerLatex: '\\vec{a}-\\vec{b} = (5,\\ -2,\\ 3)',
    },
    quiz: [
      {
        prompt: { km: 'ក្នុងទិដ្ឋភាពធរណីមាត្រ a − b គឺជាព្រួញពីណាទៅណា?', en: 'Geometrically, a − b points from…' },
        choices: [
          { text: { km: 'ចុង b ទៅចុង a', en: 'tip of b to tip of a' } },
          { text: { km: 'ចុង a ទៅចុង b', en: 'tip of a to tip of b' } },
        ],
        answer: 0,
      },
    ],
    summary: [{ km: 'a − b = a + (−b)', en: 'a − b = a + (−b)' }],
  },
  {
    id: 'scalar-mult',
    num: 10,
    unit: 2,
    vizMode: 'single',
    title: { km: 'គុណស្កាឡា', en: 'Scalar Multiplication' },
    sections: [
      {
        heading: { km: 'និយមន័យ', en: 'Definition' },
        body: {
          km: 'គុណវ៉ិចទ័រនឹងលេខ k (ស្កាឡា) ផ្លាស់ប្តូរប្រវែង៖ ប្រសិនបើ k > 1 វ៉ិចទ័រវែងជាងដើម បើ 0 < k < 1 ខ្លីជាង បើ k < 0 ក្លាយទិសប្រឆាំង។ ទិសរក្សាឬត្រូវប្រឆាំង តែមិនអាចកាច់ជ្រុលបានទេ។',
          en: 'Multiplying a vector by a scalar k scales its length: k > 1 stretches, 0 < k < 1 shrinks, k < 0 also reverses direction. The result is always parallel to the original.',
        },
        formulas: ['k\\vec{a} = (ka_x,\\ ka_y,\\ ka_z)', '|k\\vec{a}| = |k|\\cdot|\\vec{a}|'],
      },
    ],
    keyFormulas: ['k\\vec{a} = (ka_x,\\ ka_y,\\ ka_z)'],
    worked: {
      problem: { km: 'គុណ a = (2, −4, 6) ដោយ k = −0.5។', en: 'Multiply a = (2, −4, 6) by k = −0.5.' },
      steps: [{ latex: '-0.5\\,\\vec{a} = (-1,\\ 2,\\ -3)' }],
      answerLatex: '-0.5\\,\\vec{a} = (-1,\\ 2,\\ -3)',
    },
    quiz: [
      {
        prompt: { km: '3a និង a មានទំនាក់ទំនងដូចម្តេច?', en: 'How are 3a and a related?' },
        choices: [{ text: { km: 'ស្រប វែងជាង 3 ដង', en: 'Parallel, 3× longer' } }, { text: { km: 'កែងគ្នា', en: 'Perpendicular' } }, { text: { km: 'ដូចគ្នា', en: 'Identical' } }],
        answer: 0,
      },
    ],
    summary: [{ km: 'k·a ស្របនឹង a ជានិច្ច', en: 'k·a is always parallel to a' }],
  },
  {
    id: 'dot',
    num: 11,
    unit: 3,
    vizMode: 'dot',
    title: { km: 'ផលគុណស្កាឡា (Dot Product)', en: 'Dot Product' },
    sections: [
      {
        heading: { km: 'និយមន័យ', en: 'Definition' },
        body: {
          km: 'ផលគុណស្កាឡា (ឬផលគុណចំណុច) នៃវ៉ិចទ័រពីរផ្តល់លទ្ធផលជាស្កាឡា (លេខ)។ វាស្មើនឹងផលបូកនៃផលគុណសមាសភាគ ឬផលគុណប្រវែងគុណកូស៊ីនុសនៃមុំ។',
          en: 'The dot product of two vectors is a scalar. It equals the sum of component products, or the product of the magnitudes times the cosine of the angle between them.',
        },
        formulas: ['\\vec{a}\\cdot\\vec{b} = a_xb_x + a_yb_y + a_zb_z', '\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\theta'],
      },
      {
        heading: { km: 'លក្ខណៈសំខាន់', en: 'Key properties' },
        body: {
          km: 'ប្រសិនបើ a · b = 0 និងវ៉ិចទ័រទាំងពីរមិនសូន្យ នោះវ៉ិចទ័រកែងគ្នា។ ផលគុណស្កាឡាធ្វើឱ្យគណនាការងារក្នុងរូបវិទ្យា៖ W = F · d។',
          en: 'If a · b = 0 for two non-zero vectors, they are perpendicular. In physics the dot product computes work: W = F · d.',
        },
        bullets: [
          { km: 'a·b = b·a (交换)', en: 'a·b = b·a (commutative)' },
          { km: 'a·a = |a|²', en: 'a·a = |a|²' },
        ],
      },
    ],
    keyFormulas: ['\\vec{a}\\cdot\\vec{b} = a_xb_x + a_yb_y + a_zb_z', '\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\theta'],
    worked: {
      problem: { km: 'គណនា a · b សម្រាប់ a = (1, 2, 3), b = (4, −5, 6)។', en: 'Compute a · b for a = (1, 2, 3), b = (4, −5, 6).' },
      steps: [
        { latex: '\\vec{a}\\cdot\\vec{b} = 1\\cdot4 + 2\\cdot(-5) + 3\\cdot6' },
        { latex: '= 4 - 10 + 18' },
      ],
      answerLatex: '\\vec{a}\\cdot\\vec{b} = 12',
    },
    quiz: [
      {
        prompt: { km: 'a · b = ? ដែល a = (2, 0, 1), b = (1, 3, 2)', en: 'a · b = ? for a = (2, 0, 1), b = (1, 3, 2)' },
        choices: [{ text: '4' }, { text: '5' }, { text: '6' }, { text: '8' }],
        answer: 0,
        explain: { km: '2·1 + 0·3 + 1·2 = 4', en: '2·1 + 0·3 + 1·2 = 4' },
      },
      {
        prompt: { km: 'បើ a · b = 0 (មិនសូន្យទាំងពីរ) តើវ៉ិចទ័រធ្វើអ្វី?', en: 'If a · b = 0 (both non-zero), the vectors are…' },
        choices: [{ text: { km: 'កែងគ្នា', en: 'Perpendicular' } }, { text: { km: 'ស្របគ្នា', en: 'Parallel' } }],
        answer: 0,
      },
    ],
    summary: [
      { km: 'Dot product ផ្តល់លេខ មិនមែនវ៉ិចទ័រ', en: 'Dot product gives a number, not a vector' },
      { km: 'សូន្យ → កែងគ្នា', en: 'Zero → perpendicular' },
    ],
  },
  {
    id: 'cross',
    num: 12,
    unit: 3,
    vizMode: 'cross',
    title: { km: 'ផលគុណវ៉ិចទ័រ (Cross Product)', en: 'Cross Product' },
    sections: [
      {
        heading: { km: 'និយមន័យ', en: 'Definition' },
        body: {
          km: 'ផលគុណវ៉ិចទ័រ a × b ផ្តល់វ៉ិចទ័រថ្មីដែលកែងទាំង a និង b។ ប្រវែងរបស់វាគឺ |a||b|sinθ — ក្រឡាផ្ទៃប្រជ្រុងផ្តួលកំរងដែល a និង b គ្របដណ្តប់។ ទិសកំណត់ដោយច្បាប់ដៃស្តាំ។',
          en: 'The cross product a × b gives a new vector perpendicular to both a and b. Its length is |a||b|sinθ — the area of the parallelogram spanned by a and b. The direction follows the right-hand rule.',
        },
        formulas: [
          '\\vec{a}\\times\\vec{b} = (a_yb_z{-}a_zb_y,\\ a_zb_x{-}a_xb_z,\\ a_xb_y{-}a_yb_x)',
          '|\\vec{a}\\times\\vec{b}| = |\\vec{a}||\\vec{b}|\\sin\\theta',
        ],
      },
      {
        heading: { km: 'លក្ខណៈ', en: 'Properties' },
        body: {
          km: 'ប្តូរទីតាំងសញ្ញាប្តូរ៖ a × b = −(b × a)។ បើវ៉ិចទ័រស្របគ្នា ផលគុណវ៉ិចទ័រជាវ៉ិចទ័រសូន្យ។',
          en: 'It is anti-commutative: a × b = −(b × a). Parallel vectors give the zero vector.',
        },
      },
    ],
    keyFormulas: ['\\hat{i}\\times\\hat{j} = \\hat{k}', '\\vec{a}\\times\\vec{a} = \\vec{0}'],
    worked: {
      problem: { km: 'គណនា î × ĵ។', en: 'Compute î × ĵ.' },
      steps: [{ text: { km: 'តាមច្បាប់ដៃស្តាំ វ៉ិចទ័រលទ្ធផលដើរតាមអក្ស z។', en: 'By the right-hand rule the result points along z.' } }],
      answerLatex: '\\hat{i}\\times\\hat{j} = \\hat{k}',
    },
    quiz: [
      {
        prompt: { km: 'a × b ជាអ្វី បើ a និង b ស្របគ្នា?', en: 'What is a × b if a and b are parallel?' },
        choices: [{ text: { km: 'វ៉ិចទ័រសូន្យ', en: 'Zero vector' } }, { text: { km: 'វ៉ិចទ័រឯកតា', en: 'Unit vector' } }],
        answer: 0,
      },
      {
        prompt: { km: 'b × a = ?', en: 'b × a = ?' },
        choices: [{ text: 'a × b' }, { text: '−(a × b)' }],
        answer: 1,
      },
    ],
    summary: [
      { km: 'a × b កែងទាំង a និង b', en: 'a × b is perpendicular to both' },
      { km: 'ប្រវែង = ក្រឡាផ្ទៃប្រជ្រុងផ្តួលកំរង', en: 'Length = parallelogram area' },
    ],
  },
  {
    id: 'angle',
    num: 13,
    unit: 3,
    vizMode: 'angle',
    title: { km: 'មុំរវាងវ៉ិចទ័រ', en: 'Angle Between Vectors' },
    sections: [
      {
        heading: { km: 'របម្រឹងកូស៊ីនុស', en: 'The cosine formula' },
        body: {
          km: 'មុំ θ រវាងវ៉ិចទ័រពីរ (0° ≤ θ ≤ 180°) រកបានដោយរបម្រឹងកូស៊ីនុស។ cosθ = (a · b)/(|a||b|)។',
          en: 'The angle θ between two vectors (0° ≤ θ ≤ 180°) comes from cos θ = (a · b)/(|a||b|).',
        },
        formulas: ['\\cos\\theta = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}|\\,|\\vec{b}|}'],
      },
    ],
    keyFormulas: ['\\cos\\theta = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}'],
    worked: {
      problem: { km: 'រកមុំរវាង a = (1, 0, 0) និង b = (1, 1, 0)។', en: 'Find the angle between a = (1, 0, 0) and b = (1, 1, 0).' },
      steps: [
        { latex: '\\vec{a}\\cdot\\vec{b} = 1,\\quad |\\vec{a}| = 1,\\quad |\\vec{b}| = \\sqrt{2}' },
        { latex: '\\cos\\theta = \\dfrac{1}{\\sqrt{2}}' },
      ],
      answerLatex: '\\theta = 45^\\circ',
    },
    quiz: [
      {
        prompt: { km: 'មុំរវាង a និង 2a គឺជាប៉ុន្មាន?', en: 'The angle between a and 2a is…' },
        choices: [{ text: '0°' }, { text: '45°' }, { text: '90°' }, { text: '180°' }],
        answer: 0,
      },
    ],
    summary: [{ km: 'θ = arccos((a·b)/(|a||b|))', en: 'θ = arccos((a·b)/(|a||b|))' }],
  },
  {
    id: 'projection',
    num: 14,
    unit: 3,
    vizMode: 'projection',
    title: { km: 'ប្រូជេកស្យុងវ៉ិចទ័រ', en: 'Vector Projection' },
    sections: [
      {
        heading: { km: 'អត្ថន័យ', en: 'Meaning' },
        body: {
          km: 'ប្រូជេកស្យុងរបស់ a លើ b គឺជា "ស្រមោល" របស់ a តាមបន្ទាត់របស់ b — ជាវ៉ិចទ័រស្របនឹង b។ សមាសភាគស្កាឡាគឺ (a·b)/|b|។',
          en: 'The projection of a onto b is the "shadow" of a along the line of b — a vector parallel to b. Its scalar component is (a·b)/|b|.',
        },
        formulas: ['\\mathrm{proj}_{\\vec{b}}(\\vec{a}) = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|^2}\\,\\vec{b}'],
      },
    ],
    keyFormulas: ['\\mathrm{proj}_{\\vec{b}}(\\vec{a}) = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|^2}\\,\\vec{b}'],
    worked: {
      problem: { km: 'ប្រូជេកស្យុង a = (3, 4, 0) លើ b = (1, 0, 0)?', en: 'Project a = (3, 4, 0) onto b = (1, 0, 0).' },
      steps: [
        { latex: '\\vec{a}\\cdot\\vec{b} = 3,\\quad |\\vec{b}|^2 = 1' },
        { latex: '\\mathrm{proj} = 3\\,(1,\\ 0,\\ 0)' },
      ],
      answerLatex: '\\mathrm{proj}_{\\vec{b}}(\\vec{a}) = (3,\\ 0,\\ 0)',
    },
    quiz: [
      {
        prompt: { km: 'ប្រូជេកស្យុងរបស់ a លើ b ស្របនឹងអ្វី?', en: 'The projection of a onto b is parallel to…' },
        choices: [{ text: 'a' }, { text: 'b' }, { text: 'a × b' }],
        answer: 1,
      },
    ],
    summary: [{ km: 'proj = (a·b/|b|²)·b', en: 'proj = (a·b/|b|²)·b' }],
  },
  {
    id: 'direction-cosines',
    num: 15,
    unit: 3,
    title: { km: 'កូស៊ីនុសនៃទិស', en: 'Direction Cosines' },
    sections: [
      {
        heading: { km: 'និយមន័យ', en: 'Definition' },
        body: {
          km: 'កូស៊ីនុសនៃទិសគឺជាកូស៊ីនុសនៃមុំរវាងវ៉ិចទ័រនិងអក្ស x, y, z។ វាស្មើនឹងសមាសភាគចែកដោយប្រវែង — ដូចជាសមាសភាគរបស់វ៉ិចទ័រឯកតា។',
          en: 'Direction cosines are the cosines of the angles the vector makes with x, y and z. They equal the components divided by the magnitude — exactly the components of the unit vector.',
        },
        formulas: ['\\cos\\alpha = \\dfrac{a_x}{|\\vec{a}|}', '\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1'],
      },
    ],
    keyFormulas: ['\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1'],
    worked: {
      problem: { km: 'រកកូស៊ីនុសនៃទិសរបស់ a = (2, 0, 0)។', en: 'Find the direction cosines of a = (2, 0, 0).' },
      steps: [{ latex: '(\\cos\\alpha,\\ \\cos\\beta,\\ \\cos\\gamma) = (1,\\ 0,\\ 0)' }],
      answerLatex: '\\alpha = 0^\\circ,\\ \\beta = \\gamma = 90^\\circ',
    },
    quiz: [
      {
        prompt: { km: 'ផលបូកការ៉េនៃកូស៊ីនុសទិសស្មើប៉ុន្មាន?', en: 'The sum of squared direction cosines equals…' },
        choices: [{ text: '0' }, { text: '1' }, { text: '|a|' }],
        answer: 1,
      },
    ],
    summary: [{ km: 'កូស៊ីនុសទិស = សមាសភាគនៃវ៉ិចទ័រឯកតា', en: 'Direction cosines = unit vector components' }],
  },
]
