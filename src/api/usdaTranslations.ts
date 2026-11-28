/**
 * Kleine Übersetzungstabelle DE → EN für Grundnahrungsmittel, damit die
 * (englischsprachige) USDA-Datenbank auch mit deutschen Suchbegriffen etwas findet.
 * Übergangslösung bis Feature 5 – danach übersetzt das Backend.
 * Schlüssel: Kleinbuchstaben; Werte: möglichst präziser USDA-Suchbegriff.
 */
export const DE_EN: Record<string, string> = {
  apfel: 'apple raw',
  banane: 'banana raw',
  birne: 'pear raw',
  orange: 'orange raw',
  mandarine: 'tangerine raw',
  erdbeere: 'strawberries raw',
  erdbeeren: 'strawberries raw',
  heidelbeeren: 'blueberries raw',
  blaubeeren: 'blueberries raw',
  himbeeren: 'raspberries raw',
  trauben: 'grapes raw',
  weintrauben: 'grapes raw',
  kiwi: 'kiwifruit raw',
  mango: 'mango raw',
  ananas: 'pineapple raw',
  avocado: 'avocado raw',
  zitrone: 'lemon raw',
  tomate: 'tomato raw',
  tomaten: 'tomato raw',
  gurke: 'cucumber raw',
  karotte: 'carrots raw',
  karotten: 'carrots raw',
  möhre: 'carrots raw',
  möhren: 'carrots raw',
  paprika: 'peppers sweet raw',
  brokkoli: 'broccoli raw',
  blumenkohl: 'cauliflower raw',
  spinat: 'spinach raw',
  salat: 'lettuce raw',
  kopfsalat: 'lettuce raw',
  zwiebel: 'onions raw',
  knoblauch: 'garlic raw',
  zucchini: 'zucchini raw',
  aubergine: 'eggplant raw',
  pilze: 'mushrooms white raw',
  champignons: 'mushrooms white raw',
  kartoffel: 'potatoes boiled',
  kartoffeln: 'potatoes boiled',
  süßkartoffel: 'sweet potato cooked',
  mais: 'corn sweet yellow',
  erbsen: 'peas green',
  linsen: 'lentils cooked',
  kichererbsen: 'chickpeas cooked',
  bohnen: 'beans kidney cooked',
  reis: 'rice white cooked',
  vollkornreis: 'rice brown cooked',
  nudeln: 'pasta cooked',
  spaghetti: 'spaghetti cooked',
  haferflocken: 'oats',
  quinoa: 'quinoa cooked',
  brot: 'bread whole wheat',
  vollkornbrot: 'bread whole wheat',
  weißbrot: 'bread white',
  ei: 'egg whole raw',
  eier: 'egg whole raw',
  milch: 'milk 2%',
  joghurt: 'yogurt plain whole milk',
  quark: 'cheese cottage',
  käse: 'cheese cheddar',
  butter: 'butter salted',
  hähnchen: 'chicken breast cooked',
  hähnchenbrust: 'chicken breast cooked',
  huhn: 'chicken breast cooked',
  pute: 'turkey breast cooked',
  rindfleisch: 'beef ground cooked',
  hackfleisch: 'beef ground cooked',
  schweinefleisch: 'pork loin cooked',
  lachs: 'salmon atlantic cooked',
  thunfisch: 'tuna canned water',
  tofu: 'tofu raw',
  mandeln: 'almonds',
  walnüsse: 'walnuts',
  erdnüsse: 'peanuts',
  erdnussbutter: 'peanut butter',
  olivenöl: 'olive oil',
  honig: 'honey',
  zucker: 'sugar granulated',
};

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

/** Liefert den englischen USDA-Suchbegriff oder null, wenn keiner bekannt ist. */
export function translateForUsda(query: string): string | null {
  const q = normalize(query);
  if (DE_EN[q]) return DE_EN[q];
  for (const word of q.split(/\s+/)) {
    if (DE_EN[word]) return DE_EN[word];
  }
  return null;
}
