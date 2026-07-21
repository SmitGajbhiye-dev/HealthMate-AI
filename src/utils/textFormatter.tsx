import { ReactNode } from 'react';

/**
 * Formats basic markdown-like syntax returned by Gemini into high-contrast styled HTML elements.
 * Supports: Bold text (**text**), Headings (### title), Bullet lists (- item), and Paragraphs.
 */
export function formatAIResponse(text: string): ReactNode {
  if (!text) return null;

  const blocks = text.split('\n');
  return (
    <div className="space-y-4 text-base md:text-lg leading-relaxed font-semibold text-gray-800 dark:text-zinc-200">
      {blocks.map((block, blockIndex) => {
        let trimmedLine = block.trim();
        
        if (!trimmedLine) {
          return <div key={blockIndex} className="h-2"></div>;
        }

        // 1. Headers (### or ## or #)
        if (trimmedLine.startsWith('###') || trimmedLine.startsWith('##') || trimmedLine.startsWith('#')) {
          const headerText = trimmedLine.replace(/^#+\s*/, '');
          return (
            <h4 key={blockIndex} className="text-lg md:text-xl font-black text-emerald-800 dark:text-emerald-400 mt-4 mb-2 uppercase tracking-tight">
              {parseInlineStyles(headerText)}
            </h4>
          );
        }

        // 2. Bullet Lists (- or *)
        if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
          const itemText = trimmedLine.replace(/^[-*]\s*/, '');
          return (
            <div key={blockIndex} className="flex items-start gap-2.5 pl-2 py-0.5">
              <span className="text-emerald-600 dark:text-emerald-400 text-lg select-none shrink-0">•</span>
              <p className="flex-1 text-gray-700 dark:text-zinc-300">
                {parseInlineStyles(itemText)}
              </p>
            </div>
          );
        }

        // 3. Numbered lists (e.g., "1. ")
        const numMatch = trimmedLine.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          const num = numMatch[1];
          const itemText = numMatch[2];
          return (
            <div key={blockIndex} className="flex items-start gap-2.5 pl-2 py-0.5">
              <span className="font-extrabold text-emerald-700 dark:text-emerald-400 min-w-[20px] select-none shrink-0">{num}.</span>
              <p className="flex-1 text-gray-700 dark:text-zinc-300 font-semibold">
                {parseInlineStyles(itemText)}
              </p>
            </div>
          );
        }

        // 4. Default Paragraph
        return (
          <p key={blockIndex} className="text-gray-700 dark:text-zinc-300">
            {parseInlineStyles(trimmedLine)}
          </p>
        );
      })}
    </div>
  );
}

/**
 * Parses inline formatting like bold (**text**)
 */
function parseInlineStyles(text: string): ReactNode {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  if (parts.length === 1) return text;

  return parts.map((part, index) => {
    // Alternate elements are bold
    if (index % 2 === 1) {
      return (
        <strong key={index} className="font-black text-gray-900 dark:text-white bg-emerald-50 px-1 py-0.5 rounded dark:bg-emerald-950/30">
          {part}
        </strong>
      );
    }
    return part;
  });
}
