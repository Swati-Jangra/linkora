import { getSession } from "./session";
import { apiError } from "@/lib/utils/apiResponse";
import type { SessionTokenPayload } from "./jwt";

export async function requireSession(): Promise<
  { session: SessionTokenPayload; error: null } | { session: null; error: Response }
> {
  const session = await getSession();
  if (!session) {
    return { session: null, error: apiError("Not authenticated.", "UNAUTHENTICATED", 401) };
  }
  return { session, error: null };
}
