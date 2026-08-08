import { clearSessionCookie } from "@/lib/auth/session";
import { apiSuccess, withErrorHandling } from "@/lib/utils/apiResponse";

export const POST = withErrorHandling(async () => {
  await clearSessionCookie();
  return apiSuccess({ loggedOut: true });
});
