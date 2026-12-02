import { notFound } from "next/navigation";
import { InviteLanding } from "@/components/InviteLanding";
import { inviteMetadata, normalizeInviteCode } from "@/lib/invites";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props) {
  const code = normalizeInviteCode("club", (await params).code);
  if (!code) notFound();
  return inviteMetadata("club", code);
}

export default async function ClubInvitePage({ params }: Props) {
  const code = normalizeInviteCode("club", (await params).code);
  if (!code) notFound();
  return <InviteLanding kind="club" code={code} />;
}
