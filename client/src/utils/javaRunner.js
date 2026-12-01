// Interactive In-Browser Java Execution Engine & Compiler Simulator
// Transpiles and executes Core Java 17 programs (Scanner I/O, System.out, types, math, loops, OOP, inheritance, polymorphism)

class MockScanner {
  constructor(inputStr = '') {
    this.rawInput = String(inputStr || '');
    // Extract tokens by whitespace
    this.tokens = this.rawInput.trim().split(/\s+/).filter(Boolean);
    this.tokenIndex = 0;
    this.lines = this.rawInput.split(/\r?\n/);
    this.lineIndex = 0;
  }

  next() {
    if (this.tokenIndex >= this.tokens.length) return '';
    return this.tokens[this.tokenIndex++];
  }

  nextInt() {
    const t = this.next();
    const val = parseInt(t, 10);
    return isNaN(val) ? 0 : val;
  }

  nextDouble() {
    const t = this.next();
    const val = parseFloat(t);
    return isNaN(val) ? 0.0 : val;
  }

  nextFloat() {
    return this.nextDouble();
  }

  nextLong() {
    return this.nextInt();
  }

  nextLine() {
    if (this.lineIndex >= this.lines.length) return '';
    return this.lines[this.lineIndex++];
  }

  nextBoolean() {
    const t = this.next().toLowerCase();
    return t === 'true';
  }

  hasNext() {
    return this.tokenIndex < this.tokens.length;
  }

  hasNextInt() {
    if (!this.hasNext()) return false;
    return !isNaN(parseInt(this.tokens[this.tokenIndex], 10));
  }

  hasNextDouble() {
    if (!this.hasNext()) return false;
    return !isNaN(parseFloat(this.tokens[this.tokenIndex]));
  }

  close() {}
}

function defaultJavaValueForType(typeStr) {
  const t = (typeStr || '').trim();
  if (['int', 'long', 'short', 'byte', 'double', 'float'].includes(t)) return '0';
  if (t === 'boolean') return 'false';
  return 'null';
}

function splitTopLevelCommas(str) {
  const parts = [];
  let current = '';
  let parenDepth = 0;
  let bracketDepth = 0;
  let braceDepth = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(') parenDepth++;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    else if (ch === '[') bracketDepth++;
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    else if (ch === '{') braceDepth++;
    else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
    else if (ch === ',' && parenDepth === 0 && bracketDepth === 0 && braceDepth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim() !== '') parts.push(current);
  return parts;
}

function extractBalancedEnd(str, bodyStartIndex) {
  let depth = 1;
  let i = bodyStartIndex;
  while (i < str.length && depth > 0) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') depth--;
    i++;
  }
  return i;
}

/**
 * Find character ranges of brace blocks at depth 1 (method/constructor/static bodies) inside a class body
 */
function findDepthOneBlocks(classBody) {
  const blocks = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < classBody.length; i++) {
    if (classBody[i] === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (classBody[i] === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        blocks.push({ start, end: i + 1 });
        start = -1;
      }
    }
  }
  return blocks;
}

function isInsideRanges(idx, ranges) {
  return ranges.some(r => idx >= r.start && idx < r.end);
}

/**
 * Collect local variable names declared inside a method/constructor body
 */
function collectLocalVarNames(fnBody) {
  const locals = new Set();
  const TYPE_RE = '(?:int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\\s*<[^>]*>)?(?:\\s*\\[\\s*\\])*';
  const declRe = new RegExp(`(?:^|[;{}()\\n])\\s*(?:final\\s+)?${TYPE_RE}\\s+([^;{}()]+?)(?=[;):])`, 'g');
  let m;
  while ((m = declRe.exec(fnBody)) !== null) {
    const parts = splitTopLevelCommas(m[1]);
    for (const part of parts) {
      const vm = part.trim().match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)(?:\s*=.*)?$/);
      if (vm) locals.add(vm[1]);
    }
  }
  return locals;
}

/**
 * Collapse Java single/multi catch chains into JS catch (__err) blocks
 */
