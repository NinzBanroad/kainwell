export const monthOne = [
"Chicken Tinola with Sayote", "Grilled Tilapia with Ensaladang Talong", "Ginisang Monggo with Tofu",
"Chicken Adobo with Pechay", "Tortang Talong with Salad", "Fish Sinigang with Vegetables",
"Ginisang Ampalaya with Egg", "Chicken Afritada", "Paksiw na Isda", "Tofu Stir-Fry with Vegetables",
"Pork Sinigang with Lean Pork", "Chicken Soup with Cabbage", "Grilled Bangus with Ensalada",
"Monggo with Egg", "Ginisang Repolyo with Chicken", "Fish Paksiw with Vegetables",
"Tortang Talong with Tomato", "Chicken Tinola with Malunggay", "Ginisang Sayote with Egg and Tofu",
"Grilled Tilapia with Pechay", "Monggo with Fish", "Chicken Adobo with Cabbage",
"Fish Sinigang with Kangkong", "Tofu with Vegetables and Egg", "Chicken Afritada",
"Ginisang Ampalaya with Egg and Fish", "Paksiw na Isda with Pechay", "Chicken Vegetable Soup",
"Grilled Bangus with Vegetables", "Monggo with Tofu and Malunggay"
];

export const monthTwo = [
"Fish Sinigang with Vegetables", "Chicken Adobo with Pechay", "Tortang Talong with Tofu",
"Grilled Tilapia with Talong", "Monggo with Malunggay", "Chicken Tinola",
"Ginisang Repolyo with Tofu", "Paksiw na Isda", "Chicken Afritada", "Ginisang Ampalaya with Egg",
"Tofu Stir-Fry with Vegetables", "Pork Sinigang with Lean Pork", "Grilled Bangus with Pechay",
"Monggo with Fish", "Chicken Soup with Cabbage", "Tortang Talong with Cucumber",
"Fish Paksiw with Kangkong", "Chicken Adobo with Sayote", "Ginisang Monggo with Tofu",
"Grilled Tilapia with Vegetables", "Chicken Tinola", "Ginisang Sayote with Egg",
"Fish Sinigang", "Tofu and Vegetable Soup with Egg", "Chicken Afritada",
"Grilled Bangus with Ensalada", "Ginisang Pechay with Tofu", "Paksiw na Isda with Vegetables",
"Chicken Stir-Fry with Vegetables", "Monggo with Malunggay and Egg"
];

export const lunches = [
"Chicken Inasal with Ensalada", "Pinakbet with Grilled Fish", "Chopsuey with Chicken",
"Bistek Tagalog with Steamed Okra", "Kinilaw na Isda with Cucumber", "Pesang Isda with Pechay",
"Ginisang Upo with Egg", "Ginisang Togue with Tofu", "Scrambled Egg with Tomato and Pechay",
"Tuna and Cucumber Salad", "Laswa with Grilled Fish", "Adobong Kangkong with Tofu",
"Adobong Sitaw with Chicken", "Inihaw na Pusit with Ensalada", "Ginisang Sardinas with Pechay",
"Chicken Inasal with Steamed Vegetables", "Pinakbet with Tofu", "Chopsuey with Quail Eggs",
"Chicken Bistek with Sayote", "Pesang Isda with Cabbage", "Ginisang Upo with Chicken",
"Ginisang Togue with Egg", "Tuna Salad with Lettuce", "Laswa with Tofu",
"Adobong Kangkong with Egg", "Adobong Sitaw with Tofu", "Inihaw na Pusit with Kangkong",
"Ginisang Sardinas with Sayote", "Kinilaw na Isda with Ensalada", "Chicken Inasal with Ensaladang Talong"
];

const visuals = [
  ["🍲","soup"],["🐟","fish"],["🥣","monggo"],["🍗","chicken"],["🍆","vegetable"],["🍲","soup"],
  ["🥚","egg"],["🍛","chicken"],["🐟","fish"],["🥦","vegetable"],["🍲","soup"],["🥬","soup"],
  ["🐟","fish"],["🥣","monggo"],["🥬","vegetable"],["🐟","fish"],["🍳","egg"],["🍲","soup"],
  ["🥬","vegetable"],["🐟","fish"],["🥣","monggo"],["🍗","chicken"],["🍲","soup"],["🥦","vegetable"],
  ["🍛","chicken"],["🥚","egg"],["🐟","fish"],["🍲","soup"],["🐟","fish"],["🥣","monggo"]
];

export function toMeals(names) {
  return names.map((name, i) => ({ id: `${i + 1}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, day: i + 1, name, emoji: visuals[i % visuals.length][0], kind: visuals[i % visuals.length][1] }));
}
