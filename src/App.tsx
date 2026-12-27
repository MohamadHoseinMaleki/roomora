import EditorPage from '@/pages/EditorPage';
import LandingPage from '@/pages/LandingPage';
import { useCurrentPath } from '@/lib/router';

/**
 * App — root component. TASK038 routing: `/` shows the Roomora landing
 * page, `/design` shows the existing 3D design workspace (EditorPage,
 * unchanged). Unknown paths fall back to the landing page.
 */
export default function App() {
  const path = useCurrentPath();
  const isDesign = path === '/design' || path.startsWith('/design/');
  return isDesign ? <EditorPage /> : <LandingPage />;
}
