const aliases: Record<string, string> = {
  lauki_raw: 'doodhi dudhi ghia ghiya sorakaya',
  spinach_raw: 'spinach palak saag',
  potato_raw: 'aloo alu potato',
  cauliflower_raw: 'gobi gobhi cauliflower',
  peas_raw: 'matar mutter peas',
  masoor_dal_red: 'masoor dal daal dhal lentil lentils lal',
  moong_dal_yellow: 'moong mung dal daal dhal lentil lentils',
  curd_toned: 'curd dahi yogurt yoghurt',
  rice_raw: 'rice chawal chaawal chaval',
  chickpeas_cooked: 'chickpeas chole kabuli chana boiled cooked',
  okra_raw: 'okra bhindi bhendi ladyfinger',
  besan: 'besan gram flour chickpea flour',
  atta_roti: 'atta aata wheat flour',
  dalia_raw: 'dalia daliya broken wheat',
  cooking_oil: 'cooking oil tel',
};
const words = (value: string) => value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function ingredientMatches(id: string, name: string, query: string) {
  const terms = words(query).split(' ').filter(Boolean);
  const haystack = words(`${name} ${id} ${aliases[id] ?? ''}`);
  return terms.every((term) => haystack.includes(term));
}
