import { Button, Group, Stack, Text } from "@mantine/core";
import Viewer from "../components/viewerMapper";

export default function Display({ file, onClose, onPageControls }) {
  return (
    <Stack gap="sm" style={{ flex: 1, minHeight: 0 }}>
      <Group justify="space-between" wrap="nowrap">
        <Text fw={500} truncate>{file.name}</Text>
        <Button variant="default" size="xs" onClick={onClose}>Close</Button>
      </Group>
      <Viewer file={file} onPageControls={onPageControls} />
    </Stack>
  );
}
