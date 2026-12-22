// Account recovery belongs to the identity provider, never a public GET.
export function GET() {
  return new Response(null, { status: 410 });
}
