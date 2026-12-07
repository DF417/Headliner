import { Card, SimpleGrid, Stack, Text } from "@mantine/core";
import { FileIcon } from "@phosphor-icons/react";
import FileDrop from "../components/fileDrop";

// Placeholders
const HISTORY = ["History 1", "History 2", "History 3"];

export default function Dashboard({ onFile }) {
  return (
    <Stack gap="md" style={{ flex: 1, minHeight: 0 }}>
      {/* File DropZone */}
      <FileDrop onFile={onFile} />

      {/* History cards */}
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        {HISTORY.map((label) => (
          <Card key={label} component="button" type="button" withBorder padding="md" className="history-card">
            <FileIcon size={28} color="var(--mantine-primary-color-filled)" />
            <Text fw={500} mt="xs">{label}</Text>
            <Text size="sm" c="dimmed">Recently opened file</Text>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );
}
