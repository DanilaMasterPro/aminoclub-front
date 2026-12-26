import { notFound } from "next/navigation";

import AdminAdminsScreen from "@/screens/admin/AdminAdminsScreen";
import AdminDeliverySettingsScreen from "@/screens/admin/AdminDeliverySettingsScreen";
import AdminReferralScreen from "@/screens/admin/AdminReferralScreen";
import AdminMenuSettingsScreen from "@/screens/admin/AdminMenuSettingsScreen";
import AdminNoticeSettingsScreen from "@/screens/admin/AdminNoticeSettingsScreen";
import AdminOrderScreen from "@/screens/admin/AdminOrderScreen";
import AdminResourceFormScreen from "@/screens/admin/AdminResourceFormScreen";
import AdminResourceListScreen from "@/screens/admin/AdminResourceListScreen";
import AdminSettingsScreen from "@/screens/admin/AdminSettingsScreen";
import AdminSeoSettingsScreen from "@/screens/admin/AdminSeoSettingsScreen";
import AdminTrainerApplicationScreen from "@/screens/admin/AdminTrainerApplicationScreen";
import AdminTrainerScreen from "@/screens/admin/AdminTrainerScreen";

export default async function AdminResourcePage({ params }: PageProps<"/admin/[...segments]">) {
  const { segments } = await params;

  if (segments.length > 2) notFound();

  const [resource, id] = segments;

  if (!id) {
    if (resource === "referral") return <AdminReferralScreen />;
    if (resource === "settings") return <AdminSettingsScreen />;
    return <AdminResourceListScreen key={resource} resource={resource} />;
  }

  if (resource === "settings") {
    if (id === "seo") return <AdminSeoSettingsScreen />;
    if (id === "menu") return <AdminMenuSettingsScreen />;
    if (id === "notice") return <AdminNoticeSettingsScreen />;
    if (id === "delivery") return <AdminDeliverySettingsScreen />;
    if (id === "admins") return <AdminAdminsScreen />;
    notFound();
  }

  if (id === "new") return <AdminResourceFormScreen resource={resource} />;
  if (resource === "trainer-applications") return <AdminTrainerApplicationScreen id={id} />;
  if (resource === "trainers") return <AdminTrainerScreen id={id} />;
  if (resource === "orders") return <AdminOrderScreen id={id} />;
  return <AdminResourceFormScreen resource={resource} id={id} />;
}
