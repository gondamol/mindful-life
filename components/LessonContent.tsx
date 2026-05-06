/**
 * Minimal markdown-ish renderer for lesson bodies.
 * Recognizes:
 *   ## H2
 *   - bullet
 *   blank line → paragraph break
 *
 * Avoids pulling in a full markdown library to keep the bundle small.
 * This is intentional: lesson bodies are authored in lib/courses.ts and
 * controlled by us, so we don't need full CommonMark coverage.
 */

import React from "react";

export function LessonContent({ body }: { body: string }) {
  const blocks = parse(body);
  return (
    <div className="prose prose-invert max-w-none space-y-4 text-gray-200 leading-relaxed">
      {blocks.map((b, i) => renderBlock(b, i))}
    </div>
  );
}

type Block =
  | { kind: "h2"; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "blockquote"; text: string };

function parse(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push({ kind: "h2", text: line.slice(3).trim() });
      i++;
      continue;
    }

    if (line.startsWith("> ")) {
      blocks.push({ kind: "blockquote", text: line.slice(2).trim() });
      i++;
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(lines[i].slice(2).trim());
        i++;
      }
      blocks.push({ kind: "ul", items });
      continue;
    }

    // Paragraph: collect until blank line or special marker
    const buf: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("## ") &&
      !lines[i].startsWith("- ") &&
      !lines[i].startsWith("> ")
    ) {
      buf.push(lines[i]);
      i++;
    }
    blocks.push({ kind: "p", text: buf.join(" ").trim() });
  }

  return blocks;
}

function renderBlock(block: Block, key: number): React.ReactNode {
  switch (block.kind) {
    case "h2":
      return (
        <h2 key={key} className="text-xl font-bold mt-8 mb-2 text-white">
          {block.text}
        </h2>
      );
    case "p":
      return (
        <p key={key} className="text-gray-300">
          {renderInline(block.text)}
        </p>
      );
    case "ul":
      return (
        <ul key={key} className="list-disc pl-6 space-y-1 text-gray-300">
          {block.items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "blockquote":
      return (
        <blockquote
          key={key}
          className="border-l-4 border-purple-600 pl-4 italic text-gray-300"
        >
          {renderInline(block.text)}
        </blockquote>
      );
  }
}

/** Tiny inline pass: **bold** and *italic*. Everything else is plain text. */
function renderInline(text: string): React.ReactNode {
  // Split by **bold** first, then by *italic* inside each segment.
  const out: React.ReactNode[] = [];
  const boldRe = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = boldRe.exec(text)) !== null) {
    if (m.index > lastIndex) {
      out.push(...renderItalic(text.slice(lastIndex, m.index), key));
      key += 100;
    }
    out.push(
      <strong key={`b-${key++}`} className="text-white">
        {m[1]}
      </strong>
    );
    lastIndex = m.index + m[0].length;
  }
  if (lastIndex < text.length) {
    out.push(...renderItalic(text.slice(lastIndex), key));
  }
  return out;
}

function renderItalic(text: string, baseKey: number): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const italicRe = /\*([^*]+)\*/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  let key = baseKey;
  while ((m = italicRe.exec(text)) !== null) {
    if (m.index > lastIndex) {
      out.push(text.slice(lastIndex, m.index));
    }
    out.push(
      <em key={`i-${key++}`} className="text-gray-200">
        {m[1]}
      </em>
    );
    lastIndex = m.index + m[0].length;
  }
  if (lastIndex < text.length) {
    out.push(text.slice(lastIndex));
  }
  return out;
}
