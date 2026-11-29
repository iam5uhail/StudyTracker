import React, { useRef, useMemo, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { Sparkles, Code2, Check, ArrowUpDown, HelpCircle, Undo2, Redo2 } from 'lucide-react';

// Tokenizer regex for JavaScript and Java syntax coloring
const TOKEN_REGEX = new RegExp(
  [
    '(?<comment>//.*$|/\\*[\\s\\S]*?\\*/)',
    '(?<string>"(\\\\.|[^"\\\\])*"|\'(\\\\.|[^\'\\\\])*\'|`(\\\\.|[^`\\\\])*`)',
    '(?<keyword>\\b(?:function|return|if|else|while|for|let|const|var|class|new|this|typeof|instanceof|import|export|from|public|private|static|void|int|boolean|String|char|double|float|long|true|false|null|undefined|try|catch|finally|throw|break|continue|switch|case|default|async|await|yield)\\b)',
    '(?<number>\\b\\d+(?:\\.\\d+)?\\b)',
    '(?<fn>\\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\\s*\\())',
    '(?<bracket>[{}()\\[\\]])',
    '(?<op>===|!==|==|!=|<=|>=|=>|&&|\\|\\||\\+\\+|--|<<|>>|[=+\\-*/%&|!<>?:;^~])',
    '(?<other>[^\\s\\w])'
  ].join('|'),
  'gm'
);

// Bracket pair definitions
const BRACKET_PAIRS = {
  '(': ')',
  '[': ']',
  '{': '}',
  ')': '(',
  ']': '[',
  '}': '{'
};

const OPENING_BRACKETS = new Set(['(', '[', '{']);
const CLOSING_BRACKETS = new Set([')', ']', '}']);

// Find matching bracket position (forward or backward)
function findMatchingBracket(text, cursorIndex) {
  if (!text || cursorIndex < 0 || cursorIndex > text.length) return null;

  let targetIdx = -1;
  if (BRACKET_PAIRS[text[cursorIndex]]) {
    targetIdx = cursorIndex;
  } else if (cursorIndex > 0 && BRACKET_PAIRS[text[cursorIndex - 1]]) {
    targetIdx = cursorIndex - 1;
  }

  if (targetIdx === -1) return null;

  const targetChar = text[targetIdx];
  const matchChar = BRACKET_PAIRS[targetChar];

  const getLine = (idx) => text.slice(0, idx).split('\n').length;

  if (OPENING_BRACKETS.has(targetChar)) {
    let depth = 0;
    for (let i = targetIdx; i < text.length; i++) {
      if (text[i] === targetChar) depth++;
      else if (text[i] === matchChar) {
        depth--;
        if (depth === 0) {
          return {
            targetIdx,
            matchIdx: i,
            targetChar,
            matchChar,
            targetLine: getLine(targetIdx),
            matchLine: getLine(i),
            found: true
          };
        }
      }
    }
    return {
      targetIdx,
      matchIdx: -1,
      targetChar,
      matchChar,
      targetLine: getLine(targetIdx),
      matchLine: null,
      found: false
    };
  } else if (CLOSING_BRACKETS.has(targetChar)) {
    let depth = 0;
    for (let i = targetIdx; i >= 0; i--) {
      if (text[i] === targetChar) depth++;
      else if (text[i] === matchChar) {
        depth--;
        if (depth === 0) {
          return {
            targetIdx,
            matchIdx: i,
            targetChar,
            matchChar,
            targetLine: getLine(targetIdx),
            matchLine: getLine(i),
            found: true
          };
        }
      }
    }
    return {
      targetIdx,
      matchIdx: -1,
      targetChar,
      matchChar,
      targetLine: getLine(targetIdx),
      matchLine: null,
      found: false
    };
  }

  return null;
}

// Full code auto-formatter (fixes and standardizes indentation across entire document)
export function formatCode(text) {
  if (!text) return '';
  const lines = text.split('\n');
  let indentLevel = 0;
  const indentStr = '  '; // 2 spaces standard
  const formatted = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine) {
      formatted.push('');
      continue;
    }

    let leadingClosers = 0;
    const match = rawLine.match(/^([}\])]+)/);
    if (match) {
      leadingClosers = match[1].length;
    }

    const currentIndent = Math.max(0, indentLevel - leadingClosers);
    formatted.push(indentStr.repeat(currentIndent) + rawLine);

    let opens = 0;
    let closes = 0;
    let inString = false;
    let stringChar = '';

    for (let c = 0; c < rawLine.length; c++) {
      const ch = rawLine[c];
      const prev = c > 0 ? rawLine[c - 1] : '';

      if (!inString && ch === '/' && rawLine[c + 1] === '/') {
        break;
      }

      if (inString) {
        if (ch === stringChar && prev !== '\\') {
          inString = false;
        }
      } else {
        if (ch === '"' || ch === "'" || ch === '`') {
          inString = true;
          stringChar = ch;
        } else if (ch === '{' || ch === '[' || ch === '(') {
          opens++;
        } else if (ch === '}' || ch === ']' || ch === ')') {
          closes++;
        }
      }
    }

    indentLevel = Math.max(0, indentLevel + opens - closes);
  }

  return formatted.join('\n');
}

