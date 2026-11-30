import type { NextRequest } from "next/server";
import { apiRoute, ok } from "@/lib/api/response";
import {
  assertTrustedOrigin,
  getClientIp,
  readJsonBody,
} from "@/lib/api/request";
import { enforceRateLimit } from "@/lib/api/rate-limit";
import { requireAdmin, writeAuditLog } from "@/lib/auth/guard";
import {
  applyWaitlistAction,
  deleteWaitlistUser,
  getWaitlistUser,
} from "@/lib/admin/waitlist";
import {
  waitlistActionSchema,
  waitlistDeleteSchema,
} from "@/lib/validation/admin";

type Context = { params: Promise<{ id: string }> };

export const GET = apiRoute<Context>(async (request: NextRequest, context: Context) => {
  await requireAdmin(request);
  const { id } = await context.params;
  const user = await getWaitlistUser(id);
  return ok({ user });
});

export const PATCH = apiRoute<Context>(
  async (request: NextRequest, context: Context) => {
    assertTrustedOrigin(request);
    const admin = await requireAdmin(request);
    enforceRateLimit(`admin-waitlist:${getClientIp(request)}`, 60, 60_000);

    const { id } = await context.params;
    const input = await readJsonBody(request, waitlistActionSchema);
    const result = await applyWaitlistAction(id, input.action);

    await writeAuditLog(admin.id, `WAITLIST_${input.action.toUpperCase()}`, "WaitlistUser", id, {
      email: result.user.email,
    });

    return ok(result);
  },
);

export const DELETE = apiRoute<Context>(
  async (request: NextRequest, context: Context) => {
    assertTrustedOrigin(request);
    const admin = await requireAdmin(request);
    enforceRateLimit(`admin-waitlist-delete:${admin.id}`, 20, 60_000);

    const { id } = await context.params;
    const input = await readJsonBody(request, waitlistDeleteSchema);
    const result = await deleteWaitlistUser(id, input.confirmEmail);

    await writeAuditLog(admin.id, "WAITLIST_DELETE", "WaitlistUser", id, {
      email: input.confirmEmail,
    });

    return ok(result);
  },
);
