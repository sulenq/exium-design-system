// src/features/design-system-docs/components/code-block.tsx

import { Box } from "@/design-system/components/layout/box/box";
import type { CodeBlockProps } from "@/features/design-system-docs/types/code-block.type";
import Prism from "prismjs";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-tsx";
import { memo, useMemo } from "react";

export const CodeBlock = memo(function CodeBlock(props: CodeBlockProps) {
  // Props
  const { code, language = "tsx" } = props;

  // Derived Values
  const highlighted = useMemo(() => {
    const gram = Prism.languages[language] || Prism.languages.javascript;
    return Prism.highlight(code, gram, language);
  }, [code, language]);

  return (
    <Box
      bg={"bg.subtle"}
      rounded={"md"}
      p={3}
      w={"full"}
      overflowX={"auto"}
    >
      <pre
        style={{
          margin: 0,
          padding: 0,
          fontFamily:
            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
          fontSize: "13px",
          lineHeight: "1.6",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          background: "transparent",
        }}
      >
        <code
          className={`language-${language}`}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </Box>
  );
});
