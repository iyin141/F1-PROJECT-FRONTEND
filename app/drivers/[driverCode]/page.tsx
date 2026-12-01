import { Suspense } from "react";
import { Skeleton } from "@/components/Skeleton";
import { DriverRecordShell } from "@/features/driver-record/components/DriverRecordShell";

type Props = {
  params: Promise<{ driverCode: string }>;
  searchParams?: Promise<{ year?: string }>;
};

export default async function DriverRecordLegacyPage({ params, searchParams }: Props) {
  const { driverCode } = await params;
  const sp = (await searchParams) ?? {};
  const code = driverCode.toUpperCase();
  const year = sp.year ? Number(sp.year) : new Date().getFullYear();

  return (
    <Suspense fallback={<Skeleton />}>
      <DriverRecordShell driverCode={code} year={year} />
    </Suspense>
  );
}
