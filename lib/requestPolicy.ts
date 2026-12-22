export function isStudioAdmin(user: {id?: string; roles?: {name: string}[]; isRobot?: boolean} | null) {
  return !!user?.id && !user.isRobot && Array.isArray(user.roles) &&
    user.roles.some(role => role.name === "administrator");
}

export function validRequestAction(action: unknown, id: unknown) {
  return (action === "played" || action === "pending" || action === "delete") &&
    typeof id === "string" && /^(?:[0-9]{1,20}|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/i.test(id);
}

export function missingCategory(error: {code: string; message: string} | null) {
  return error?.code === "PGRST204" && /'category'/.test(error.message);
}

export function unpackRequest<T extends {category?: string; message?: string | null}>(row: T) {
  const match = !row.category && row.message?.match(/^\[(Nasyid|Murottal|Ceramah)\](?:\n|$)/);
  return match ? {...row, category: match[1], message: row.message?.slice(match[0].length)} : row;
}
