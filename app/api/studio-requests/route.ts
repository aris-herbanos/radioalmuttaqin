import { authorized, requestStore } from "@/app/admin/request/actions";
import { unpackRequest, validRequestAction } from "@/lib/requestPolicy";

const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

export async function POST(request: Request) {
  try {
    if (!(await authorized(request)))
      return reply(
        { error: "Masuk dengan akun administrator proyek Sanity." },
        403,
      );
    const body = await request.json().catch(() => null);
    const { action, id, offset = 0 } = body ?? {};
    if (action === "list") {
      if (!Number.isSafeInteger(offset) || offset < 0) return reply({}, 400);
      const filter = body.filter ?? "all";
      if (!["pending", "played", "all"].includes(filter)) return reply({}, 400);
      const query = requestStore().select("*", { count: "exact" });
      if (filter !== "all") query.eq("status", filter);
      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset, offset + 49);
      if (error) throw Error();
      const rows = data.map(
        ({ id, category, name, song_title, message, created_at, status }) =>
          unpackRequest({
            id,
            category,
            name,
            song_title,
            message,
            created_at,
            status,
          }),
      );
      return reply({ rows, count });
    }
    if (!validRequestAction(action, id))
      return reply({ error: "Permintaan tidak valid." }, 400);
    const query =
      action === "delete"
        ? requestStore().delete()
        : requestStore().update({ status: action });
    const { data, error } = await query.eq("id", id).select("id").maybeSingle();
    if (error) throw Error();
    return data
      ? reply({ ok: true })
      : reply({ error: "Data sudah berubah. Muat ulang antrean." }, 404);
  } catch {
    return reply({ error: "Gagal mengakses antrean. Coba lagi." }, 503);
  }
}
