import { useCallback, useEffect, useState } from "react";
import { ActionIcon, Card, SimpleGrid, Stack, Text, UnstyledButton } from "@mantine/core";
import { FileIcon, XIcon } from "@phosphor-icons/react";
import FileDrop from "../features/library/FileDrop";
import Library from "../features/library/Library";
import {
  HISTORY_LIMIT,
  forgetOpened,
  importFile,
  listFiles,
  openStoredFile,
  removeFile,
} from "../features/library/fileStore";
import { formatSize, timeAgo } from "../utils/format";
import classes from "../styles/controls.module.css";

export default function Dashboard({ onFile }) {
  const [files, setFiles] = useState(null); // null while loading

  const refresh = useCallback(() => {
    listFiles()
      .then(setFiles)
      .catch((error) => {
        console.warn("Couldn't read the library", error);
        setFiles([]);
      });
  }, []);

  useEffect(refresh, [refresh]);

  // One file: open it and add it to the library.
  // Several files: add them all to the library without opening.
  async function handleDrop(dropped) {
    const open = dropped.length === 1;
    if (open) onFile(dropped[0]);

    const results = await Promise.allSettled(dropped.map((file) => importFile(file, { open })));
    results
      .filter((result) => result.status === "rejected")
      .forEach((result) => console.warn("Couldn't add file to the library", result.reason));
    refresh();
  }

  async function openFromLibrary(id) {
    const file = await openStoredFile(id).catch(() => null);
    if (file) onFile(file);
    else refresh(); // record vanished; update the list
  }

  async function act(action, id) {
    await action(id).catch((error) => console.warn(error));
    refresh();
  }

  const recent = (files ?? [])
    .filter((file) => file.openedAt)
    .sort((a, b) => b.openedAt - a.openedAt)
    .slice(0, HISTORY_LIMIT);

  return (
    <div style={{ display: "flex", gap: "var(--mantine-spacing-md)", flex: 1, minHeight: 0 }}>
      {/* Library: every imported file */}
      <Library
        files={files}
        onOpen={openFromLibrary}
        onRemove={(id) => act(removeFile, id)}
        style={{ width: "33%", minWidth: 220, flexShrink: 0 }}
      />

      <Stack gap="md" style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
        {/* File DropZone */}
        <FileDrop onFiles={handleDrop} />

        {/* Recently opened */}
        {files && recent.length === 0 && (
          <Text size="sm" c="dimmed" ta="center">
            Files you open will show up here.
          </Text>
        )}

        {recent.length > 0 && (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {recent.map((file) => (
              <Card key={file.id} withBorder padding={0} className={classes.historyCard}>
                <UnstyledButton
                  onClick={() => openFromLibrary(file.id)}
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
                  aria-label={`Remove ${file.name} from recent files`}
                  title="Remove from recent (stays in library)"
                  onClick={() => act(forgetOpened, file.id)}
                >
                  <XIcon size={14} />
                </ActionIcon>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </div>
  );
}
