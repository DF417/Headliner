import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ActionIcon, Stack, Group, Switch, Text } from "@mantine/core";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import GestureControls from "./GestureControls.jsx";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString()

export default function PdfViewer({ file }) {
  const [numPages, setNumPages] = useState(0)
  const [page, setPage] = useState(1)

  const step = 1 // might change when dual spread
  const next = () => setPage((p) => Math.min(numPages, p + step))
  const prev = () => setPage((p) => Math.max(1, p - step))

  const pageHeight = 700; // hardset for now

  return (
    <>
      <Stack w="100%">
         <GestureControls
           onNextPage={next}
          onPreviousPage={prev}
          enabled={numPages > 0}
        />
        
        {/* Page numbers and spread toggle */}
        <Group justify="space-between" mb="sm" w="100%">
          <Text>
            Page {page} of {numPages}
          </Text>
          <Switch label="Two pages" checked={false} onChange={() => console.log("checked")} /> {/* placeholder */}
        </Group>

        {/* Viewer and buttons */}
        <Group justify="space-between" align="center" w="100%">
          
            <CaretLeftIcon size={80} onClick={prev} disabled={page <= 1} />

            <Document file={file} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
              <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                <Page pageNumber={page} height={pageHeight} renderTextLayer={false} renderAnnotationLayer={false} />
              </div>
            </Document>

            <CaretRightIcon size={80} onClick={next} disabled={page + step > numPages} />

        </Group>
      </Stack>
    </>
  );
}
