import LiveSection from "@/components/LiveSection";
import { Suspense } from "react";
import { articles } from "@/lib/articles";
import InfoSection from "@/components/InfoSection";

import RadioInteractionHub from "@/components/RadioInteractionHub";
import { DonasiSection } from "@/components/ClientSections";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

async function Latest() {
  return <InfoSection local={(await articles()).slice(0, 4)} />;
}

export default function Home() {
  return (
    <div className="relative min-h-screen bg-slate-950">
      <LiveSection />

      <RadioInteractionHub />

      <Suspense fallback={null}>
        <Latest />
      </Suspense>

      <DonasiSection
        bsi="7120202043"
        bri="0022 01 028443 53 3"
        an="Baitul Maal Al Muttaqin"
      />
    </div>
  );
}
