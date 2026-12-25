import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { hasLocale } from "@/i18n/config";

export default async function AdminPage({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <div className="page-shell">
      <div className="page-inner">
        <AdminDashboard lang={lang} />
      </div>
    </div>
  );
}
