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
      <p className="mt-6 text-center text-sm text-slate-200">Semua jam mengikuti Waktu Indonesia Barat (WIB). Pilih hari untuk melihat acara rutin dan kajian khusus. <a className="underline" href="/">Dengarkan siaran langsung</a> atau <a className="underline" href="/request">kirim permintaan siaran</a>.</p>
    </div>
  );
}
