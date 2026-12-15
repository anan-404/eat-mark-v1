// Indian reference-adult figures; dietary guidance is not a prescription.
export const sources = {
  nin: 'https://nin.res.in/rdabook/brief_note.pdf',
  fssai: 'https://fssai.gov.in/upload/advisories/2022/03/62414c50d2342Direction_RDA_03_02_2022.pdf#page=3',
  dietary: 'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf',
  who: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
  energy: 'https://www.nationalacademies.org/read/26818/chapter/7',
} as const;

export const profiles = {
  men: { label: 'Men', weight: 65, kcal: [2110, 2710, 3470], protein: 54, fibre: 30 },
  women: { label: 'Women', weight: 55, kcal: [1660, 2130, 2720], protein: 45.7, fibre: 25 },
} as const;

export type Profile = keyof typeof profiles;
export type ReferenceRow = readonly [name: string, men: string, women: string, basis: string];

// FSSAI Annexure IA reproduces the ICMR-NIN adult rows; sedentary work
// values are shown where the reference changes with workload.
export const vitamins: readonly ReferenceRow[] = [
  ['Vitamin A', '1,000 µg', '840 µg', 'RDA'],
  ['Vitamin B1 (thiamine)', '1.4 mg', '1.4 mg', 'RDA'],
  ['Vitamin B2 (riboflavin)', '2 mg', '1.9 mg', 'RDA'],
  ['Vitamin B3 (niacin)', '14 mg', '11 mg', 'RDA'],
  ['Vitamin B5 (pantothenic acid)', '5 mg', '5 mg', 'AI · Annex IB'],
  ['Vitamin B6', '1.9 mg', '1.9 mg', 'RDA'],
  ['Vitamin B7 (biotin)', '40 µg', '40 µg', 'AI · Annex IB'],
  ['Vitamin B9 (folate)', '300 µg', '220 µg', 'RDA'],
  ['Vitamin B12', '2.2 µg', '2.2 µg', 'RDA'],
  ['Vitamin C', '80 mg', '65 mg', 'RDA'],
  ['Vitamin D', '600 IU (15 µg)', '600 IU (15 µg)', 'RDA'],
  ['Vitamin E', '7.5–10 mg tocopherol', '7.5–10 mg tocopherol', 'Range · Annex IB'],
  ['Vitamin K', '55 µg', '55 µg', 'Reference · Annex IB'],
];

export const minerals: readonly ReferenceRow[] = [
  ['Calcium', '1,000 mg', '1,000 mg', 'RDA'],
  ['Magnesium', '440 mg', '370 mg', 'RDA'],
  ['Iron', '19 mg', '29 mg', 'RDA'],
  ['Zinc', '17 mg', '13.2 mg', 'RDA'],
  ['Iodine', '140 µg', '140 µg', 'RDA'],
  ['Phosphorus', '1,000 mg', '1,000 mg', 'Reference · Annex IB'],
  ['Potassium', '3,500 mg', '3,500 mg', 'Reference · Annex IB'],
  ['Copper', '1.7 mg', '1.7 mg', 'Reference · Annex IB'],
  ['Manganese', '4 mg', '4 mg', 'Reference · Annex IB'],
  ['Chromium', '50 µg', '50 µg', 'Reference · Annex IB'],
  ['Selenium', '40 µg', '40 µg', 'Reference · Annex IB'],
  ['Chloride', '1,800–2,300 mg', '1,800–2,300 mg', 'AI range · Annex IB'],
  ['Molybdenum', '45 µg', '45 µg', 'Labelling reference · Annex IB'],
  ['Sodium', '<2,000 mg', '<2,000 mg', 'WHO limit, not a target'],
];
