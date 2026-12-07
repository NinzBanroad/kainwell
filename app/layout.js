import "./globals.css";

export const metadata = {
  title: "KainWell | Filipino Lunch & Dinner Meal Planner",
  description: "A monthly Filipino lunch and dinner planner with pre-diabetes friendly recipes."
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