function rewriteJavaCatchBlocks(code) {
  const catchHeadRe = /\bcatch\s*\(\s*([A-Za-z0-9_$|.\s]+?)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\)\s*\{/g;
  let result = '';
  let cursor = 0;

  while (cursor < code.length) {
    catchHeadRe.lastIndex = cursor;
    const first = catchHeadRe.exec(code);
    if (!first) {
      result += code.slice(cursor);
      break;
    }

    result += code.slice(cursor, first.index);
    const chain = [];
    let scanPos = first.index;

    while (true) {
      catchHeadRe.lastIndex = scanPos;
      const m = catchHeadRe.exec(code);
      if (!m || code.slice(scanPos, m.index).trim() !== '') break;
      const blockStart = catchHeadRe.lastIndex;
      const blockEnd = extractBalancedEnd(code, blockStart);
      const types = m[1].split('|').map(t => t.trim().split('.').pop()).filter(Boolean);
      const varName = m[2];
      const blockBody = code.slice(blockStart, blockEnd - 1);
      chain.push({ types, varName, blockBody });
      scanPos = blockEnd;
    }

    if (chain.length === 1) {
      const c = chain[0];
      result += `catch (${c.varName}) {${c.blockBody}}`;
    } else {
      result += `catch (__err) {\n`;
      chain.forEach((c, idx) => {
        const prefix = idx === 0 ? 'if' : 'else if';
        const checks = c.types.map(t =>
          (t === 'Exception' || t === 'Throwable')
            ? `(__err instanceof Exception || __err instanceof Error)`
            : `(__err instanceof ${t})`
        ).join(' || ');
        result += `  ${prefix} (${checks}) { let ${c.varName} = __err; ${c.blockBody} }\n`;
      });
      result += `  else { throw __err; }\n}`;
    }

    cursor = scanPos;
  }

  return result;
}

/**
 * Transpile Java statements & expressions inside a method/constructor/main body into JS
 */
function transpileBodyToJS(srcBody, stringLiterals = []) {
  let body = srcBody;

  // Strip annotations like @Override, @SuppressWarnings(...)
  body = body.replace(/@[A-Za-z_][A-Za-z0-9_]*(?:\([^)]*\))?\s*/g, '');

  // Collapse Java single/multiple catch blocks into JS-compatible catch blocks
  body = rewriteJavaCatchBlocks(body);
  body = body.replace(/\.getMessage\s*\(\s*\)/g, '.message');

  // Java char arithmetic: expr - 'a' and (char) ('a' + i)
  body = body.replace(/\(\s*char\s*\)\s*\(\s*__STR_(\d+)__\s*\+\s*([^)]+)\)/g, (m, idx, rest) => {
    const lit = stringLiterals[Number(idx)];
    if (lit && lit.startsWith("'") && lit.length >= 3) {
      return `String.fromCharCode(${lit.charCodeAt(1)} + (${rest}))`;
    }
    return m;
  });
  body = body.replace(/\(\s*char\s*\)\s*\(([^()]+)\)/g, 'String.fromCharCode($1)');
  body = body.replace(/([a-zA-Z0-9_$.]+(?:\([^()]*\)|\[[^[\]]*\])*)\s*-\s*__STR_(\d+)__/g, (m, expr, idx) => {
    const lit = stringLiterals[Number(idx)];
    if (lit && lit.startsWith("'") && lit.length >= 3) {
      return `(String(${expr}).charCodeAt(0) - ${lit.charCodeAt(1)})`;
    }
    return m;
  });

  // Java String.length() -> JS .length property
  body = body.replace(/\.length\s*\(\s*\)/g, '.length');

  // Strip local variable 'final' modifier and access modifiers
  body = body.replace(/\bfinal\s+/g, '');
  body = body.replace(/\b(?:public|private|protected)\s+/g, '');

  // Collect declared double/float variables
  const floatVars = new Set();
  const floatDeclRegex = /\b(?:double|float)\s+([^;{}]+)(?=[;)])/g;
  let fMatch;
  while ((fMatch = floatDeclRegex.exec(body)) !== null) {
    const parts = splitTopLevelCommas(fMatch[1]);
    for (const part of parts) {
      const vm = part.trim().match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)/);
      if (vm) floatVars.add(vm[1]);
    }
  }

  // Collect declared integer variables (int, long, short, byte)
  const intVars = new Set();
  const intDeclRegex = /\b(?:int|long|short|byte)\s+([^;{}]+)(?=[;)])/g;
  let iMatch;
  while ((iMatch = intDeclRegex.exec(body)) !== null) {
    const parts = splitTopLevelCommas(iMatch[1]);
    for (const part of parts) {
      const vm = part.trim().match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)/);
      if (vm) intVars.add(vm[1]);
    }
  }

  // Helper to check if an expression snippet involves floats/doubles
  const hasFloat = (str) => {
    if (/\d+\.\d+|\.\d+/.test(str)) return true;
    if (/\b(?:double|float|nextDouble|nextFloat|Number|Math\.PI|Math\.E|Math\.sqrt|Math\.pow|Math\.sin|Math\.cos|Math\.tan|Math\.log)\b/.test(str)) return true;
    for (const fv of floatVars) {
      if (new RegExp(`\\b${fv}\\b`).test(str)) return true;
    }
    return false;
  };

  // Type casts:
  // (double) / (float) -> Number(expr)
  body = body.replace(/\((?:double|float)\)\s*([a-zA-Z0-9_$.]+(?:\[[^\]]+\])?)/g, 'Number($1)');
  body = body.replace(/\((?:double|float)\)\s*\(([^()]+)\)/g, 'Number($1)');
  // (int) / (long) / (short) / (byte) -> Math.trunc(expr)
  body = body.replace(/\((?:int|long|short|byte)\)\s*([a-zA-Z0-9_$.]+(?:\[[^\]]+\])?)/g, 'Math.trunc($1)');
  body = body.replace(/\((?:int|long|short|byte)\)\s*\(([^()]+)\)/g, 'Math.trunc($1)');
  // Reference/Object casts like (Dog) a, (String) obj, (Shape) x -> strip cast
  body = body.replace(/(?<!\b(?:if|while|for|switch|catch)\s*)(?<![a-zA-Z0-9_$])\(([A-Z][a-zA-Z0-9_$]*(?:\s*\[\s*\])*)\)\s*(?=[a-zA-Z_$(\d])/g, '');

  // Compound assignment /=
  body = body.replace(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\/=\s*([^;\n]+)/g, (match, v, expr) => {
    if (floatVars.has(v) || hasFloat(expr)) {
      return `${v} /= (${expr})`;
    }
    return `${v} = Math.trunc(${v} / (${expr}))`;
  });

  // Atomic operand term: parenthesized expr, identifier with optional .prop / [idx], or numeric literal (int or float)
  const TERM = '(?:\\([^()]+\\)|[a-zA-Z_$][a-zA-Z0-9_$]*(?:\\.[a-zA-Z_$][a-zA-Z0-9_$]*|\\[[^\\]]+\\])*|\\d+(?:\\.\\d+)?|\\.\\d+)';

  // Multiplication chain before division: e.g. price * 20 / arr.length
  body = body.replace(new RegExp(`(?<![.*\\/%\\w$]\\s*)((?:${TERM})(?:\\s*[*]\\s*(?:${TERM}))+)\\s*\\/\\s*(${TERM})`, 'g'), (match, leftChain, right) => {
    if (hasFloat(leftChain) || hasFloat(right)) return match;
    return `Math.trunc((${leftChain}) / ${right})`;
  });

  // Java integer division between two terms: e.g. 10 / 3, sum / arr.length
  body = body.replace(new RegExp(`(?<![.*\\/%\\w$]\\s*)(${TERM})\\s*\\/\\s*(${TERM})`, 'g'), (match, left, right) => {
    if (hasFloat(left) || hasFloat(right)) return match;
    return `Math.trunc(${left} / ${right})`;
  });

  // Force integer variable initializations to Math.trunc (supports comma-separated declarations: int a = 1, b = 2;)
  body = body.replace(/\b(?:int|long|short|byte)\s+([^;{}]+);/g, (match, declList) => {
    if (/^\s*$/.test(declList) || /\bnew\s+|\{/.test(declList)) {
      // Wait: if e.g. int[] or array literal, skip here and let array rules handle it
      if (/\[|\{/.test(declList) && !/\[[^\]]+\]/.test(declList)) return match;
    }
    const parts = splitTopLevelCommas(declList);
    const out = [];
    for (const part of parts) {
      const m = part.trim().match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)(?:\s*=\s*([\s\S]+))?$/);
      if (!m) return match;
      const v = m[1];
      const expr = m[2];
      if (expr === undefined) {
        out.push(v);
      } else if (/^\s*(?:new\s+|\[|Math\.trunc)/.test(expr)) {
        out.push(`${v} = ${expr}`);
      } else {
        out.push(`${v} = Math.trunc(${expr})`);
      }
    }
    return `let ${out.join(', ')};`;
  });

  // Force subsequent assignments to integer variables to Math.trunc (strictly = and NOT ==, ===, +=, etc.)
  for (const iv of intVars) {
    const assignRegex = new RegExp(`(?<![a-zA-Z0-9_$.])(${iv})\\s*=(?!=)\\s*([^;]+);`, 'g');
    body = body.replace(assignRegex, (match, v, expr) => {
      if (/^\s*(?:Math\.trunc|new\s+|\[)/.test(expr)) return match;
      return `${v} = Math.trunc(${expr});`;
    });
  }

  const TYPE = '(?:int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\\s*<[^>]*>)?';

  // Enhanced for-each loop: for (Type item : collection) -> for (let item of collection)
  body = body.replace(
    new RegExp(`\\bfor\\s*\\(\\s*${TYPE}(?:\\s*\\[\\s*\\])*\\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*:\\s*([^)]+)\\)`, 'g'),
    'for (let $1 of $2)'
  );

  // 2D Arrays: int[][] arr = new int[rows][cols]; or int arr[][] = new int[rows][cols];
  body = body.replace(
    new RegExp(`\\b${TYPE}\\s*(?:\\[\\s*\\]){2}\\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*=\\s*new\\s+${TYPE}\\s*\\[([^\\]]+)\\]\\s*\\[([^\\]]+)\\];?`, 'g'),
    'let $1 = Array.from({ length: $2 }, () => new Array($3).fill(0));'
  );
  body = body.replace(
    new RegExp(`\\b${TYPE}\\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*(?:\\[\\s*\\]){2}\\s*=\\s*new\\s+${TYPE}\\s*\\[([^\\]]+)\\]\\s*\\[([^\\]]+)\\];?`, 'g'),
    'let $1 = Array.from({ length: $2 }, () => new Array($3).fill(0));'
  );
  // standalone new TYPE[r][c]
  body = body.replace(
    new RegExp(`\\bnew\\s+${TYPE}\\s*\\[([^\\]]+)\\]\\s*\\[([^\\]]+)\\]`, 'g'),
    'Array.from({ length: $1 }, () => new Array($2).fill(0))'
  );

  // Jagged 2D Arrays: int[][] arr = new int[r][];
  body = body.replace(
    new RegExp(`\\b${TYPE}\\s*(?:\\[\\s*\\]){2}\\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*=\\s*new\\s+${TYPE}\\s*\\[([^\\]]+)\\]\\s*\\[\\s*\\];?`, 'g'),
    'let $1 = Array.from({ length: $2 }, () => []);'
  );

  // 1D Arrays: int[] arr = new int[5]; or int arr[] = new int[5];
  body = body.replace(
    new RegExp(`\\b${TYPE}\\s*\\[\\s*\\]\\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*=\\s*new\\s+${TYPE}\\s*\\[([^\\]]+)\\];?`, 'g'),
    'let $1 = new Array($2).fill(0);'
  );
  body = body.replace(
    new RegExp(`\\b${TYPE}\\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*\\[\\s*\\]\\s*=\\s*new\\s+${TYPE}\\s*\\[([^\\]]+)\\];?`, 'g'),
    'let $1 = new Array($2).fill(0);'
  );
  // standalone new TYPE[n]
  body = body.replace(
    new RegExp(`\\bnew\\s+${TYPE}\\s*\\[([^\\]]+)\\]`, 'g'),
    'new Array($1).fill(0)'
  );

  // Array literals: int[][] arr = {{1, 2}, {3, 4}}; or Shape[] shapes = new Shape[] { ... };
  body = body.replace(
    new RegExp(`\\b${TYPE}\\s*(?:\\[\\s*\\])+\\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*=\\s*(?:new\\s+${TYPE}\\s*(?:\\[\\s*\\])+\\s*)?(\\{[^;]*\\});?`, 'g'),
    (match, varName, literal) => {
      const converted = literal.replace(/\{/g, '[').replace(/\}/g, ']');
      return `let ${varName} = ${converted};`;
    }
  );

  // Array declarations without immediate assignment: int[][] arr; or int[] arr;
  body = body.replace(
    new RegExp(`\\b${TYPE}\\s*(?:\\[\\s*\\])+\\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*;`, 'g'),
    'let $1;'
  );

  // Scanner instantiation before generic let conversion:
  body = body.replace(
    /\b(?:Scanner\s+)?([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*new\s+Scanner\s*\([^)]*\);?/g,
    'let $1 = new Scanner(stdinInput);'
  );

  // Transform remaining Java primitive types and object types to let
  body = body.replace(
    /(?<!\blet\s+)\b(?:int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+(?=[a-zA-Z_$])/g,
    'let '
  );

  // String equals:
  body = body.replace(/([a-zA-Z0-9_$.()[\]]+)\.equals\(([^)]+)\)/g, '($1 === $2)');
  body = body.replace(/([a-zA-Z0-9_$.()[\]]+)\.equalsIgnoreCase\(([^)]+)\)/g, '(String($1).toLowerCase() === String($2).toLowerCase())');

  return body;
}

/**
 * Topologically sort classes so parents/interfaces are emitted before children
 */
function sortClassesByHierarchy(classList) {
  const byName = new Map(classList.map(c => [c.className, c]));
  const visited = new Set();
  const visiting = new Set();
  const sorted = [];

  function visit(cls) {
    if (!cls || visited.has(cls.className) || visiting.has(cls.className)) return;
    visiting.add(cls.className);
    if (cls.parentClass && byName.has(cls.parentClass)) {
      visit(byName.get(cls.parentClass));
    }
    for (const iface of cls.interfaces || []) {
      if (byName.has(iface)) {
        visit(byName.get(iface));
      }
    }
    visiting.delete(cls.className);
    visited.add(cls.className);
    sorted.push(cls);
  }

  for (const cls of classList) {
    visit(cls);
  }
  return sorted;
}

/**
 * Transpile standard Java main() & OOP hierarchy into runnable modern JavaScript
 */
function transpileJavaToJS(javaCode) {
  // 1. Remove comments
  let code = javaCode
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  // 2. Shelter string literals from modifications early
  const stringLiterals = [];
  code = code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, (m) => {
    const placeholder = `__STR_${stringLiterals.length}__`;
    stringLiterals.push(m);
    return placeholder;
  });

  // Strip package/import statements
  code = code.replace(/^\s*(?:package|import)\s+[^;]+;\s*$/gm, '');

  // Strip @Annotations early so class/method regexes match cleanly
  code = code.replace(/@[A-Za-z_][A-Za-z0-9_]*(?:\([^)]*\))?\s*/g, '');

  // 3. Extract all top-level classes & interfaces via balanced braces
  const classHeaderRegex = /(?:(?:public|private|protected|abstract|final|static)\s+)*(class|interface)\s+([A-Za-z_$][A-Za-z0-9_$]*)(?:\s+extends\s+([A-Za-z_$][A-Za-z0-9_$]*(?:\s*,\s*[A-Za-z_$][A-Za-z0-9_$]*)*))?(?:\s+implements\s+([^{]+))?\s*\{/g;
  let match;
  const classes = [];

  while ((match = classHeaderRegex.exec(code)) !== null) {
    const kind = match[1];
    const className = match[2];
    const rawExtends = match[3] ? match[3].split(',').map(s => s.trim()).filter(Boolean) : [];
    const rawImplements = match[4] ? match[4].split(',').map(s => s.trim()).filter(Boolean) : [];
    const parentClass = kind === 'class' ? (rawExtends[0] || null) : null;
    const interfaces = kind === 'interface' ? rawExtends : rawImplements;

    const startIndex = match.index;
    const bodyStartIndex = classHeaderRegex.lastIndex;
    const endIndex = extractBalancedEnd(code, bodyStartIndex);
    // Advance regex past this class body so nested brace blocks don't confuse outer extraction
    classHeaderRegex.lastIndex = endIndex;

    const classBody = code.slice(bodyStartIndex, endIndex - 1);
    classes.push({
      kind,
      className,
      parentClass,
      interfaces,
      startIndex,
      endIndex,
      classBody,
      hasMain: /(?:(?:public|private|protected|static|final)\s+)*void\s+main\s*\([^)]*\)\s*\{/.test(classBody)
    });
  }

  let transpiledClassesCode = '';
  let body = code;
  let hasTranspiledMain = false;

  if (classes.length > 0) {
    const mainClass = classes.find(c => c.hasMain);
    const otherClasses = sortClassesByHierarchy(classes.filter(c => c !== mainClass));

    // Track fields and instance methods across class hierarchy for inherited member resolution
    const classMetaMap = new Map();

    const getInheritedFields = (className) => {
      const result = new Map(); // fieldName -> { fieldName, isStatic, ownerClass, initVal }
      const chain = [];
      let cur = className;
      const seen = new Set();
      while (cur && !seen.has(cur)) {
        seen.add(cur);
        const meta = classMetaMap.get(cur);
        if (!meta) break;
        chain.unshift(meta);
        cur = meta.parentClass;
      }
      for (const meta of chain) {
        for (const f of meta.ownFields) {
          result.set(f.fieldName, { ...f, ownerClass: meta.className });
        }
      }
      return result;
    };

    const getAncestorFieldNames = (parentClass) => {
      const names = new Set();
      let cur = parentClass;
      const seen = new Set();
      while (cur && !seen.has(cur)) {
        seen.add(cur);
        const meta = classMetaMap.get(cur);
        if (!meta) break;
        for (const f of meta.ownFields) {
          if (!f.isStatic) names.add(f.fieldName);
        }
        cur = meta.parentClass;
      }
      return names;
    };

    const getInheritedInstanceMethods = (className) => {
      const names = new Set();
      let cur = className;
      const seen = new Set();
      while (cur && !seen.has(cur)) {
        seen.add(cur);
        const meta = classMetaMap.get(cur);
        if (!meta) break;
        for (const m of meta.instanceMethods) names.add(m);
        cur = meta.parentClass;
      }
      return names;
    };

    // Transpile all domain/helper classes & interfaces to modern ES6 classes
    for (const cls of otherClasses) {
      let cBody = cls.classBody;

      // Strip abstract / interface signature-only methods ending in ';'
      cBody = cBody.replace(
        /(?:(?:public|private|protected|abstract|default|static|final|synchronized)\s+)*(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+[a-zA-Z_$][a-zA-Z0-9_$]*\s*\([^)]*\)\s*;/g,
        ''
      );

      // Parse depth-0 fields ONLY (never match local variables inside methods/constructors!)
      const depthOneBlocks = findDepthOneBlocks(cBody);
      const ancestorFields = getAncestorFieldNames(cls.parentClass);
      const ownFields = [];
      const shadowedFields = [];

      const fieldDeclRegex = /(?:(?:public|private|protected|static|final|transient|volatile)\s+)*(?:(int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*)\s+([a-zA-Z_$][a-zA-Z0-9_$]*(?:\s*=\s*[^,;{}]+)?(?:\s*,\s*[a-zA-Z_$][a-zA-Z0-9_$]*(?:\s*=\s*[^,;{}]+)?)*)\s*;/g;

      let fMatch;
      const fieldEdits = [];
      while ((fMatch = fieldDeclRegex.exec(cBody)) !== null) {
        if (isInsideRanges(fMatch.index, depthOneBlocks)) continue;
        const fullText = fMatch[0];
        const fieldType = fMatch[1];
        const declList = fMatch[2];
        const modPrefix = fullText.slice(0, fullText.indexOf(fieldType));
        const isStatic = cls.kind === 'interface' || /\bstatic\b/.test(modPrefix);

        const parts = splitTopLevelCommas(declList);
        const jsDeclarations = [];
        for (const part of parts) {
          const trimmed = part.trim();
          const vm = trimmed.match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)(?:\s*=\s*([\s\S]*))?$/);
          if (vm) {
            const fieldName = vm[1];
            const rawInit = vm[2];
            const initVal = rawInit !== undefined ? rawInit.trim() : defaultJavaValueForType(fieldType);
            ownFields.push({ fieldName, isStatic, initVal, fieldType });
            if (!isStatic && cls.parentClass && ancestorFields.has(fieldName)) {
              shadowedFields.push({ fieldName, initVal });
            } else {
              jsDeclarations.push(`${isStatic ? 'static ' : ''}${fieldName} = ${initVal};`);
            }
          }
        }
        fieldEdits.push({
          start: fMatch.index,
          end: fMatch.index + fullText.length,
          replacement: jsDeclarations.join('\n')
        });
      }

      for (let i = fieldEdits.length - 1; i >= 0; i--) {
        const ed = fieldEdits[i];
        cBody = cBody.slice(0, ed.start) + ed.replacement + cBody.slice(ed.end);
      }

      // 1. Identify all constructors in this class (Supports Constructor Overloading & Inheritance)
      const ctorHeaderRegex = new RegExp(`(?:(?:public|private|protected)\\s+)?\\b${cls.className}\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
      const ctors = [];
      let ctorMatch;
      while ((ctorMatch = ctorHeaderRegex.exec(cBody)) !== null) {
        const fullMatch = ctorMatch[0];
        const rawParams = ctorMatch[1];
        const paramList = rawParams.trim() ? rawParams.split(',').map(p => {
          const parts = p.trim().split(/\s+/);
          const type = parts.slice(0, -1).join(' ');
          const name = parts[parts.length - 1];
          return { type, name };
        }) : [];
        ctors.push({ fullMatch, rawParams, paramList });
      }

      const shadowInitCode = shadowedFields
        .map(sf => `this.__super_${sf.fieldName} = this.${sf.fieldName}; this.${sf.fieldName} = ${sf.initVal};`)
        .join(' ');

      let ctorDispatcher = '';
      if (ctors.length === 0 && shadowedFields.length > 0) {
        ctorDispatcher = `\n  constructor(...__args) {\n    super(...__args);\n    ${shadowInitCode}\n  }\n`;
      } else if (ctors.length === 1) {
        const cleanParams = ctors[0].rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+/g, '');
        const ctorIdx = cBody.indexOf(ctors[0].fullMatch);
        const ctorBodyStart = ctorIdx + ctors[0].fullMatch.length;
        const ctorEnd = extractBalancedEnd(cBody, ctorBodyStart);
        let ctorInner = cBody.slice(ctorBodyStart, ctorEnd - 1);

        if (cls.parentClass) {
          const superMatch = ctorInner.match(/(?<![.\w$])super\s*\([^;]*\)\s*;/);
          if (superMatch) {
            if (shadowInitCode) {
              ctorInner = ctorInner.replace(superMatch[0], `${superMatch[0]} ${shadowInitCode}`);
            }
          } else {
            ctorInner = ` super(); ${shadowInitCode}${ctorInner}`;
          }
        }
        cBody = cBody.slice(0, ctorIdx) + `constructor(${cleanParams}) {` + ctorInner + cBody.slice(ctorEnd - 1);
      } else if (ctors.length > 1) {
        const extractedSupers = [];
        for (let i = 0; i < ctors.length; i++) {
          const ctor = ctors[i];
          const cleanParams = ctor.rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+/g, '');
          const ctorIdx = cBody.indexOf(ctor.fullMatch);
          const ctorBodyStart = ctorIdx + ctor.fullMatch.length;
          const ctorEnd = extractBalancedEnd(cBody, ctorBodyStart);
          let ctorInner = cBody.slice(ctorBodyStart, ctorEnd - 1);

          let superCallForDispatcher = cls.parentClass ? 'super()' : '';
          if (cls.parentClass) {
            const sm = ctorInner.match(/^\s*super\s*\(([^)]*)\)\s*;/);
            if (sm) {
              let sArgs = sm[1];
              ctor.paramList.forEach((p, idx) => {
                sArgs = sArgs.replace(new RegExp(`\\b${p.name}\\b`, 'g'), `__args[${idx}]`);
              });
              superCallForDispatcher = `super(${sArgs})`;
              ctorInner = ctorInner.slice(sm[0].length);
            }
          }
          extractedSupers.push(superCallForDispatcher);
          cBody = cBody.slice(0, ctorIdx) + `__ctor_${i}(${cleanParams}) {` + ctorInner + cBody.slice(ctorEnd - 1);
        }

        // Support constructor chaining this(...) inside constructors
        cBody = cBody.replace(/(?<!\w)this\s*\(([^)]*)\);/g, 'this.__init($1);');

        ctorDispatcher = `\n  constructor(...__args) {\n`;
        if (cls.parentClass) {
          for (let i = 0; i < ctors.length; i++) {
            const ctor = ctors[i];
            let cond = `__args.length === ${ctor.paramList.length}`;
            if (ctor.paramList.length > 0) {
              const checks = [];
              ctor.paramList.forEach((p, idx) => {
                if (p.type === 'String') checks.push(`typeof __args[${idx}] === 'string'`);
                else if (p.type === 'boolean') checks.push(`typeof __args[${idx}] === 'boolean'`);
                else if (['int', 'double', 'float', 'long', 'short', 'byte'].includes(p.type)) checks.push(`typeof __args[${idx}] === 'number'`);
              });
              if (checks.length > 0) cond += ` && ${checks.join(' && ')}`;
            }
            ctorDispatcher += `    if (${cond}) { ${extractedSupers[i]}; ${shadowInitCode} this.__ctor_${i}(...__args); return; }\n`;
          }
          ctorDispatcher += `    ${extractedSupers[0] || 'super()'}; ${shadowInitCode} this.__ctor_0(...__args);\n  }\n`;
        } else {
          ctorDispatcher += `    this.__init(...__args);\n  }\n`;
        }

        ctorDispatcher += `\n  __init(...__args) {\n`;
        for (let i = 0; i < ctors.length; i++) {
          const ctor = ctors[i];
          let cond = `__args.length === ${ctor.paramList.length}`;
          if (ctor.paramList.length > 0) {
            const checks = [];
            ctor.paramList.forEach((p, idx) => {
              if (p.type === 'String') checks.push(`typeof __args[${idx}] === 'string'`);
              else if (p.type === 'boolean') checks.push(`typeof __args[${idx}] === 'boolean'`);
              else if (['int', 'double', 'float', 'long', 'short', 'byte'].includes(p.type)) checks.push(`typeof __args[${idx}] === 'number'`);
            });
            if (checks.length > 0) cond += ` && ${checks.join(' && ')}`;
          }
          ctorDispatcher += `    if (${cond}) { this.__ctor_${i}(...__args); return; }\n`;
        }
        ctorDispatcher += `    this.__ctor_0(...__args);\n  }\n`;
      }

      // 2. Identify all methods in this class (supports static, final, abstract, default, synchronized, throws)
      const methodRegex = /((?:(?:public|private|protected|static|final|abstract|synchronized|default)\s+)*)(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(([^)]*)\)(?:\s*throws\s+[A-Za-z0-9_$,.\s]+)?\s*\{/g;
      const classMethods = [];
      let methMatch;
      const methBlocks = findDepthOneBlocks(cBody);
      while ((methMatch = methodRegex.exec(cBody)) !== null) {
        if (isInsideRanges(methMatch.index, methBlocks)) continue;
        const fullMatch = methMatch[0];
        const modifiers = methMatch[1] || '';
        const isStatic = /\bstatic\b/.test(modifiers);
        const staticPart = isStatic ? 'static ' : '';
        const fnName = methMatch[2];
        const rawParams = methMatch[3];
        if (fnName === cls.className || fnName === 'constructor') continue;
        const paramList = rawParams.trim() ? rawParams.split(',').map(p => {
          const parts = p.trim().split(/\s+/);
          const type = parts.slice(0, -1).join(' ');
          const name = parts[parts.length - 1];
          return { type, name };
        }) : [];
        classMethods.push({ fullMatch, staticPart, isStatic, fnName, rawParams, paramList });
      }

      const methodCounts = {};
      for (const m of classMethods) {
        methodCounts[m.fnName] = (methodCounts[m.fnName] || 0) + 1;
      }

      const methodDispatchers = [];
      const classOverloadTrackers = {};

      for (const item of classMethods) {
        const { fullMatch, staticPart, fnName, paramList, rawParams } = item;
        const cleanParams = rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+/g, '');
        if (methodCounts[fnName] > 1) {
          const idx = classOverloadTrackers[fnName] || 0;
          classOverloadTrackers[fnName] = idx + 1;
          const internalName = `__ovld_${fnName}_${idx}`;
          cBody = cBody.replace(fullMatch, `${staticPart}${internalName}(${cleanParams}) {`);
          let d = methodDispatchers.find(x => x.fnName === fnName);
          if (!d) {
            d = { fnName, staticPart, overloads: [] };
            methodDispatchers.push(d);
          }
          d.overloads.push({
            internalName,
            paramTypes: paramList.map(p => p.type),
            arity: paramList.length
          });
        } else {
          cBody = cBody.replace(fullMatch, `${staticPart}${fnName}(${cleanParams}) {`);
        }
      }

      let methodsDispatcherCode = '';
      for (const d of methodDispatchers) {
        const { fnName, staticPart, overloads } = d;
        methodsDispatcherCode += `\n  ${staticPart}${fnName}(...__args) {\n`;
        for (const ov of overloads) {
          let cond = `__args.length === ${ov.arity}`;
          if (ov.paramTypes.length > 0) {
            const checks = [];
            ov.paramTypes.forEach((t, idx) => {
              if (t === 'String') checks.push(`typeof __args[${idx}] === 'string'`);
              else if (t === 'boolean') checks.push(`typeof __args[${idx}] === 'boolean'`);
              else if (['int', 'double', 'float', 'long', 'short', 'byte'].includes(t)) checks.push(`typeof __args[${idx}] === 'number'`);
            });
            if (checks.length > 0) cond += ` && ${checks.join(' && ')}`;
          }
          methodsDispatcherCode += `    if (${cond}) return this.${ov.internalName}(...__args);\n`;
        }
        methodsDispatcherCode += `    return this.${overloads[0].internalName}(...__args);\n  }\n`;
      }

      // Register metadata for this class so subclasses can see inherited fields & methods
      classMetaMap.set(cls.className, {
        className: cls.className,
        parentClass: cls.parentClass,
        ownFields,
        instanceMethods: classMethods.filter(m => !m.isStatic).map(m => m.fnName)
      });

      const allAccessibleFields = getInheritedFields(cls.className);
      const allInstanceMethods = getInheritedInstanceMethods(cls.className);

      // 3. Qualify unqualified own & inherited fields/methods + transpile statements inside methods/constructors
      const knownNames = [
        'constructor',
        ...ctors.map((_, i) => `__ctor_${i}`),
        ...classMethods.map(m => (methodCounts[m.fnName] > 1 ? null : m.fnName)).filter(Boolean),
        ...Object.keys(classOverloadTrackers).flatMap(fn =>
          Array.from({ length: classOverloadTrackers[fn] }, (_, i) => `__ovld_${fn}_${i}`)
        )
      ];

      if (knownNames.length > 0) {
        const fnBlockRegex = new RegExp(`(?<!\\.)\\b(${knownNames.join('|')})\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
        let fnMatch;
        const fnSpans = [];
        const fnDepthBlocks = findDepthOneBlocks(cBody);
        while ((fnMatch = fnBlockRegex.exec(cBody)) !== null) {
          // Match only declarations that start a depth-1 block
          const openBracePos = fnBlockRegex.lastIndex - 1;
          if (!fnDepthBlocks.some(b => b.start === openBracePos)) continue;
          const fnName = fnMatch[1];
          const params = fnMatch[2].split(',').map(p => p.trim()).filter(Boolean);
          const fnBodyStart = fnBlockRegex.lastIndex;
          const fnEnd = extractBalancedEnd(cBody, fnBodyStart);
          fnSpans.push({ fnName, params, fnBodyStart, fnEnd, fnBody: cBody.slice(fnBodyStart, fnEnd - 1) });
        }

        for (let k = fnSpans.length - 1; k >= 0; k--) {
          const span = fnSpans[k];
          let fnInner = span.fnBody;
          const localVars = collectLocalVarNames(fnInner);

          // Rewrite super.field (not super.method()) when shadowed
          for (const sf of shadowedFields) {
            fnInner = fnInner.replace(
              new RegExp(`(?<![a-zA-Z0-9_$.])\\bsuper\\.${sf.fieldName}\\b(?!\\s*\\()`, 'g'),
              `this.__super_${sf.fieldName}`
            );
          }

          // Qualify unqualified field accesses (own + inherited), skipping params and local vars
          for (const [fieldName, fMeta] of allAccessibleFields.entries()) {
            if (!span.params.includes(fieldName) && !localVars.has(fieldName)) {
              const prefix = fMeta.isStatic ? `${fMeta.ownerClass}.` : 'this.';
              const re = new RegExp(`(?<![a-zA-Z0-9_$.])\\b${fieldName}\\b(?![a-zA-Z0-9_$]|\\s*\\()`, 'g');
              fnInner = fnInner.replace(re, `${prefix}${fieldName}`);
            }
          }

          // Qualify unqualified sibling/inherited instance method calls like isValid() -> this.isValid()
          for (const mName of allInstanceMethods) {
            if (!span.params.includes(mName) && !localVars.has(mName)) {
              const re = new RegExp(`(?<!\\bnew\\s+)(?<![a-zA-Z0-9_$.])\\b${mName}\\b(?=\\s*\\()`, 'g');
              fnInner = fnInner.replace(re, `this.${mName}`);
            }
          }

          // Transpile Java statements/expressions inside this class method/constructor!
          fnInner = transpileBodyToJS(fnInner, stringLiterals);

          cBody = cBody.slice(0, span.fnBodyStart) + fnInner + cBody.slice(span.fnEnd - 1);
        }
      }

      // Append dispatchers to class body
      cBody += ctorDispatcher + methodsDispatcherCode;
      if (cls.kind === 'interface') {
        cBody += `\n  static [Symbol.hasInstance](inst) { return !!(inst && inst.__implements_${cls.className}); }\n`;
      }

      const extendsClause = cls.parentClass ? ` extends ${cls.parentClass}` : '';
      transpiledClassesCode += `class ${cls.className}${extendsClause} {${cBody}}\n\n`;

      // Copy any Java 8+ interface default methods & instanceof tags onto implementing class/sub-interface prototype
      if (cls.interfaces && cls.interfaces.length > 0) {
        const validIfaces = cls.interfaces.filter(name => classMetaMap.has(name));
        if (validIfaces.length > 0) {
          transpiledClassesCode += `for (const __iface of [${validIfaces.join(', ')}]) {\n  ${cls.className}.prototype['__implements_' + __iface.name] = true;\n  for (const __k of Object.getOwnPropertyNames(__iface.prototype)) {\n    if (__k.startsWith('__implements_')) ${cls.className}.prototype[__k] = true;\n    else if (__k !== 'constructor' && !Object.prototype.hasOwnProperty.call(${cls.className}.prototype, __k)) {\n      ${cls.className}.prototype[__k] = __iface.prototype[__k];\n    }\n  }\n}\n\n`;
        }
      }
    }

    if (mainClass) {
      body = mainClass.classBody;
      const methodRegex = /(?:(?:public|private|protected|static|final|abstract|synchronized)\s+)*(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(([^)]*)\)(?:\s*throws\s+[A-Za-z0-9_$,.\s]+)?\s*\{/g;
      const methods = [];
      let m;
      const mainBlocks = findDepthOneBlocks(body);
      while ((m = methodRegex.exec(body)) !== null) {
        if (isInsideRanges(m.index, mainBlocks)) continue;
        const fnName = m[1];
        const rawParams = m[2];
        const fullMatch = m[0];
        const paramList = rawParams.trim() ? rawParams.split(',').map(p => {
          const parts = p.trim().split(/\s+/);
          const type = parts.slice(0, -1).join(' ');
          const name = parts[parts.length - 1];
          return { type, name };
        }) : [];
        methods.push({ fullMatch, fnName, paramList, rawParams });
      }

      const counts = {};
      for (const item of methods) {
        counts[item.fnName] = (counts[item.fnName] || 0) + 1;
      }

      const dispatchers = [];
      const overloadTrackers = {};

      for (const item of methods) {
        const { fullMatch, fnName, paramList, rawParams } = item;
        const cleanParams = rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_$]*)(?:\s*<[^>]*>)?(?:\s*\[\s*\])*\s+/g, '');
        if (counts[fnName] > 1 && fnName !== 'main') {
          const idx = overloadTrackers[fnName] || 0;
          overloadTrackers[fnName] = idx + 1;
          const internalName = `__ovld_${fnName}_${idx}`;
          body = body.replace(fullMatch, `function ${internalName}(${cleanParams}) {`);
          let d = dispatchers.find(x => x.fnName === fnName);
          if (!d) {
            d = { fnName, overloads: [] };
            dispatchers.push(d);
          }
          d.overloads.push({
            internalName,
            paramTypes: paramList.map(p => p.type),
            arity: paramList.length
          });
        } else {
          body = body.replace(fullMatch, `function ${fnName}(${cleanParams}) {`);
        }
      }

      for (const d of dispatchers) {
        const { fnName, overloads } = d;
        let dispatcherCode = `\nfunction ${fnName}(...__args) {\n`;
        for (const ov of overloads) {
          if (ov.paramTypes.length === 1 && (ov.paramTypes[0] === 'String' || ov.paramTypes[0] === 'boolean')) {
            const typeCheck = ov.paramTypes[0] === 'String' ? `typeof __args[0] === 'string'` : `typeof __args[0] === 'boolean'`;
            dispatcherCode += `  if (__args.length === ${ov.arity} && ${typeCheck}) return ${ov.internalName}(...__args);\n`;
          } else {
            dispatcherCode += `  if (__args.length === ${ov.arity}) return ${ov.internalName}(...__args);\n`;
          }
        }
        dispatcherCode += `  return ${overloads[0].internalName}(...__args);\n}\n`;
        body += dispatcherCode;
      }

      hasTranspiledMain = true;
    }
  } else {
    const hasMain = /(?:(?:public|private|protected|static|final)\s+)*void\s+main\s*\([^)]*\)\s*\{/.test(code);
    if (hasMain) {
      const mainMatch = code.match(/(?:(?:public|private|protected|static|final)\s+)*void\s+main\s*\([^)]*\)\s*\{([\s\S]*)\}/);
      if (mainMatch) {
        body = mainMatch[1];
        hasTranspiledMain = true;
      }
    }
  }

  // Transpile main class body / statements
  body = transpileBodyToJS(body, stringLiterals);

  let fullCode = transpiledClassesCode + body;

  // Restore string literals
  fullCode = fullCode.replace(/__STR_(\d+)__/g, (_, idx) => stringLiterals[Number(idx)]);

  if (hasTranspiledMain) {
    fullCode += '\nif (typeof main === "function") { main([]); }\n';
  }

  return fullCode;
}

/**
 * Execute Java code in the browser with given standard input
 * Returns { success: boolean, output: string, error?: string }
 */
export function executeJavaProgram(javaCode, stdinInput = '') {
  if (!javaCode || !javaCode.trim()) {
    return {
      success: false,
      output: '',
      error: 'Code canvas is empty. Write your Java program first!'
    };
  }

  // Capture stdout
  const outputLines = [];
  let currentLine = '';

  // Helper for Java string formatting (printf and String.format)
  const formatJavaString = (formatStr, ...args) => {
    let i = 0;
    return String(formatStr).replace(/%([0-9.]*)?([dfsnc%])/g, (match, spec, type) => {
      if (type === 'n') return '\n';
      if (type === '%') return '%';
      const arg = args[i++];
      if (arg === undefined) return match;
      if (type === 'f') {
        const precision = spec && spec.includes('.') ? parseInt(spec.split('.')[1], 10) : 6;
        return Number(arg).toFixed(precision);
      }
      if (type === 'd') {
        return Math.trunc(Number(arg));
      }
      if (type === 's') {
        return String(arg);
      }
      if (type === 'c') {
        return String(arg).charAt(0);
      }
      return String(arg);
    });
  };

  if (!String.format) {
    String.format = formatJavaString;
  }

  const System = {
    out: {
      print: (...args) => {
        const text = args.map(a => (a === null ? 'null' : String(a))).join('');
        const parts = (currentLine + text).split('\n');
        for (let j = 0; j < parts.length - 1; j++) {
          outputLines.push(parts[j]);
        }
        currentLine = parts[parts.length - 1];
      },
      println: (...args) => {
        const text = args.length === 0 ? '' : args.map(a => (a === null ? 'null' : String(a))).join('');
        currentLine += text;
        outputLines.push(currentLine);
        currentLine = '';
      },
      printf: (formatStr, ...args) => {
        const formatted = formatJavaString(formatStr, ...args);
        const parts = (currentLine + formatted).split('\n');
        for (let j = 0; j < parts.length - 1; j++) {
          outputLines.push(parts[j]);
        }
        currentLine = parts[parts.length - 1];
      }
    }
  };

  const Character = {
    isLetter: (c) => typeof c === 'string' && /^[a-zA-Z]$/.test(c),
    isDigit: (c) => typeof c === 'string' && /^[0-9]$/.test(c),
    isWhitespace: (c) => typeof c === 'string' && /^\s$/.test(c),
    toLowerCase: (c) => (typeof c === 'string' ? c.toLowerCase() : c),
    toUpperCase: (c) => (typeof c === 'string' ? c.toUpperCase() : c)
  };

  const Integer = {
    MIN_VALUE: -2147483648,
    MAX_VALUE: 2147483647,
    parseInt: (s, radix = 10) => parseInt(s, radix),
    valueOf: (v) => Math.trunc(Number(v)),
    toString: (n, radix = 10) => Math.trunc(Number(n)).toString(radix),
    max: (a, b) => Math.max(a, b),
    min: (a, b) => Math.min(a, b)
  };

  const Double = {
    MAX_VALUE: Number.MAX_VALUE,
    MIN_VALUE: Number.MIN_VALUE,
    parseDouble: (s) => parseFloat(s),
    valueOf: (v) => Number(v),
    toString: (n) => String(n)
  };

  class Exception extends Error {
    constructor(msg = '') { super(msg); this.name = this.constructor.name; }
  }
  class RuntimeException extends Exception {}
  class ArithmeticException extends RuntimeException {}
  class ArrayIndexOutOfBoundsException extends RuntimeException {}
  class IllegalArgumentException extends RuntimeException {}
  class NullPointerException extends RuntimeException {}

  class StringBuilder {
    constructor(init = '') { this._buf = String(init); }
    append(val) { this._buf += String(val); return this; }
    reverse() { this._buf = this._buf.split('').reverse().join(''); return this; }
    get length() { return this._buf.length; }
    charAt(i) { return this._buf.charAt(i); }
    toString() { return this._buf; }
  }

  try {
    const jsCode = transpileJavaToJS(javaCode);

    // Create execution scope with safely sandboxed runner
    const runner = new Function(
      'System',
      'Scanner',
      'Character',
      'Integer',
      'Double',
      'Exception',
      'RuntimeException',
      'ArithmeticException',
      'ArrayIndexOutOfBoundsException',
      'IllegalArgumentException',
      'NullPointerException',
      'StringBuilder',
      'Math',
      'stdinInput',
      `
      "use strict";
      try {
        ${jsCode}
      } catch (e) {
        throw e;
      }
    `
    );

    runner(
      System,
      MockScanner,
      Character,
      Integer,
      Double,
      Exception,
      RuntimeException,
      ArithmeticException,
      ArrayIndexOutOfBoundsException,
      IllegalArgumentException,
      NullPointerException,
      StringBuilder,
      Math,
      stdinInput
    );

    if (currentLine.length > 0) {
      outputLines.push(currentLine);
    }

    const finalOutput = outputLines.join('\n');

    return {
      success: true,
      output: finalOutput || '(Program finished with 0 output statements)'
    };
  } catch (err) {
    return {
      success: false,
      output: '',
      error: `Runtime Exception: ${err.message}`
    };
  }
}
