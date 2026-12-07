# KainWell – Filipino Lunch & Dinner Meal Planner

A Next.js meal planner that gives you a Filipino lunch and dinner for every day of the month. The recipes are pre-diabetes friendly: no added sugar, controlled rice portions, plenty of vegetables and lean protein.

## Features
- **Monthly calendar.** Opens on the current month, with Previous, Next and This month buttons and a "Today" marker.
- **Lunch and dinner every day.** There are 30 lunches and two 30-day dinner menus. The dinner menus alternate month to month and the lunch order rotates, so back-to-back months look different.
- **Recipe view.** Tap any meal to see ingredients, steps, cooking time, servings, rough cost (about ₱80–₱200 per meal), the rice portion and a healthy tip.
- **Shuffle per month.** Shuffle a month's lineup and it's saved in your browser (localStorage). Other months stay unchanged, and **Reset** restores the original order.
- **Print-friendly.** The **Print planner** button prints the calendar.
- **Guides.** A balanced-plate portion guide and everyday reminders.

## Project structure
```
app/                 Next.js App Router (layout, page, global styles)
components/
  MealPlanner.js     Calendar, recipe modal, shuffle and month navigation
data/
  meals.js           Meal lineups: monthOne, monthTwo (dinners) and lunches
  recipes.js         Dinner base recipes, plate rules and getRecipe()
  lunchRecipes.js    Lunch base recipes
```
`getRecipe()` matches each meal name in `meals.js` to a base recipe by keyword. To add a meal, add its name to `meals.js` and make sure a base recipe covers it.

## Tech
Next.js 15 · React 19 · Tailwind CSS 3 · lucide-react icons. You don't need a database, an API or environment variables.

## Run locally
1. Install Node.js (18.18+ recommended).
2. Run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:3000.

## Build
Run `npm run build`, then `npm start` to serve the production build.

## Deploy to Vercel
1. Push this repository to GitHub.
2. Import it in Vercel.
3. Keep the default Next.js build settings.
4. Click Deploy.

## Notes
- Meal cards use emoji and colour styles instead of photos, so the app works without image hosting. You can add real dish photos to `public/` later.
- Meal ideas are general information, not a personalized medical diet. Follow advice from your healthcare professional or dietitian.
