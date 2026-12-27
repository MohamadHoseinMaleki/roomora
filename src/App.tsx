import EditorPage from '@/pages/EditorPage';
import LandingPage from '@/pages/LandingPage';
import FeatureDetailPage from '@/pages/FeatureDetailPage';
import { featureSlugFromPath, useCurrentPath } from '@/lib/router';
import { featureBySlug } from '@/data/features';

/**
 * App — root component (TASK038 routing, extended in TASK039).
 *   `/`              → LandingPage (immersive marketing home)
 *   `/features/:slug`→ FeatureDetailPage (capability detail + demo)
 *   `/design`        → EditorPage (the existing 3D workspace, unchanged)
 * Unknown paths/slugs fall back to the landing page.
 */
export default function App() {
  const path = useCurrentPath();
  const isDesign = path === '/design' || path.startsWith('/design/');
  if (isDesign) return <EditorPage />;
  const slug = featureSlugFromPath(path);
  if (slug && featureBySlug(slug)) return <FeatureDetailPage slug={slug} />;
  return <LandingPage />;
}
