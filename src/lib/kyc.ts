import { Kyc } from "@/models/Kyc";

export type KycCheckResult =
  | { approved: true }
  | { approved: false; status: "not_submitted" | "pending" | "rejected"; error: string };

/**
 * Checks whether a KYC document has complete NID details and admin approval.
 */
export function isKycApproved(
  kyc: {
    nidNumber?: string;
    frontPictureUrl?: string;
    backPictureUrl?: string;
    status?: string;
  } | null | undefined
): boolean {
  return Boolean(
    kyc &&
      kyc.nidNumber &&
      kyc.frontPictureUrl &&
      kyc.backPictureUrl &&
      kyc.status === "approved"
  );
}

/**
 * Validates that the user has an admin-approved KYC submission before financial actions.
 */
export async function verifyUserKycApproved(
  userId: string,
  actionLabel: "deposit" | "withdraw"
): Promise<KycCheckResult> {
  const kyc = await Kyc.findOne({ userId }).lean();

  if (!kyc || !kyc.nidNumber || !kyc.frontPictureUrl || !kyc.backPictureUrl) {
    return {
      approved: false,
      status: "not_submitted",
      error: `Please complete your profile and submit your National ID (NID) photos before making a ${actionLabel}.`,
    };
  }

  if (kyc.status === "rejected") {
    return {
      approved: false,
      status: "rejected",
      error: `Your NID verification was rejected. Please re-submit your NID photos in Profile before attempting to ${actionLabel}.`,
    };
  }

  if (kyc.status !== "approved") {
    return {
      approved: false,
      status: "pending",
      error: `Your KYC verification is currently pending admin approval. You cannot ${actionLabel} until an admin approves your NID.`,
    };
  }

  return { approved: true };
}
