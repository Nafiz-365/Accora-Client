import { redirect } from "next/navigation";
import { TAB_HREFS } from "@/lib/routes";

/** Section index: /reports lands on the first statement (General Ledger). */
export default function ReportsIndexPage() {
    redirect(TAB_HREFS.ledger);
}
