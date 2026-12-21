import { archiveCards } from "@/lib/bloggerSeo";
import { meta, origin, station, jsonLd } from "@/lib/seo";
export const metadata = meta("home");
import LiveSection from "@/components/LiveSection";
import { Suspense } from "react";
import { articles } from "@/lib/articles";
import InfoSection from "@/components/InfoSection";

import RadioInteractionHub from "@/components/RadioInteractionHub";
import { DonasiSection } from "@/components/ClientSections";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

async function Latest() {
  const [local, initial] = await Promise.all([articles(), archiveCards()]);
  return <InfoSection local={local} initial={initial} />;
}

export default function Home() {
  return (
    <div className="relative min-h-screen bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "RadioStation",
                "@id": origin + "/#radio",
                name: station,
                url: origin + "/",
                logo: origin + "/icon-512.png",
                image: origin + "/kartu/home",
                areaServed: "Jepara",
                parentOrganization: {
                  "@type": "Organization",
                  name: "Pondok Pesantren Islam Al Muttaqin Jepara",
                },
              },
              {
                "@type": "WebSite",
                "@id": origin + "/#website",
                name: station,
                url: origin + "/",
                inLanguage: "id-ID",
                publisher: { "@id": origin + "/#radio" },
              },
            ],
          }),
        }}
      />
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
