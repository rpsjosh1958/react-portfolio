import React from "react";
import ReactMarkdown from "react-markdown";
import SyntaxHighlighter from "react-syntax-highlighter/dist/cjs/prism-light";
import { dracula } from "react-syntax-highlighter/dist/cjs/styles/prism";
import tsx from "react-syntax-highlighter/dist/cjs/languages/prism/tsx";
import jsx from "react-syntax-highlighter/dist/cjs/languages/prism/jsx";
import typescript from "react-syntax-highlighter/dist/cjs/languages/prism/typescript";
import javascript from "react-syntax-highlighter/dist/cjs/languages/prism/javascript";
import bash from "react-syntax-highlighter/dist/cjs/languages/prism/bash";
import json from "react-syntax-highlighter/dist/cjs/languages/prism/json";
import css from "react-syntax-highlighter/dist/cjs/languages/prism/css";

// The light build: only these languages ship, not Prism's ~300. A post fenced in another language shows unhighlighted.
Object.entries({ tsx, jsx, typescript, ts: typescript, javascript, js: javascript, bash, sh: bash, json, css })
  .forEach(([name, lang]) => SyntaxHighlighter.registerLanguage(name, lang));

// Dracula's comment blue is 3:1 on its background; this one passes 4.5:1.
const theme = { ...dracula, comment: { ...dracula.comment, color: "#8C97C7" } };

const CodeBlock = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    return !inline && match ? (
      <SyntaxHighlighter
        style={theme}
        language={match[1]}
        PreTag="div"
        {...props}
      >
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    ) : (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
};

const ContentSection = ({ content }) => {
  return (
    <ReactMarkdown components={CodeBlock} className="markdown-class">
      {content}
    </ReactMarkdown>
  );
};

export default ContentSection;