// Helper: get 0-indexed line number from character index
function getLineFromChar(text, charIndex) {
  let line = 0;
  const limit = Math.min(charIndex, text.length);
  for (let i = 0; i < limit; i++) {
    if (text[i] === '\n') {
      line++;
    }
  }
  return line;
}

// Move lines up or down (Alt + ArrowUp / Alt + ArrowDown)
function moveLines(text, selStart, selEnd, direction) {
  const lines = text.split('\n');

  let startLine = getLineFromChar(text, selStart);
  let endLine = getLineFromChar(text, selEnd);

  // If selection ends at the very start of a line (column 0, immediately following \n),
  // do not include that next line in the moved block!
  if (selEnd > selStart && text[selEnd - 1] === '\n') {
    endLine = Math.max(startLine, endLine - 1);
  }

  if (direction === 'up' && startLine === 0) {
    return { text, newStart: selStart, newEnd: selEnd };
  }
  if (direction === 'down' && endLine >= lines.length - 1) {
    return { text, newStart: selStart, newEnd: selEnd };
  }

  const selectedCount = endLine - startLine + 1;

  if (direction === 'up') {
    const targetLine = lines[startLine - 1];
    const block = lines.splice(startLine, selectedCount);
    lines.splice(startLine - 1, 0, ...block);

    const shiftOffset = targetLine.length + 1;
    return {
      text: lines.join('\n'),
      newStart: selStart - shiftOffset,
      newEnd: selEnd - shiftOffset
    };
  } else {
    const targetLine = lines[endLine + 1];
    const block = lines.splice(startLine, selectedCount);
    lines.splice(startLine + 1, 0, ...block);

    const shiftOffset = targetLine.length + 1;
    return {
      text: lines.join('\n'),
      newStart: selStart + shiftOffset,
      newEnd: selEnd + shiftOffset
    };
  }
}

// Clean, exact-width syntax highlighting (ZERO padding or font-weight shifts to guarantee 100% pixel-perfect caret alignment)
function highlightSyntaxWithBrackets(code) {
  if (!code) return '';

  return code.replace(TOKEN_REGEX, (match, ...args) => {
    const groups = args[args.length - 1] || {};

    const safe = match
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Brackets: clean text color with ZERO padding or background so characters never shift
    if (groups.bracket) return `<span class="text-zinc-400 font-normal">${safe}</span>`;
    if (groups.comment) return `<span class="text-zinc-500 italic font-normal">${safe}</span>`;
    if (groups.string) return `<span class="text-emerald-400 font-normal">${safe}</span>`;
    if (groups.keyword) return `<span class="text-purple-400 font-normal">${safe}</span>`;
    if (groups.number) return `<span class="text-amber-400 font-normal">${safe}</span>`;
    if (groups.fn) return `<span class="text-sky-400 font-normal">${safe}</span>`;
    if (groups.op) return `<span class="text-pink-400 font-normal">${safe}</span>`;
    return safe;
  });
}

