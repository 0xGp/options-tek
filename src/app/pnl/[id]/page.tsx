import { PnlDetail } from "@/components/positions/PnlDetail";

export default async function PnlPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PnlDetail id={id} />;
}
