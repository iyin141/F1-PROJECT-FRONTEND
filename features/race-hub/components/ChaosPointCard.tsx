"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Stat } from "@/components/v2/Stat";
import type { ChaosPoint } from "@/Lib/api/v2/payloads";
import { chaosPointView } from "./chaosPointView";

/** Chaos Point v2 with its proof status. "Not proven" stays until the rolling backtest shows chaos on beating chaos off. */
export function ChaosPointCard({ cp }: { cp: ChaosPoint | undefined }) {
  const v = chaosPointView(cp);
  return (
    <VStack gap={2} data-testid="chaos-point" aria-label="Chaos Point">
      <HStack justify="between" align="center" gap={2}>
        <Text weight="semibold">Chaos Point</Text>
        <Badge label={v.proof.label} variant={v.proof.validated ? "success" : "warning"} />
      </HStack>
      {v.headline ? <Stat value={v.headline} unit={v.unit} caption={v.caption} /> : <Text color="secondary">{v.caption}</Text>}
      {v.band ? <Text className="f1-num" color="secondary">{v.band}</Text> : null}
      {v.stage ? <Text color="secondary">{v.stage[0].toUpperCase() + v.stage.slice(1)}.</Text> : null}
      {v.checks.length ? (
        <VStack gap={0.5} role="list" aria-label="Numbers to check after the race">
          {v.checks.map((c) => <Text key={c} role="listitem" className="f1-num">{c}</Text>)}
        </VStack>
      ) : null}
      {v.realised ? <Text color="secondary">{v.realised}</Text> : null}
      <Text color="secondary">
        {v.proof.validated ? "Backtested: " : "Not proven: "}
        {v.proof.verdict}
      </Text>
    </VStack>
  );
}
