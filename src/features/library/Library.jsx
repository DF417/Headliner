// Scrollable list of every file in the library, alphabetical.
import { ActionIcon, Group, Paper, ScrollArea, Text, UnstyledButton } from "@mantine/core";
import { FilePdfIcon, TrashSimpleIcon } from "@phosphor-icons/react";
import classes from "../../styles/controls.module.css";
import { formatSize } from "../../utils/format";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export default function Library({ files, onOpen, onRemove, style }) {
  const sorted = files ? [...files].sort((a, b) => collator.compare(a.name, b.name)) : [];

  return (
    <Paper
      withBorder
      radius="md"
      style={{ display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden", ...style }}
    >
      <Group justify="space-between" px="md" py="sm" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
        <Text fw={600}>Library</Text>
        {files && <Text size="sm" c="dimmed">{files.length}</Text>}
      </Group>

      <ScrollArea style={{ flex: 1, minHeight: 0 }} type="auto" offsetScrollbars>
        {files?.length === 0 && (
          <Text size="sm" c="dimmed" p="md">
            Your library is empty. Drop PDFs to add them.
          </Text>
        )}

        <div style={{ padding: 4 }}>
          {sorted.map((file) => (
            <div key={file.id} className={classes.libraryRow}>
              <UnstyledButton
                onClick={() => onOpen(file.id)}
                style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, padding: "8px 10px" }}
              >
                <FilePdfIcon size={22} color="var(--mantine-primary-color-filled)" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <Text size="sm" fw={500} truncate title={file.name}>
                    {file.name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {formatSize(file.size)}
                  </Text>
                </div>
              </UnstyledButton>

              <ActionIcon
                className={classes.rowAction}
                variant="subtle"
                color="red"
                size="sm"
                mr={6}
                aria-label={`Delete ${file.name} from library`}
                title="Delete from library"
                onClick={() => onRemove(file.id)}
              >
                <TrashSimpleIcon size={14} />
              </ActionIcon>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Paper>
  );
}
