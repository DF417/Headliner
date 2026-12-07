import { Stack } from "@mantine/core";
import Viewer from "../components/viewerMapper";

export default function Display({ file, onClose, onPageControls }) {
  return (
    <Stack gap="sm" style={{ flex: 1, minHeight: 0 }}>
      <Viewer file={file} onClose={onClose} onPageControls={onPageControls} />
    </Stack>
  );
}
