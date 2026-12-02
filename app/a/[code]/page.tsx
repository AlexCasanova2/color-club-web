import { notFound } from "next/navigation";
import { InviteLanding } from "@/components/InviteLanding";
import { inviteMetadata, normalizeInviteCode } from "@/lib/invites";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props) {
  const code = normalizeInviteCode("friend", (await params).code);
  if (!code) notFound();
  return inviteMetadata("friend", code);
}

export default async function FriendInvitePage({ params }: Props) {
  const code = normalizeInviteCode("friend", (await params).code);
  if (!code) notFound();
  return <InviteLanding kind="friend" code={code} />;
}
