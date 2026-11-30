import type { Types } from "mongoose";
import { ApiError } from "@/lib/api/response";
import { connectDB } from "@/lib/db/connect";
import { WaitlistUser, type IWaitlistUser } from "@/lib/models/WaitlistUser";
import { toSafeRegistration } from "@/lib/waitlist/serialize";
import type { SafeRegistration } from "@/lib/types";

export async function getWaitlistRegistration(
  userId: string,
): Promise<SafeRegistration> {
  await connectDB();

  const user = await WaitlistUser.findById(userId).lean<
    IWaitlistUser & { _id: Types.ObjectId }
  >();

  if (!user) {
    throw new ApiError(404, "NOT_FOUND", "We could not find that registration.");
  }
  if (user.isBlocked) {
    throw new ApiError(
      403,
      "REGISTRATION_BLOCKED",
      "This registration is not available. Please contact support.",
    );
  }

  return toSafeRegistration(user);
}
