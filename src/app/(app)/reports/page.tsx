import { redirect } from "next/navigation";

/** Section index: /reports lands on the first statement (General Ledger). */
export default function ReportsIndexPage() {
  redirect("/reports/ledger");
}
