import { getAdminOverview } from '@/lib/repository';
import { AdminOverviewClient } from '@/components/admin/AdminOverviewClient';

export const dynamic = 'force-dynamic';

export default async function AdminHomePage() {
  const overview = await getAdminOverview();

  return (
    <AdminOverviewClient
      domains={overview.domains}
      courses={overview.courses}
      stats={overview.stats}
    />
  );
}
