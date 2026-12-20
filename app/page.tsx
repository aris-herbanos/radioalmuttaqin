import LiveSection from "@/components/LiveSection";
import InfoSection from "@/components/InfoSection";

import RadioInteractionHub from "@/components/RadioInteractionHub";
import { DonasiSection } from "@/components/ClientSections";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-slate-950">
      <LiveSection />

      <RadioInteractionHub />

      <InfoSection />

      <DonasiSection
        bsi="7120202043"
        bri="0022 01 028443 53 3"
        an="Baitul Maal Al Muttaqin"
      />
    </div>
  );
}
