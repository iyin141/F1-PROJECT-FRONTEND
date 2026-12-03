"use client";

import { LoadError } from "@/components/LoadError";

export default function Error({ error }: { error: Error }) {
  return <LoadError error={error} />;
}
