import "./globals.css";

const description = "A monthly Filipino lunch and dinner planner with pre-diabetes friendly recipes.";

export const metadata = {
  title: "KainWell | Filipino Lunch & Dinner Meal Planner",
  description,
  openGraph: { title: "KainWell | Filipino Lunch & Dinner Meal Planner", description, siteName: "KainWell", type: "website" },
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
