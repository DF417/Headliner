// Picks a viewer for the file type (PDF, image, or unsupported)
import { useState, useEffect } from "react";
import { Text } from "@mantine/core";
import PdfViewer from "./PdfViewer";
import ViewerToolbar from "./ViewerToolbar";

function ImageViewer({ file, onClose }) {
  const [url, setUrl] = useState(null);

  // Create the object URL in an effect so it's revoked on cleanup
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <>
      <ViewerToolbar onClose={onClose} />
      {url && (
        <img src={url} alt={file.name} style={{ flex: 1, minHeight: 0, width: "100%", objectFit: "contain", display: "block" }} />
      )}
    </>
  );
}

function FiletypeError({ file, onClose }) {
  return (
    <>
      <ViewerToolbar onClose={onClose} />
      <Text c="red">Can't open "{file.name}": unsupported file type.</Text>
    </>
  );
}

const VIEWERS = {
  pdf: PdfViewer,
  image: ImageViewer,
  unknown: FiletypeError,
};

function getKind(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (file.type === "application/pdf" || ext === "pdf") return "pdf";
  if (file.type.startsWith("image/")) return "image";
  return "unknown";
}

export default function Viewer({ file, onClose, onPageControls }) {
  const Component = VIEWERS[getKind(file)];
  return (
    <Component
    key={`${file.name}-${file.size}-${file.lastModified}`}
    file={file}
    onClose={onClose}
    onPageControls={onPageControls}
  />
);}
