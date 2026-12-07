// Mantine File Dropzone component

// red on error
// error messages

import { Group, Text } from '@mantine/core';
import { UploadSimpleIcon, MusicNotesIcon, XIcon } from '@phosphor-icons/react';
import { Dropzone, PDF_MIME_TYPE } from '@mantine/dropzone';

const MAX_SIZE = 50;

// Drop one PDF to open it, or several to add them to the library
export default function FileDrop({ onFiles }) {
  return (
    <Dropzone
      onDrop={(files) => files.length > 0 && onFiles(files)}
      onReject={(files) => console.log('rejected files', files)}
      maxSize={MAX_SIZE * 1024 ** 2}
      accept={PDF_MIME_TYPE}
      multiple
      // Grow to fill the space left on the dashboard
      style={{ flex: 1, minHeight: 200, display: 'flex' }}
      styles={{ inner: { flex: 1, display: 'flex' } }}
    >
      <Group justify="center" gap="xl" style={{ flex: 1, pointerEvents: 'none' }}>
        <Dropzone.Accept>
          <UploadSimpleIcon size={52} color="var(--mantine-color-blue-6)" />
        </Dropzone.Accept>
        <Dropzone.Reject>
          <XIcon size={52} color="var(--mantine-color-red-6)" />
        </Dropzone.Reject>
        <Dropzone.Idle>
          <MusicNotesIcon size={52} color="var(--mantine-color-dimmed)" />
        </Dropzone.Idle>

        <div>
          <Text size="xl" inline>
            Load Music Sheet
          </Text>
          <Text size="sm" c="dimmed" inline mt={7}>
            Drop one PDF to open it, or several to add them to your library
          </Text>
        </div>
      </Group>
    </Dropzone>
  );
}