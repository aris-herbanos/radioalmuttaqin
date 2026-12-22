import { meta } from "@/lib/seo";
export const metadata = meta("jadwal");
import ProgrammeGuide from "@/components/ProgrammeGuide";
import { getRadioConfig } from "@/lib/radioConfig";
import { jakartaDay } from "@/lib/schedule";

export const dynamic = "force-dynamic";

export default async function JadwalPage() {
  const config = await getRadioConfig();
  return (
    <div className="min-h-screen station-sky px-4 py-8 sm:py-14">
      <ProgrammeGuide
        initialDay={jakartaDay(new Date())}
        initial={config?.schedules}
      />
      <p className="mx-auto max-w-2xl leading-6 mt-6 text-center text-sm text-slate-200">Semua jam mengikuti Waktu Indonesia Barat (WIB). Pilih hari untuk melihat acara rutin dan kajian khusus. <a className="underline" href="/">Dengarkan siaran langsung</a> atau <a className="underline" href="/request">kirim permintaan siaran</a>.</p>
    </div>
  );
}
