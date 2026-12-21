import { meta } from "@/lib/seo";
export const metadata = meta("jadwal");
import ProgrammeGuide from "@/components/ProgrammeGuide";
import { getRadioConfig } from "@/lib/radioConfig";
import { jakartaDay } from "@/lib/schedule";

export const dynamic = "force-dynamic";

export default async function JadwalPage() {
  const config = await getRadioConfig();
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#082b34] to-slate-950 px-4 py-12">
      <ProgrammeGuide
        initialDay={jakartaDay(new Date())}
        initial={config?.schedules}
      />
    </div>
  );
}
