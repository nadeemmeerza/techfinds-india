
type MarkdownPreview = {
  content: string;
  truncated: boolean;
};

export function truncateMarkdown(
  markdown: string,
  maxWords = 500,
): MarkdownPreview {
  const lines = markdown.split("\n");
  const blocks: string[] = [];

  let currentBlock: string[] = [];
  let fence: string | null = null;

  // Split Markdown into blocks without splitting fenced code blocks.
  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fence) {
      currentBlock.push(line);

      if (fenceMatch && fenceMatch[1][0] === fence[0]) {
        fence = null;
      }

      continue;
    }

    if (fenceMatch) {
      if (currentBlock.length) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
      }

      fence = fenceMatch[1];
      currentBlock.push(line);
      continue;
    }

    if (!line.trim()) {
      if (currentBlock.length) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
      }
      continue;
    }

    currentBlock.push(line);
  }

  if (currentBlock.length) {
    blocks.push(currentBlock.join("\n"));
  }

  let wordCount = 0;
  const preview: string[] = [];

  for (const block of blocks) {
    const trimmed = block.trim();

    // Keep custom product blocks complete.
    if (/^```(product-card|product-comparison)\b/.test(trimmed)) {
      if (wordCount >= maxWords) break;
      preview.push(block);
      continue;
    }

    const words = trimmed.match(/\S+/g) ?? [];
    const remaining = maxWords - wordCount;

    if (words.length <= remaining) {
      preview.push(block);
      wordCount += words.length;
      continue;
    }

    // Only cut ordinary text paragraphs.
    // Keep headings, lists, tables and code blocks intact.
    const isPlainParagraph =
      !trimmed.startsWith("#") &&
      !trimmed.startsWith(">") &&
      !trimmed.startsWith("|") &&
      !/^[-*+]\s/.test(trimmed) &&
      !/^\d+\.\s/.test(trimmed) &&
      !trimmed.startsWith("```") &&
      !/[*_~`[\]]/.test(trimmed);

    if (isPlainParagraph && remaining > 0) {
      preview.push(`${words.slice(0, remaining).join(" ")}…`);
    }

    break;
  }

  const previewContent = preview.join("\n\n");

  return {
    content: previewContent,
    truncated: previewContent.trim() !== markdown.trim(),
  };
}
