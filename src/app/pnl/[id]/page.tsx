import { Suspense } from "react";
import { PnlDetail } from "@/components/positions/PnlDetail";

export default function PnlPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center text-[14px] text-white/45">
          Loading P&amp;L…
        </div>
      }
    >
      <PnlPageBody params={params} />
    </Suspense>
  );
}

async function PnlPageBody({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PnlDetail id={id} />;
}
