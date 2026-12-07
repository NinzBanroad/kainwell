export const monthOne = [
"Chicken Tinola with Sayote", "Sarciadong Isda", "Ginisang Monggo with Pork",
"Chicken Adobo with Pechay", "Tortang Talong with Salad", "Fish Sinigang with Vegetables",
"Ginisang Ampalaya with Egg", "Chicken Afritada", "Paksiw na Isda", "Pork Stir-Fry with Vegetables",
"Pork Sinigang with Lean Pork", "Chicken Soup with Cabbage", "Pan-Seared Bangus with Ensalada",
"Sikwa Soup with Eggs", "Ginisang Repolyo with Chicken", "Tinuwang Isda (Tinowa)",
"Ginisang Talong with Chicken or Lean Pork", "Chicken Tinola with Malunggay", "Pork Nilaga with Vegetables",
"Pork Giniling with Vegetables", "Monggo with Fish", "Chicken Adobo with Cabbage",
"Fish Sinigang with Kangkong", "Pork and Vegetable Stir-Fry with Egg", "Linat-ang Baboy (Lean)",
"Ginisang Ampalaya with Egg and Fish", "Paksiw na Isda with Pechay", "Ginisang Alugbati with Chicken or Lean Pork",
"Pan-Seared Bangus with Vegetables", "Monggo with Chicken and Malunggay"
];

export const monthTwo = [
"Fish Sinigang with Vegetables", "Chicken Adobo with Pechay", "Tortang Talong with Ensalada",
"Sarciadong Isda with Talong", "Monggo with Malunggay", "Chicken Tinola",
"Ginisang Repolyo with Pork", "Paksiw na Isda", "Chicken Afritada", "Ginisang Ampalaya with Egg",
"Pork Giniling with Vegetables", "Pork Sinigang with Lean Pork", "Pan-Seared Bangus with Pechay",
"Sikwa Soup with Eggs", "Chicken Soup with Cabbage", "Ginisang Talong with Chicken or Lean Pork",
"Fish Paksiw with Kangkong", "Chicken Adobo with Sayote", "Ginisang Monggo with Chicken",
"Pork Nilaga with Vegetables", "Tinuwang Isda (Tinowa)", "Pork Stir-Fry with Vegetables",
"Fish Sinigang", "Chicken and Vegetable Soup with Egg", "Linat-ang Baboy (Lean)",
"Pan-Seared Bangus with Ensalada", "Ginisang Pechay with Pork", "Ginisang Alugbati with Chicken or Lean Pork",
"Chicken Stir-Fry with Vegetables", "Monggo with Malunggay and Egg"
];

export const lunches = [
"Tanglad Chicken with Ensalada", "Pinakbet with Pork", "Chopsuey with Chicken",
"Bistek Tagalog with Steamed Okra", "Chicken Sinampalukan", "Pesang Isda with Pechay",
"Ginisang Upo with Egg", "Ginisang Togue with Pork", "Scrambled Egg with Tomato and Pechay",
"Tuna and Cucumber Salad", "Laswa with Shrimp", "Adobong Kangkong with Pork",
"Adobong Sitaw with Chicken", "Adobong Pusit with Ensalada", "Ginisang Sardinas with Pechay",
"Talbos ng Kamote Salad", "Pinakbet with Chicken", "Chopsuey with Quail Eggs",
"Chicken Bistek with Sayote", "Pesang Isda with Cabbage", "Ginisang Upo with Chicken",
"Ginataang Monggo", "Boiled Okra", "Laswa with Chicken",
"Ginisang Kangkong with Chicken or Lean Pork", "Adobong Sitaw with Pork", "Adobong Pusit with Kangkong",
"Ginisang Batong with Chicken or Lean Pork", "Lumpiang Hubad with Pork", "Utan Bisaya (Law-uy)"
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
