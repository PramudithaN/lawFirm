import { notFound } from "next/navigation";
import { AdminDashboard } from "@/features/admin/components/admin-dashboard";
import { hasLocale } from "@/i18n/config";

export default async function AdminPage({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0B1220]">
      <AdminDashboard lang={lang} />
    </div>
  );
}
