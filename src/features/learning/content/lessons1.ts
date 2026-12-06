import type { Lesson } from './types'

/** Lessons 01–07: foundations */
export const LESSONS_1: Lesson[] = [
  {
    id: 'intro',
    num: 1,
    unit: 1,
    vizMode: 'single',
    title: { km: 'ការណែនាំអំពីវ៉ិចទ័រ', en: 'Introduction to Vectors' },
    sections: [
      {
        heading: { km: 'និយមន័យ', en: 'Definition' },
        body: {
          km: 'វ៉ិចទ័រជាបរិមាណដែលមានទាំងប្រវែង (ឬប្រមាណ) និងទិស។ យើងសម្គាល់វ៉ិចទ័រដោយអក្សរមានព្រួញពីលើ ដូចជាវ៉ិចទ័រ a ឬវ៉ិចទ័រ AB។ ក្នុងលំហ 3D វ៉ិចទ័រត្រូវបានពិពណ៌នាដោយសមាសភាគបី (x, y, z)។',
          en: 'A vector is a quantity that has both magnitude (length) and direction. We write vectors with an arrow above the letter, such as vector a or vector AB. In 3D space a vector is described by three components (x, y, z).',
        },
        formulas: ['\\vec{AB} = \\vec{OB} - \\vec{OA}', '\\vec{a} = \\left(a_x,\\ a_y,\\ a_z\\right)'],
      },
      {
        heading: { km: 'ការតំណាង', en: 'Representation' },
        body: {
          km: 'វ៉ិចទ័រអាចតំណាងដោយព្រួញ៖ ចំណុចចាប់ផ្តើម (tail) និងចំណុចបញ្ចប់ (head)។ វ៉ិចទ័រ AB ចាប់ផ្តើមពី A ទៅ B។ ផ្លាសទីវ៉ិចទ័រដោយមិនប្តូរទិស និងប្រវែង គឺនៅតែជាវ៉ិចទ័រដូចគ្នា។',
          en: 'A vector can be drawn as an arrow with a tail and a head. Vector AB starts at A and ends at B. Sliding a vector without changing its direction or length gives the same vector — position does not matter for a free vector.',
        },
        bullets: [
          { km: 'ប្រវែង = ប្រមាណនៃវ៉ិចទ័រ', en: 'Length = magnitude of the vector' },
          { km: 'ទិស = ការទំនាញផ្លូវចិត្តនៃព្រួញ', en: 'Direction = where the arrow points' },
        ],
      },
    ],
    keyFormulas: ['\\vec{AB} = B - A', '|\\vec{AB}| = \\sqrt{(b_x-a_x)^2 + (b_y-a_y)^2 + (b_z-a_z)^2}'],
    worked: {
      problem: {
        km: 'ចំណុច A = (1, 2, 3) និង B = (4, 6, 8)។ រកវ៉ិចទ័រ \\vec{AB}។',
        en: 'Given A = (1, 2, 3) and B = (4, 6, 8), find the vector \\vec{AB}.',
      },
      steps: [
        { latex: '\\vec{AB} = B - A' },
        { latex: '\\vec{AB} = (4{-}1,\\ 6{-}2,\\ 8{-}3)' },
        { text: { km: 'ដកសមាសភាគតីមួយៗ', en: 'Subtract component by component' } },
      ],
      answerLatex: '\\vec{AB} = (3,\\ 4,\\ 5)',
    },
    quiz: [
      {
        prompt: { km: 'វ៉ិចទ័រ \\vec{BA} ជាអ្វី ប្រសិនបើ \\vec{AB} = (3, 4, 5)?', en: 'If \\vec{AB} = (3, 4, 5), what is \\vec{BA}?' },
        choices: [
          { text: '(3, 4, 5)' },
          { text: '(−3, −4, −5)' },
          { text: '(−3, 4, 5)' },
          { text: '(5, 4, 3)' },
        ],
        answer: 1,
        explain: { km: '\\vec{BA} = -\\vec{AB}', en: '\\vec{BA} = -\\vec{AB}' },
      },
      {
        prompt: { km: 'តើវ៉ិចទ័រមានតម្លៃអ្វីខ្លះ?', en: 'What does a vector have?' },
        choices: [
          { text: { km: 'ត្រឹមតែប្រមាណ', en: 'Only magnitude' } },
          { text: { km: 'ប្រមាណ និងទិស', en: 'Magnitude and direction' } },
          { text: { km: 'ត្រឹមតែទិស', en: 'Only direction' } },
          { text: { km: 'គ្មានទាំងពីរ', en: 'Neither' } },
        ],
        answer: 1,
      },
    ],
    summary: [
      { km: 'វ៉ិចទ័រ = ប្រមាណ + ទិស', en: 'A vector = magnitude + direction' },
      { km: '\\vec{AB} = B − A (ដកកូអរដោណេ)', en: '\\vec{AB} = B − A (subtract coordinates)' },
    ],
  },
  {
    id: 'scalars',
    num: 2,
    unit: 1,
    title: { km: 'ស្កាឡា និងវ៉ិចទ័រ', en: 'Scalars vs Vectors' },
    sections: [
      {
        heading: { km: 'ភាពខុសគ្នា', en: 'The difference' },
        body: {
          km: 'ស្កាឡាជាបរិមាណដែលមានត្រឹមតែប្រមាណ (លេខ) ដូចជាម៉ាស ពេលវេលា ឬសីតុណ្ហភាព។ វ៉ិចទ័រមានទាំងប្រមាណ និងទិស ដូចជាកម្លាំង វ៉េឡូស៊ីតេ។ លទ្ធផលនៃផលគុណស្កាឡានៃវ៉ិចទ័រពីរគឺជាស្កាឡា ប៉ុន្តែផលគុណវ៉ិចទ័រគឺជាវ៉ិចទ័រ។',
          en: 'A scalar has only magnitude (a number): mass, time, temperature. A vector has magnitude and direction: force, velocity. The dot product of two vectors is a scalar, while the cross product is a vector.',
        },
        bullets: [
          { km: 'ស្កាឡា៖ 5 kg, 3 s, 20 °C', en: 'Scalars: 5 kg, 3 s, 20 °C' },
          { km: 'វ៉ិចទ័រ៖ 10 N ទិសខាងជើង, 8 m/s ទិស axt', en: 'Vectors: 10 N north, 8 m/s along x' },
        ],
      },
    ],
    keyFormulas: ['\\vec{a}\\cdot\\vec{b} \\in \\mathbb{R} \\text{ (scalar)}', '\\vec{a}\\times\\vec{b} \\text{ (vector)}'],
    worked: {
      problem: { km: 'ប្រភេទណាជាវ៉ិចទ័រ៖ ម៉ាស សង្ខេបនៃចលនា ពេលវេលា?', en: 'Which is a vector: mass, displacement, or time?' },
      steps: [{ text: { km: 'ម៉ាស និងពេលវេលាគឺជាស្កាឡា។ ការផ្លាស់ទីមានទិស — វាជាវ៉ិចទ័រ។', en: 'Mass and time are scalars. Displacement has a direction — it is a vector.' } }],
    },
    quiz: [
      {
        prompt: { km: 'តើទាំងនេះជាស្កាឡាឬវ៉ិចទ័រ? សីតុណ្ហភាព', en: 'Is temperature a scalar or a vector?' },
        choices: [{ text: { km: 'ស្កាឡា', en: 'Scalar' } }, { text: { km: 'វ៉ិចទ័រ', en: 'Vector' } }],
        answer: 0,
      },
      {
        prompt: { km: 'ផលគុណស្កាឡា (dot product) ផ្តល់លទ្ធផលប្រភេទអ្វី?', en: 'The dot product of two vectors gives a…' },
        choices: [{ text: { km: 'វ៉ិចទ័រ', en: 'Vector' } }, { text: { km: 'ស្កាឡា', en: 'Scalar' } }],
        answer: 1,
      },
    ],
    summary: [
      { km: 'ស្កាឡា = លេខតែម្តង', en: 'Scalar = just a number' },
      { km: 'វ៉ិចទ័រ = លេខ + ទិស', en: 'Vector = number + direction' },
    ],
  },
  {
    id: 'coords2d',
    num: 3,
    unit: 1,
    title: { km: 'ប្រព័ន្ធកូអរដោណេ 2D', en: '2D Coordinate Systems' },
    sections: [
      {
        heading: { km: 'ប្រព័ន្ធអក្ស', en: 'The axes' },
        body: {
          km: 'ក្នុង 2D ចំណុចត្រូវបានពិពណ៌នាដោយគូ (x, y) ធៀបនឹងដើមគោល O។ អក្ស x គូរទៅដើមផ្តេក និងអក្ស y ទៅដើមបញ្ឈរ។ ប្រព័ន្ធត្រូវបែងចែកជាត្រីមាត្រ 4 (quadrants)។',
          en: 'In 2D a point is described by a pair (x, y) relative to the origin O. The x-axis is horizontal and the y-axis is vertical. The plane is divided into four quadrants.',
        },
        formulas: ['P = (x,\\ y)', 'O = (0, 0)'],
      },
    ],
    keyFormulas: ['d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}'],
    worked: {
      problem: { km: 'រកចម្ងាយពី (1, 2) ដល់ (4, 6)។', en: 'Find the distance from (1, 2) to (4, 6).' },
      steps: [{ latex: 'd = \\sqrt{(4{-}1)^2 + (6{-}2)^2} = \\sqrt{9+16} = 5' }],
      answerLatex: 'd = 5',
    },
    quiz: [
      {
        prompt: { km: 'ចំណុច (−2, 3) ស្ថិតក្នុងត្រីមាត្រណា?', en: 'Which quadrant contains (−2, 3)?' },
        choices: [{ text: 'I' }, { text: 'II' }, { text: 'III' }, { text: 'IV' }],
        answer: 1,
        explain: { km: 'x អវិជ្ជមាន, y វិជ្ជមាន → ត្រីមាត្រទី 2', en: 'x negative, y positive → quadrant II' },
      },
    ],
    summary: [{ km: 'ចំណុច 2D = (x, y)', en: 'A 2D point = (x, y)' }],
  },
  {
    id: 'coords3d',
    num: 4,
    unit: 1,
    vizMode: 'single',
    title: { km: 'ប្រព័ន្ធកូអរដោណេ 3D', en: '3D Coordinate Systems' },
    sections: [
      {
        heading: { km: 'លំហ ثلاث អក្ស', en: 'Three axes' },
        body: {
          km: 'ក្នុងលំហ 3D យើងប្រើអក្សបី x, y, z ដែលកែងគ្នា។ ចំណុចត្រូវពិពណ៌នាដោយត្រីសមាសភាគ (x, y, z)។ ប្រព័ន្ធជាប្រព័ន្ធដៃស្តាំ៖ បើម្រាមចង្អុលតាម x ហើយបត់ទៅ y ម្រាមដៃចង្អុលទៅ z។',
          en: 'In 3D we use three mutually perpendicular axes x, y, z. A point is described by a triple (x, y, z). The system is right-handed: pointing along x and curling toward y gives z.',
        },
        formulas: ['P = (x,\\ y,\\ z)', '\\hat{i},\\ \\hat{j},\\ \\hat{k}'],
      },
      {
        heading: { km: 'អក្សឯកតា', en: 'Unit vectors of the axes' },
        body: {
          km: 'អក្សឯកតា i, j, k (ដែលមានព្រួញពីលើ) មានប្រវែង 1 ដើរតាមអក្ស x, y, z។ វ៉ិចទ័រណាមួយអាចសរសេរជាផលបូកនៃសមាសភាគគុណនឹងអក្សឯកតាទាំងបី។',
          en: 'The unit vectors î, ĵ, k̂ have length 1 along x, y, z. Any vector can be written as a sum of its components times these unit vectors.',
        },
      },
    ],
    keyFormulas: ['\\vec{a} = a_x\\hat{i} + a_y\\hat{j} + a_z\\hat{k}'],
    worked: {
      problem: { km: 'សរសេរវ៉ិចទ័រ (2, −1, 3) ជាទម្រង់អក្សឯកតា។', en: 'Write (2, −1, 3) in unit-vector form.' },
      steps: [{ latex: '\\vec{a} = 2\\hat{i} - \\hat{j} + 3\\hat{k}' }],
      answerLatex: '\\vec{a} = 2\\hat{i} - \\hat{j} + 3\\hat{k}',
    },
    quiz: [
      {
        prompt: { km: 'ចំណុចដើមគោលក្នុង 3D គឺជាអ្វី?', en: 'What is the origin in 3D?' },
        choices: [{ text: '(0, 0)' }, { text: '(0, 0, 0)' }, { text: '(1, 1, 1)' }],
        answer: 1,
      },
    ],
    summary: [{ km: '3D = អក្សបី x, y, z កែងគ្នា', en: '3D = three perpendicular axes' }],
  },
  {
    id: 'components',
    num: 5,
    unit: 2,
    vizMode: 'components',
    title: { km: 'សមាសភាគវ៉ិចទ័រ', en: 'Vector Components' },
    sections: [
      {
        heading: { km: 'ការបំបែកវ៉ិចទ័រ', en: 'Breaking a vector apart' },
        body: {
          km: 'សមាសភាគរបស់វ៉ិចទ័រគឺជាការរួមភ្នាសរសេរវ៉ិចទ័រជាផលបូកនៃវ៉ិចទ័រតាមអក្សនីមួយៗ។ សមាសភាគ a_x គឺជាការជ្រុះរបស់វ៉ិចទ័រលើអក្ស x។',
          en: 'Components decompose a vector into the sum of axis-aligned vectors. The component a_x is the "shadow" of the vector on the x-axis.',
        },
        formulas: ['\\vec{a} = (a_x,\\ a_y,\\ a_z)', 'a_x = |\\vec{a}|\\cos\\alpha'],
      },
    ],
    keyFormulas: ['\\vec{a} = a_x\\hat{i} + a_y\\hat{j} + a_z\\hat{k}'],
    worked: {
      problem: { km: 'រកសមាសភាគរបស់វ៉ិចទ័រពី (1, 1, 1) ទៅ (4, 3, 2)។', en: 'Find the components of the vector from (1, 1, 1) to (4, 3, 2).' },
      steps: [{ latex: '\\vec{v} = (4{-}1,\\ 3{-}1,\\ 2{-}1) = (3,\\ 2,\\ 1)' }],
      answerLatex: '\\vec{v} = (3,\\ 2,\\ 1)',
    },
    quiz: [
      {
        prompt: { km: 'សមាសភាគ x របស់វ៉ិចទ័រពី (2, 5, 1) ទៅ (7, 5, 1) គឺជាអ្វី?', en: 'The x-component of the vector from (2, 5, 1) to (7, 5, 1) is…' },
        choices: [{ text: '5' }, { text: '7' }, { text: '2' }, { text: '9' }],
        answer: 0,
      },
    ],
    summary: [{ km: 'វ៉ិចទ័រ = ផលបូកនៃសមាសភាគតាមអក្ស', en: 'A vector = sum of axis components' }],
  },
  {
    id: 'magnitude',
    num: 6,
    unit: 2,
    vizMode: 'single',
    title: { km: 'ប្រវែងវ៉ិចទ័រ', en: 'Vector Magnitude' },
    sections: [
      {
        heading: { km: 'និយមន័យ', en: 'Definition' },
        body: {
          km: 'ប្រវែង (ឬម៉ូឌុល) នៃវ៉ិចទ័រគឺជាចម្ងាយពីចំណុចចាប់ផ្តើមដល់ចំណុចបញ្ចប់។ វាគណនាដោយទ្រឹស្តីបទពីthagore ក្នុងលំហ 3D។',
          en: 'The magnitude (modulus) of a vector is the distance from its start to its end — the 3D Pythagorean theorem.',
        },
        formulas: ['|\\vec{a}| = \\sqrt{a_x^2 + a_y^2 + a_z^2}', '|\\vec{AB}| = d(A, B)'],
      },
    ],
    keyFormulas: ['|\\vec{a}| = \\sqrt{a_x^2 + a_y^2 + a_z^2}'],
    worked: {
      problem: { km: 'រកប្រវែងរបស់ a = (2, −3, 6)។', en: 'Find |a| for a = (2, −3, 6).' },
      steps: [
        { latex: '|\\vec{a}| = \\sqrt{2^2 + (-3)^2 + 6^2} = \\sqrt{4+9+36}' },
        { latex: '|\\vec{a}| = \\sqrt{49} = 7' },
      ],
      answerLatex: '|\\vec{a}| = 7',
    },
    quiz: [
      {
        prompt: { km: 'រក |a| សម្រាប់ a = (3, 4, 0)។', en: 'Find |a| for a = (3, 4, 0).' },
        choices: [{ text: '5' }, { text: '7' }, { text: '12' }, { text: '25' }],
        answer: 0,
        explain: { km: '\\sqrt{9+16} = 5', en: '\\sqrt{9+16} = 5' },
      },
    ],
    summary: [{ km: 'ប្រវែងជាលេខ ≥ 0 ជានិច្ច', en: 'Magnitude is always ≥ 0' }],
  },
  {
    id: 'unit-vectors',
    num: 7,
    unit: 2,
    vizMode: 'single',
    title: { km: 'វ៉ិចទ័រឯកតា', en: 'Unit Vectors' },
    sections: [
      {
        heading: { km: 'និយមន័យ', en: 'Definition' },
        body: {
          km: 'វ៉ិចទ័រឯកតាមានប្រវែងស្មើ 1 និងរក្សាទិសដូចវ៉ិចទ័រដើម។ វាត្រូវបានគណនាដោយចែកវ៉ិចទ័រដើមដោយប្រវែងរបស់វា។',
          en: 'A unit vector has length 1 and keeps the direction of the original vector. Divide the vector by its magnitude.',
        },
        formulas: ['\\hat{a} = \\dfrac{\\vec{a}}{|\\vec{a}|}'],
      },
      {
        heading: { km: 'កំណត់សម្គាល់', en: 'Edge case' },
        body: {
          km: 'វ៉ិចទ័រសូន្យ (0, 0, 0) គ្មានទិស ដូច្នេះវ៉ិចទ័រឯកតារបស់វាមិនមាននិយមន័យទេ។',
          en: 'The zero vector (0, 0, 0) has no direction, so its unit vector is undefined.',
        },
      },
    ],
    keyFormulas: ['\\hat{a} = \\dfrac{\\vec{a}}{|\\vec{a}|}'],
    worked: {
      problem: { km: 'រកវ៉ិចទ័រឯកតារបស់ a = (3, 4, 0)។', en: 'Find the unit vector of a = (3, 4, 0).' },
      steps: [
        { latex: '|\\vec{a}| = 5' },
        { latex: '\\hat{a} = \\left(\\dfrac{3}{5},\\ \\dfrac{4}{5},\\ 0\\right)' },
      ],
      answerLatex: '\\hat{a} = (0.6,\\ 0.8,\\ 0)',
    },
    quiz: [
      {
        prompt: { km: 'វ៉ិចទ័រឯកតាមានប្រវែងប៉ុន្មាន?', en: 'The length of a unit vector is…' },
        choices: [{ text: '0' }, { text: '1' }, { text: '|a|' }],
        answer: 1,
      },
      {
        prompt: { km: 'តើអ្វីទៅជាវ៉ិចទ័រឯកតារបស់ (0, 0, 0)?', en: 'What is the unit vector of (0, 0, 0)?' },
        choices: [{ text: { km: '(0, 0, 0)', en: '(0, 0, 0)' } }, { text: { km: 'គ្មាននិយមន័យ', en: 'Undefined' } }],
        answer: 1,
      },
    ],
    summary: [{ km: 'â = a / |a| រក្សាទិស ប្រវែង 1', en: 'â = a / |a| keeps direction, length 1' }],
  },
]
