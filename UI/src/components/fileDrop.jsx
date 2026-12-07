// Mantine File Dropzone component

// TODO: change icon to music note
// red on error
// error messages

import { Group, Text } from '@mantine/core';
import { UploadSimpleIcon, ImageIcon, XIcon } from '@phosphor-icons/react';
import { Dropzone, PDF_MIME_TYPE } from '@mantine/dropzone';

const MAX_SIZE = 50;

export default function FileDrop({ onFile }) {
  return (
    <Dropzone
      onDrop={(files) => onFile(files[0])}
      onReject={(files) => console.log('rejected files', files)}
      maxSize={MAX_SIZE * 1024 ** 2}
      accept={PDF_MIME_TYPE}
      multiple={false}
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
          <ImageIcon size={52} color="var(--mantine-color-dimmed)" />
        </Dropzone.Idle>

        <div>
          <Text size="xl" inline>
            Load Music Sheet
          </Text>
          <Text size="sm" c="dimmed" inline mt={7}>
            Drag a PDF here or click to select a file
          </Text>
        </div>
      </Group>
    </Dropzone>
  );
}