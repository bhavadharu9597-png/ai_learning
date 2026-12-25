import React from "react";
import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api";
import "monaco-editor/esm/vs/basic-languages/python/python.contribution";
import Worker from "monaco-editor/esm/vs/editor/editor.worker?worker";
self.MonacoEnvironment = { getWorker: () => new Worker() };
loader.config({ monaco });
export default function Python({ code, set }) {
  return (
    <Editor
      height="300px"
      language="python"
      theme="vs-dark"
      value={code}
      onChange={(v) => set(v || "")}
      options={{
        minimap: { enabled: false },
        fontSize: 15,
        automaticLayout: true,
        scrollBeyondLastLine: false,
        padding: { top: 15 },
        wordWrap: "on",
      }}
    />
  );
}
