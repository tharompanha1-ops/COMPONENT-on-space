// One-off: shorten long Khmer UI strings in km.ts (key-based, exact line replacement)
const fs = require('fs')

const repl = {
  // >300 chars — hero / about / webgl
  'err.webgl': 'ឧបករណ៍រុករករបស់អ្នកមិនរាយការណ៍ WebGL សម្រាប់លំហ 3D បានទេ។ សូមសាកល្បង Chrome ឬ Safari ទំនើប។',
  'about.mission': 'ធ្វើឲ្យគណិតវិទ្យាលំហ 3D ឃើញច្បាស់ និងយល់បាន — វេទិកាសិក្សា ការគូរ និងការគណនា ក្នុងមួយ។',
  'about.storage': 'ស៊ីន និងវឌ្ឍនភាពរក្សាទុកក្នុងកម្មវិធីរុករក — គ្មានការ upload ទេ។ នាំចេញជា JSON បាន។',
  'home.heroSub': 'គូរវ៉ិចទ័រ គណនា ហើយមើលប្រតិបត្តិការជាក់ស្តែង — លើទូរស័ព្ទ ឬ tablet របស់អ្នក។',
  // 200–299
  'phys.vectorUnits': 'វ៉ិចទ័រមានទិស ឯកតាមានទំហំ — កម្លាំងជាន្យូតុន (N) វាលអគ្គិសនីជា N/C។',
  'viz.sub': 'ម៉ូដអន្តរកម្ម ១០ មុខ — អូសបង្វិល ច្របាច់ពង្រីក។',
  'home.footerNote': 'បង្កើតសម្រាប់សិស្សគណិត និងរូបវិទ្យា — ទិន្នន័យស្ថិតក្នុងឧបករណ៍អ្នក។',
  'calc.sub': 'របម្រឹង ការជំនួស និងដំណោះស្រាយជាដំណាក់កាល។',
  'about.credits': 'Noto Sans Khmer + Battambang (ខ្មែរ) · Inter (អង់គ្លេស) · KaTeX (គណិត)',
  // 150–199
  'about.qs4': 'គណនាក្នុងម៉ាស៊ីនគិតលេខ រួចមើលក្នុងការមើលឃើញ។',
  'err.collinear': 'ចំណុចទាំងបីស្ថិតលើបន្ទាត់តែមួយ — សូមជ្រើសចំណុចដាច់ពីគ្នា។',
  'prac.sub': 'សំណួរបង្កើតស្វ័យប្រវត្តិ មានមតិយោបល់រហ័ស និងដំណោះស្រាយ។',
  'obj.empty': 'ស៊ីនទំនេរ — ជ្រើសឧបករណ៍ចំណុច រួចប៉ះលើក្រឡា។',
  'about.qs3': 'បញ្ចូលកូអរដោណេក្នុងផ្ទាំងពិនិត្យ ឬអូសចំណុចដោយម្រាមដៃ។',
  'home.progressEmpty': 'មិនទាន់មានវឌ្ឍនភាព — ចាប់ផ្តើមមេរៀនដំបូង!',
  'about.qs2': 'ប្តូរទៅឧបករណ៍វ៉ិចទ័រ រួចប៉ះចំណុចពីរ។',
  'phys.sub': 'វ៉ិចទ័រក្នុងពិភពពិត — មេកានិច អគ្គិសនី ម៉ាញេទិក។',
  'learn.sub': 'ផ្លូវសិក្សាពីមូលដ្ឋាន ដល់រូបវិទ្យា 3D។',
  'tools.hintDrag': 'អូសបង្វិល · ច្របាច់ពង្រីក · ម្រាមពីររំកិល',
  'phys.demoSub1': 'រំកិលស្លាយរ៍ ដើម្បីមើល F កែងទាំង v និង B។',
  'home.modulesSub': 'ពីមូលដ្ឋាន ដល់ធរណីមាត្រ 3D និងរូបវិទ្យា។',
  'home.toolVizD': 'ម៉ូដអន្តរកម្ម ១០ សម្រាប់ប្រតិបត្តិការវ៉ិចទ័រ។',
  'home.toolLabD': 'គូរចំណុច វ៉ិចទ័រ បន្ទាត់ ប្លង់ — ក្នុង 3D ពិត។',
  'home.featuredSub': 'ដំណើរការដោយប៉ះទាំងអស់ — មិនត្រូវការកុំព្យូទ័រ។',
  'viz.mode.cross.d': 'វ៉ិចទ័រកែង ប្រវែងស្មើក្រឡាផ្ទៃប្រជ្រុង។',
  'about.qs1': 'បើកឡាបូ ជ្រើសឧបករណ៍ចំណុច រួចប៉ះលើក្រឡា។',
  'phys.demoSub2': 'វ៉េឡូស៊ីតេ និងអាសេលេរ៉ាស៊ីយ៉ុងតាមផ្លូវពិត។',
  'home.roadStep3': 'ធរណីមាត្រ — ផលគុណ · បន្ទាត់ · ប្លង់ · មុំ',
  // 110–149
  'learn.finishFirst': 'ឆ្លើយសំណួរសិន ដើម្បីសម្គាល់ថាបានសម្រេច។',
  'ins.noSelectionHint': 'ប៉ះវត្ថុក្នុង 3D ឬបង្កើតដោយឧបករណ៍។',
  'home.roadStep2': 'ប្រតិបត្តិការ — ប្រវែង · ឯកតា · ផលបូក · ស្កាឡា',
  'home.featuredVizSub': 'ការមើលឃើញ 3D អន្តរកម្ម ដែលគ្រប់គ្រងបាន។',
  'prog.empty': 'សម្រេចមេរៀន និងលំហាត់ ដើម្បីបំពេញទំព័រនេះ។',
  'calc.errorZeroB': 'វ៉ិចទ័រ B មិនអាចជាសូន្យក្នុងករណីនេះទេ។',
  'sc.invalid': 'ឯកសារស៊ីនមិនត្រឹមត្រូវ — បោះបង់ការនាំចូល។',
  'prog.sub': 'វឌ្ឍនភាពរបស់អ្នក រក្សាទុកក្នុងឧបករណ៍នេះ។',
  'home.roadmapSub': 'ផ្លូវសិក្សាពីមូលដ្ឋាន ដល់ការអនុវត្តពិត។',
  'prac.incorrect': 'មិនត្រូវទេ — ចម្លើយត្រូវបង្ហាញខាងក្រោម។',
  'home.unit3desc': 'ផលគុណស្កាឡា វ៉ិចទ័រ មុំ បន្ទាត់ និងប្លង់។',
  'viz.mode.single.d': 'សមាសភាគ ប្រវែង ឯកតា និងមុំជាមួយអក្ស។',
  'home.toolCalcD': 'ដំណោះស្រាយជាដំណាក់កាល ពីរបម្រឹងដល់លទ្ធផល។',
  'about.k2': 'Escape — បោះបង់ការគូរបច្ចុប្បន្ន',
  'viz.mode.line3d.d': 'បន្ទាត់ r = r₀ + t·d ជាមួយចំណុចចល័ត។',
  'viz.mode.addition.d': 'សាងសង់ត្រីកោណ និងប្រជ្រុង A + B។',
  'common.tagline': 'រៀនវ៉ិចទ័រ 3D — ដោយការមើលឃើញផ្ទាល់',
  'home.roadStep4': 'ការអនុវត្ត — មេកានិច · អគ្គិសនី · ម៉ាញេទិក',
  'about.g4': 'ប៉ះ — ប្រើឧបករណ៍ដែលបានជ្រើស',
  'home.unit1desc': 'មូលដ្ឋានវ៉ិចទ័រ និងលំហ 3D។',
  'home.roadStep1': 'មូលដ្ឋាន — ស្កាឡា · វ៉ិចទ័រ · កូអរដោណេ',
  'viz.mode.dot.d': 'អត្ថន័យប្រូជេកស្យុង និងកូស៊ីនុសមុំ។',
  'viz.mode.angle.d': 'ធ្នូមុំ និងទំនាក់ទំនងកូស៊ីនុស។',
  'home.heroBadge': 'អន្តរកម្ម · ទូរស័ព្ទ · ខ្មែរ + English',
  'phys.parallelZero': 'v និង B ស្របគ្នា — កម្លាំងសូន្យ!',
  // floating HUD hints
  'pending.pickPlane1': 'ប៉ះចំណុចទី ១ នៃប្លង់',
  'pending.pickPlane2': 'ប៉ះចំណុចទី ២ នៃប្លង់',
  'pending.pickPlane3': 'ប៉ះចំណុចទី ៣ នៃប្លង់',
  'pending.pickStart': 'ប៉ះចំណុចចាប់ផ្តើម',
  'pending.pickEnd': 'ប៉ះចំណុចបញ្ចប់',
  'prac.numericHint': 'បញ្ចូលលេខ (បង្គ្រប់ 2 ទស្សនាគណិត)',
}

let src = fs.readFileSync('src/localization/km.ts', 'utf8')
let misses = []
for (const [k, v] of Object.entries(repl)) {
  const re = new RegExp("('" + k.replace(/\./g, '\\.') + "'\\s*:\\s*')(?:[^'\\\\]|\\\\.)*(')")
  if (!re.test(src)) { misses.push(k); continue }
  src = src.replace(re, (_, a, b) => a + v + b)
}
if (misses.length) { console.error('MISSING KEYS:', misses.join(', ')); process.exit(1) }
fs.writeFileSync('src/localization/km.ts', src)
console.log('OK —', Object.keys(repl).length, 'keys shortened')
