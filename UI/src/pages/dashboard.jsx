import { useCallback, useEffect, useState } from "react";
import { ActionIcon, Card, SimpleGrid, Stack, Text, UnstyledButton } from "@mantine/core";
import { FileIcon, XIcon } from "@phosphor-icons/react";
import FileDrop from "../components/fileDrop";
import { importFile, listFiles, openStoredFile, removeFile } from "../utils/fileStore";
import classes from "../styles/controls.module.css";

const relativeTime = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

function timeAgo(timestamp) {
  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return relativeTime.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

function formatSize(bytes) {
  if (bytes < 1024 ** 2) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

export default function Dashboard({ onFile }) {
  const [history, setHistory] = useState(null); // null while loading

  const refresh = useCallback(() => {
    listFiles()
      .then(setHistory)
      .catch((error) => {
        console.warn("Couldn't read file history", error);
        setHistory([]);
      });
  }, []);

  useEffect(refresh, [refresh]);

  // Open right away; save to the library in the background
  function handleDrop(file) {
    onFile(file);
    importFile(file).catch((error) => console.warn("Couldn't save file to history", error));
  }

  async function openFromHistory(id) {
    const file = await openStoredFile(id).catch(() => null);
    if (file) onFile(file);
    else refresh(); // record vanished; update the list
  }

  async function removeFromHistory(id) {
    await removeFile(id).catch(() => {});
    refresh();
  }

  return (
    <Stack gap="md" style={{ flex: 1, minHeight: 0 }}>
      {/* File DropZone */}
      <FileDrop onFile={handleDrop} />

      {/* History cards */}
      {history?.length === 0 && (
        <Text size="sm" c="dimmed" ta="center">
          Files you open will show up here.
        </Text>
      )}

      {history?.length > 0 && (
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          {history.map((file) => (
            <Card key={file.id} withBorder padding={0} className={classes.historyCard}>
              <UnstyledButton
                onClick={() => openFromHistory(file.id)}
                p="md"
                pr={40}
                style={{ display: "block", width: "100%" }}
              >
                <FileIcon size={28} color="var(--mantine-primary-color-filled)" />
                <Text fw={500} mt="xs" truncate title={file.name}>
                  {file.name}
                </Text>
                <Text size="sm" c="dimmed">
                  Opened {timeAgo(file.openedAt)} · {formatSize(file.size)}
                </Text>
              </UnstyledButton>

              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                pos="absolute"
                top={8}
                right={8}
                aria-label={`Remove ${file.name} from history`}
                onClick={() => removeFromHistory(file.id)}
              >
                <XIcon size={14} />
              </ActionIcon>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}
