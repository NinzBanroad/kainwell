import MealPlanner from "../components/MealPlanner";
import { monthOne, monthTwo, lunches } from "../data/meals";
import { getRecipe } from "../data/recipes";

const DISHES = new Set([...monthOne, ...monthTwo, ...lunches]);

// A shared recipe link (?date=…&meal=…&dish=…) gets its own preview title and description,
// so it shows the dish when pasted into Messenger or another chat app.
export async function generateMetadata({ searchParams }) {
  const { dish, meal, date } = await searchParams;
  if (typeof dish !== "string" || !DISHES.has(dish)) return {};
  const recipe = getRecipe(dish);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof date === "string" ? date : "");
  const when = match
    ? ` on ${new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}`
    : "";
  const title = `${dish} · KainWell`;
  const description = `${meal === "lunch" ? "Lunch" : "Dinner"}${when}: ${dish}. ${recipe.time}, about ${recipe.cost}, pre-diabetes friendly. Tap for the ingredients and steps.`;
  return { title, description, openGraph: { title, description, siteName: "KainWell", type: "article" } };
}

export default function Home() {
  return <MealPlanner />;
}
