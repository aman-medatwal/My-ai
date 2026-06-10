import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy, Download, Play } from 'lucide-react';

interface CodeBlockProps {
  language: string;
  value: string;
  onRun?: () => void;
}

const languageExtensions: Record<string, string> = {
  javascript: 'js',
  typescript: 'ts',
  python: 'py',
  html: 'html',
  css: 'css',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  json: 'json',
  bash: 'sh',
  sql: 'sql',
};

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, value, onRun }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code', err);
    }
  };

  const handleDownload = () => {
    const ext = languageExtensions[language.toLowerCase()] || 'txt';
    const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `code_snippet.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-lg overflow-hidden border border-gray-700/50 bg-[#1e1e2e] my-4 shadow-lg group">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#181825] border-b border-gray-700/50">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {language || 'text'}
        </span>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {onRun && (
            <button
              onClick={onRun}
              className="flex items-center gap-1.5 text-xs text-green-500 hover:text-green-400 transition-colors p-1 font-bold"
              title="Run Code"
            >
              <Play size={14} />
              Run
            </button>
          )}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors p-1"
            title="Copy Code"
          >
            {isCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
            {isCopied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors p-1"
            title="Download Code"
          >
            <Download size={14} />
            Download
          </button>
        </div>
      </div>
      
      {/* Code Area */}
      <div className="text-sm max-h-[500px] overflow-auto custom-scrollbar">
        <SyntaxHighlighter
          language={language || 'text'}
          style={oneDark}
          showLineNumbers={true}
          wrapLines={true}
          customStyle={{
            margin: 0,
            padding: '1rem',
            background: 'transparent',
          }}
          lineNumberStyle={{
            minWidth: '2.5em',
            paddingRight: '1em',
            color: '#6c7086',
            textAlign: 'right',
          }}
        >
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};
