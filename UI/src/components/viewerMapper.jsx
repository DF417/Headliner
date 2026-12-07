// maps filetype to viewers
import { useState, useEffect } from "react";
import { Text } from "@mantine/core";
import PdfViewer from "./pdfViewer";

function ImageViewer({ file }) {
  const [url, setUrl] = useState(null);

  // Create the object URL in an effect so it's revoked on cleanup
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return url ? (
    <img src={url} alt={file.name} style={{ flex: 1, minHeight: 0, width: "100%", objectFit: "contain", display: "block" }} />
  ) : null;
}

function FiletypeError({ file }) {
  return <Text c="red">Can't open "{file.name}": unsupported file type.</Text>;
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

export default function Viewer({ file, onPageControls }) {
  const Component = VIEWERS[getKind(file)];
  return (
    <Component
    key={`${file.name}-${file.size}-${file.lastModified}`}
    file={file}
    onPageControls={onPageControls}
  />
);}
