import { formatAddress } from "@/config/clinic";
import { PinIcon } from "../ui/Icons";

/**
 * PLACEHOLDER ONLY. Later, replace the inner <div> with a Google Maps
 * <iframe> (Share > Embed a map) for the real clinic address.
 */
export function MapPlaceholder() {
  return (
    <div
      role="img"
      aria-label={`Map placeholder for ${formatAddress()}`}
      className="flex aspect-[16/9] flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-brand-50 px-6 text-center sm:aspect-[21/9]"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-600">
        <PinIcon width={26} height={26} />
      </span>
      <p className="font-semibold">{formatAddress()}</p>
      <p className="text-sm text-muted">Map placeholder. An interactive map will appear here.</p>
    </div>
  );
}