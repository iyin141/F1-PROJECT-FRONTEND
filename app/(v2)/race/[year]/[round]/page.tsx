import { notFound } from "next/navigation";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { RaceHub } from "@/features/race-hub/RaceHub";

type Props = { params: Promise<{ year: string; round: string }> };

export default async function RaceHubPage({ params }: Props) {
  const { year: y, round: r } = await params;
  const year = Number(y);
  const round = Number(r);
  if (!(year >= 1950 && year <= new Date().getFullYear() && round >= 1 && round <= 24)) notFound();
  // Title and subtitle render on the server so they are in the first HTML and paint at FCP, not after hydration.
  const title = (
    <VStack gap={0.5}>
      <Heading level={1}>{year} round {round}</Heading>
      <Text color="secondary">Pick a segment of the circuit to compare drivers there.</Text>
    </VStack>
  );
  return <RaceHub year={year} round={round} title={title} />;
}
