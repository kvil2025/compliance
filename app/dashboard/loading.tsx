import { SkeletonPage } from '@/components/SkeletonLoaders';

/**
 * ME-05: Route-level loading state for /dashboard
 * Next.js renders this automatically while the page is loading.
 */
export default function DashboardLoading() {
    return <SkeletonPage />;
}