export default function CodeEditor({
  value = '',
  onChange,
  placeholder = '// Write your code here...',
  minRows = 14,
  className = ''
}) {
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const pendingSelectionRef = useRef(null);

  // Caret position & cursor coordinates for bracket matching
  const [cursorPos, setCursorPos] = useState(0);
  const [cursorCoords, setCursorCoords] = useState({ line: 1, col: 1 });
  const [formatNotice, setFormatNotice] = useState(false);

  // Undo & Redo History System
  const historyRef = useRef([{ text: value, cursor: 0 }]);
  const historyIndexRef = useRef(0);
  const isInternalChangeRef = useRef(false);
  const lastChangeTypeRef = useRef('init');
  const typingTimerRef = useRef(null);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const updateUndoRedoState = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  // Sync external value changes (e.g. question change, reset, solution insert)
  useEffect(() => {
    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }
    historyRef.current = [{ text: value, cursor: cursorPos }];
    historyIndexRef.current = 0;
    updateUndoRedoState();
  }, [value, updateUndoRedoState]);

  const pushHistory = useCallback((newText, newCursor, type = 'discrete') => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    const currentIndex = historyIndexRef.current;
    const currentEntry = historyRef.current[currentIndex];

    // If identical text, just update cursor
    if (currentEntry && currentEntry.text === newText) {
      currentEntry.cursor = newCursor;
      return;
    }

    // Truncate future redo entries
    const newHistory = historyRef.current.slice(0, currentIndex + 1);

    if (type === 'typing' && lastChangeTypeRef.current === 'typing' && newHistory.length > 1) {
      const prevText = currentEntry.text;
      const isWordBoundary = /\s|[{}();,.]/.test(newText.slice(-1)) || Math.abs(newText.length - prevText.length) > 8;

      if (!isWordBoundary) {
        currentEntry.text = newText;
        currentEntry.cursor = newCursor;
        historyRef.current = newHistory;
        updateUndoRedoState();
        return;
      }
    }

    newHistory.push({ text: newText, cursor: newCursor });
    if (newHistory.length > 200) {
      newHistory.shift();
    }
    historyRef.current = newHistory;
    historyIndexRef.current = newHistory.length - 1;
    lastChangeTypeRef.current = type;
    updateUndoRedoState();
  }, [updateUndoRedoState]);

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      const target = historyRef.current[historyIndexRef.current];
      isInternalChangeRef.current = true;
      pendingSelectionRef.current = target.cursor;
      onChange(target.text);
      updateUndoRedoState();
    }
  }, [onChange, updateUndoRedoState]);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current++;
      const target = historyRef.current[historyIndexRef.current];
      isInternalChangeRef.current = true;
      pendingSelectionRef.current = target.cursor;
      onChange(target.text);
      updateUndoRedoState();
    }
  }, [onChange, updateUndoRedoState]);

  // Line count for gutter
  const lineCount = useMemo(() => {
    const lines = value.split('\n').length;
    return Math.max(lines, minRows);
  }, [value, minRows]);

  // Compute matching bracket
  const bracketInfo = useMemo(() => {
    return findMatchingBracket(value, cursorPos);
  }, [value, cursorPos]);

  // Ensure cursor is placed exactly where intended after React re-renders value
  useLayoutEffect(() => {
    if (pendingSelectionRef.current !== null && textareaRef.current) {
      const sel = pendingSelectionRef.current;
      if (typeof sel === 'number') {
        textareaRef.current.selectionStart = sel;
        textareaRef.current.selectionEnd = sel;
        setCursorPos(sel);
      } else if (typeof sel === 'object' && sel !== null) {
        textareaRef.current.selectionStart = sel.start;
        textareaRef.current.selectionEnd = sel.end;
        setCursorPos(sel.start);
      }
      pendingSelectionRef.current = null;
    }
  }, [value]);

  // Update cursor position and line/col indicator
  const updateCursorInfo = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const pos = textarea.selectionStart;
    setCursorPos(pos);

    const currentVal = textarea ? textarea.value : value;
    const textBefore = currentVal.slice(0, pos);
    const lines = textBefore.split('\n');
    const line = lines.length;
    const col = lines[lines.length - 1].length + 1;
    setCursorCoords({ line, col });
  }, [value]);

  // Handle format document
  const handleFormatDocument = () => {
    const formatted = formatCode(value);
    if (formatted !== value) {
      isInternalChangeRef.current = true;
      pushHistory(formatted, cursorPos, 'format');
      onChange(formatted);
      setFormatNotice(true);
      setTimeout(() => setFormatNotice(false), 1800);
    }
  };

  // Synchronize scrolling between textarea, pre, and gutter
  const handleScroll = (e) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

  // KeyUp handler: update cursor location
  const handleKeyUp = (e) => {
    const textarea = textareaRef.current;
    if (textarea) {
      setCursorPos(textarea.selectionStart);
    }
    updateCursorInfo();
  };

  // Keyboard enhancements:
  // 1. Ctrl + Z / Ctrl + Y (Undo and Redo with comprehensive state history)
  // 2. Alt + Up / Alt + Down (Move sentence/line up and down)
  // 3. Tab / Shift+Tab (Indent / Unindent line or selection)
  // 4. Auto-closing pairs & Backspace pair deletion
  // 5. Smart Enter key (Auto-indent + block expansion)
  // 6. Shift + Alt + F (Format Code shortcut)
  const handleKeyDown = (e) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // 1. Ctrl + Z / Cmd + Z -> Undo, Ctrl + Y / Cmd + Y OR Ctrl + Shift + Z -> Redo
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        handleRedo();
      } else {
        handleUndo();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      handleRedo();
      return;
    }

    // 2. Ctrl + / or Cmd + / -> Toggle Line Comment (//)
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      const firstLineStart = value.lastIndexOf('\n', start - 1) + 1;
      const lastLineEnd = value.indexOf('\n', end);
      const actualEnd = lastLineEnd === -1 ? value.length : lastLineEnd;

      const selectedBlock = value.substring(firstLineStart, actualEnd);
      const lines = selectedBlock.split('\n');

      // If all lines are commented with //, uncomment them; otherwise, comment them
      const allCommented = lines.every(line => /^\s*\/\//.test(line));

      let delta = 0;
      const modifiedLines = lines.map(line => {
        if (allCommented) {
          const match = line.match(/^(\s*)\/\/\s?/);
          if (match) {
            delta -= match[0].length - match[1].length;
            return line.replace(/^(\s*)\/\/\s?/, '$1');
          }
          return line;
        } else {
          delta += 3;
          const match = line.match(/^(\s*)/);
          const indent = match ? match[1] : '';
          return indent + '// ' + line.slice(indent.length);
        }
      });

      const newBlock = modifiedLines.join('\n');
      const newVal = value.substring(0, firstLineStart) + newBlock + value.substring(actualEnd);
      pendingSelectionRef.current = {
        start: firstLineStart,
        end: actualEnd + delta
      };
      isInternalChangeRef.current = true;
      pushHistory(newVal, actualEnd + delta, 'comment');
      onChange(newVal);
      return;
    }

    // 3. Shift + Alt + F -> Format document
    if (e.shiftKey && e.altKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      handleFormatDocument();
      return;
    }

    // 4. Alt + ArrowUp / Alt + ArrowDown -> Move line(s) up / down
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const direction = e.key === 'ArrowUp' ? 'up' : 'down';
      const result = moveLines(value, start, end, direction);
      if (result.text !== value) {
        pendingSelectionRef.current = { start: result.newStart, end: result.newEnd };
        isInternalChangeRef.current = true;
        pushHistory(result.text, result.newStart, 'moveLine');
        onChange(result.text);
      }
      return;
    }

    // 5. Tab key -> Indent 2 spaces (Shift+Tab -> Unindent 2 spaces)
    if (e.key === 'Tab') {
      e.preventDefault();
      if (start !== end) {
        // Multi-line selection indentation
        const firstLineStart = value.lastIndexOf('\n', start - 1) + 1;
        const lastLineEnd = value.indexOf('\n', end);
        const actualEnd = lastLineEnd === -1 ? value.length : lastLineEnd;
        const selectedBlock = value.substring(firstLineStart, actualEnd);
        const lines = selectedBlock.split('\n');

        let modifiedLines;
        let delta = 0;

        if (e.shiftKey) {
          // Unindent
          modifiedLines = lines.map(line => {
            if (line.startsWith('  ')) {
              delta -= 2;
              return line.slice(2);
            } else if (line.startsWith(' ')) {
              delta -= 1;
              return line.slice(1);
            }
            return line;
          });
        } else {
          // Indent
          modifiedLines = lines.map(line => {
            delta += 2;
            return '  ' + line;
          });
        }

        const newBlock = modifiedLines.join('\n');
        const newVal = value.substring(0, firstLineStart) + newBlock + value.substring(actualEnd);
        pendingSelectionRef.current = { start: firstLineStart, end: actualEnd + delta };
        isInternalChangeRef.current = true;
        pushHistory(newVal, actualEnd + delta, 'indent');
        onChange(newVal);
      } else {
        // Single cursor indentation
        if (e.shiftKey) {
          const lineStart = value.lastIndexOf('\n', start - 1) + 1;
          if (value.slice(lineStart, lineStart + 2) === '  ') {
            const newVal = value.slice(0, lineStart) + value.slice(lineStart + 2);
            const targetPos = Math.max(lineStart, start - 2);
            pendingSelectionRef.current = targetPos;
            isInternalChangeRef.current = true;
            pushHistory(newVal, targetPos, 'unindent');
            onChange(newVal);
          }
        } else {
          const newVal = value.substring(0, start) + '  ' + value.substring(end);
          const targetPos = start + 2;
          pendingSelectionRef.current = targetPos;
          isInternalChangeRef.current = true;
          pushHistory(newVal, targetPos, 'indent');
          onChange(newVal);
        }
      }
      return;
    }

    // 6. Auto-closing pairs: { }, ( ), [ ], " ", ' ', ` `
    const pairs = {
      '{': '}',
      '(': ')',
      '[': ']',
      '"': '"',
      "'": "'",
      '`': '`'
    };

    // If user types closing bracket when next char is that closing bracket -> skip over it
    const closingChars = [')', ']', '}', '"', "'", '`'];
    if (closingChars.includes(e.key) && start === end && value[start] === e.key) {
      e.preventDefault();
      textarea.selectionStart = textarea.selectionEnd = start + 1;
      setCursorPos(start + 1);
      return;
    }

    // Auto-insert closing pair
    if (pairs[e.key]) {
      e.preventDefault();
      const openChar = e.key;
      const closeChar = pairs[openChar];
      const selected = value.substring(start, end);
      const newVal = value.substring(0, start) + openChar + selected + closeChar + value.substring(end);
      const targetPos = start + 1 + selected.length;
      pendingSelectionRef.current = targetPos;
      isInternalChangeRef.current = true;
      pushHistory(newVal, targetPos, 'autoPair');
      onChange(newVal);
      return;
    }

    // 7. Backspace pair deletion: {|} -> backspace -> removes both
    if (e.key === 'Backspace' && start === end && start > 0) {
      const prevChar = value[start - 1];
      const nextChar = value[start];
      if (pairs[prevChar] && pairs[prevChar] === nextChar) {
        e.preventDefault();
        const newVal = value.substring(0, start - 1) + value.substring(start + 1);
        const targetPos = start - 1;
        pendingSelectionRef.current = targetPos;
        isInternalChangeRef.current = true;
        pushHistory(newVal, targetPos, 'backspacePair');
        onChange(newVal);
        return;
      }
    }

    // 8. Smart Enter key with block indentation & bracket expansion
    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = value.slice(lineStart, start);
      const indentMatch = currentLine.match(/^\s*/);
      const currentIndent = indentMatch ? indentMatch[0] : '';

      const isAfterOpenBrace = /[{([][\s]*$/.test(currentLine);
      const isBeforeCloseBrace = /^[\s]*[})\]]/.test(value.slice(start));

      if (isAfterOpenBrace && isBeforeCloseBrace) {
        // Expand:
        // {
        //   |
        // }
        const extraIndent = '  ';
        const insert = '\n' + currentIndent + extraIndent + '\n' + currentIndent;
        const newVal = value.substring(0, start) + insert + value.substring(end);
        const targetPos = start + 1 + currentIndent.length + extraIndent.length;
        pendingSelectionRef.current = targetPos;
        isInternalChangeRef.current = true;
        pushHistory(newVal, targetPos, 'enter');
        onChange(newVal);
      } else if (isAfterOpenBrace) {
        const extraIndent = '  ';
        const insert = '\n' + currentIndent + extraIndent;
        const newVal = value.substring(0, start) + insert + value.substring(end);
        const targetPos = start + insert.length;
        pendingSelectionRef.current = targetPos;
        isInternalChangeRef.current = true;
        pushHistory(newVal, targetPos, 'enter');
        onChange(newVal);
      } else {
        const insert = '\n' + currentIndent;
        const newVal = value.substring(0, start) + insert + value.substring(end);
        const targetPos = start + insert.length;
        pendingSelectionRef.current = targetPos;
        isInternalChangeRef.current = true;
        pushHistory(newVal, targetPos, 'enter');
        onChange(newVal);
      }
    }
  };

  // Highlight syntax with clean, exact-width tokens
  const highlightedHtml = useMemo(() => {
    return highlightSyntaxWithBrackets(value);
  }, [value]);

  return (
    <div className={`relative flex flex-col rounded-b-2xl overflow-hidden font-mono text-xs sm:text-sm bg-[#0d1117] border border-[#21262d] ${className}`}>
      {/* 1. Main Editor Canvas: Line Numbers + Pre Highlighting + Textarea */}
      <div className="relative flex flex-1 overflow-hidden" style={{ minHeight: `${minRows * 22 + 24}px` }}>
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none py-3 px-3 bg-[#090d13] border-r border-[#21262d] text-zinc-500/50 text-right font-mono text-xs leading-[22px] tracking-normal overflow-hidden flex-shrink-0"
          style={{ minWidth: '42px' }}
        >
          {Array.from({ length: lineCount }).map((_, i) => (
            <div
              key={i}
              className={`tabular-nums transition-colors ${
                cursorCoords.line === i + 1 ? 'text-amber-400 font-bold' : ''
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>

        {/* Code Canvas Container */}
        <div className="relative flex-1 overflow-hidden">
          {/* Syntax Highlighted Visual Layer */}
          <pre
            ref={preRef}
            aria-hidden="true"
            className="absolute inset-0 m-0 py-3 px-4 font-mono text-xs sm:text-sm leading-[22px] tracking-normal whitespace-pre overflow-hidden pointer-events-none text-zinc-200 select-none z-10"
            style={{
              tabSize: 2,
              MozTabSize: 2,
              fontFeatureSettings: 'normal',
              fontVariantLigatures: 'none'
            }}
            dangerouslySetInnerHTML={{ __html: highlightedHtml + (value.endsWith('\n') ? ' ' : '') }}
          />

          {/* User Input Layer */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              const newVal = e.target.value;
              const newCursor = e.target.selectionStart;
              isInternalChangeRef.current = true;
              pushHistory(newVal, newCursor, 'typing');
              onChange(newVal);
              requestAnimationFrame(updateCursorInfo);
            }}
            onClick={updateCursorInfo}
            onKeyUp={handleKeyUp}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            rows={minRows}
            className="relative z-20 w-full h-full m-0 py-3 px-4 font-mono text-xs sm:text-sm leading-[22px] tracking-normal whitespace-pre bg-transparent text-transparent caret-theme-accent placeholder:text-zinc-600 focus:outline-none resize-none overflow-auto"
            style={{
              minHeight: `${minRows * 22 + 24}px`,
              tabSize: 2,
              MozTabSize: 2,
              fontFeatureSettings: 'normal',
              fontVariantLigatures: 'none'
            }}
          />
        </div>
      </div>

      {/* 2. Professional IDE Status Bar & Action Toolbar */}
      <div className="px-3 py-1.5 bg-[#090d13] border-t border-[#21262d] flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 font-mono select-none">
        {/* Left: Position info & Undo/Redo Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <span className="text-zinc-400 font-medium">
            Ln <strong className="text-zinc-200">{cursorCoords.line}</strong>, Col <strong className="text-zinc-200">{cursorCoords.col}</strong>
          </span>

          <div className="h-3.5 w-px bg-[#30363d]" />

          {/* Undo Button */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className={`flex items-center space-x-1 px-1.5 py-0.5 rounded text-zinc-300 hover:text-white hover:bg-[#21262d] transition-all active:scale-95 ${
              !canUndo ? 'opacity-30 cursor-not-allowed' : 'opacity-90 hover:opacity-100'
            }`}
            title="Undo (Ctrl + Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[10px]">Undo</span>
          </button>

          {/* Redo Button */}
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className={`flex items-center space-x-1 px-1.5 py-0.5 rounded text-zinc-300 hover:text-white hover:bg-[#21262d] transition-all active:scale-95 ${
              !canRedo ? 'opacity-30 cursor-not-allowed' : 'opacity-90 hover:opacity-100'
            }`}
            title="Redo (Ctrl + Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[10px]">Redo</span>
          </button>
        </div>

        {/* Right: Format Document, Commenting & Keyboard shortcut helpers */}
        <div className="flex items-center space-x-2 text-[10px]">
          {/* Format Code button */}
          <button
            type="button"
            onClick={handleFormatDocument}
            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-[#161b22] hover:bg-[#21262d] text-zinc-300 hover:text-white border border-[#30363d] transition-all active:scale-95 shadow-sm"
            title="Auto-format and fix code indentation (Shift + Alt + F)"
          >
            {formatNotice ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400 font-bold">Indented ✓</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Format Indentation</span>
              </>
            )}
          </button>

          <span className="hidden md:inline text-zinc-500">
            <span className="text-zinc-400 font-semibold">Ctrl+Z</span> Undo • <span className="text-zinc-400 font-semibold">Ctrl+Y</span> Redo • <span className="text-zinc-400 font-semibold">Ctrl+/</span> Comment • <span className="text-zinc-400 font-semibold">Alt+↑/↓</span> Move
          </span>
        </div>
      </div>
    </div>
  );
}
