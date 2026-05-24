/**
 * Root route — immediately redirects to /dashboard.
 * @author Yassim BEN HADDOU
 */

import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/dashboard");
}
