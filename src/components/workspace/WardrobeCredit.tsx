// WardrobeCredit — in-app CC BY 4.0 attribution for the "Low Poly Wardrobe"
// GLB (vinish.dev), surfaced when the wardrobe is selectable/selected.
// Credit text is read verbatim from the canonical asset catalog via the S5
// adapter (single source: src/data/assetCatalogAdapter.ts).
import { Info } from 'lucide-react';
import type { FurnitureType } from '@/shared/contracts';
import { getLicenseAttribution } from '@/integration/mohUiAdapter';

export function WardrobeCredit({ type }: { type: FurnitureType }) {
  const credit = getLicenseAttribution(type);
  if (!credit) return null;
  return (
    <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-inkWarm-muted">
      <Info size={12} className="mt-0.5 shrink-0 text-accent" />
      <span>
        اعتبار مدل: <span className="font-medium text-inkWarm-secondary">{credit}</span>
      </span>
    </p>
  );
}
