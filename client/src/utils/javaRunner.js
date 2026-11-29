// Interactive In-Browser Java Execution Engine & Compiler Simulator
// Transpiles and executes Core Java 17 programs (Scanner I/O, System.out, types, math, loops, logic)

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

/**
 * Transpile standard Java main() body into runnable modern JavaScript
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

  // 3. Extract all classes via balanced braces
  const classHeaderRegex = /(?:public\s+|private\s+|protected\s+)?class\s+([A-Za-z_$][A-Za-z0-9_$]*)(?:\s+extends\s+[A-Za-z_$][A-Za-z0-9_$]*)?(?:\s+implements\s+[^{]+)?\s*\{/g;
  let match;
  const classes = [];

  while ((match = classHeaderRegex.exec(code)) !== null) {
    const className = match[1];
    const startIndex = match.index;
    const bodyStartIndex = classHeaderRegex.lastIndex;
    let depth = 1;
    let i = bodyStartIndex;
    while (i < code.length && depth > 0) {
      if (code[i] === '{') depth++;
      else if (code[i] === '}') depth--;
      i++;
    }
    const endIndex = i;
    const classBody = code.slice(bodyStartIndex, endIndex - 1);
    classes.push({
      className,
      startIndex,
      endIndex,
      classBody,
      hasMain: /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?void\s+main\s*\([^)]*\)\s*\{/.test(classBody)
    });
  }

  let transpiledClassesCode = '';
  let body = code;
  let hasTranspiledMain = false;

  if (classes.length > 0) {
    const mainClass = classes.find(c => c.hasMain);
    const otherClasses = classes.filter(c => c !== mainClass);

    // Transpile all domain/helper classes to modern ES6 classes
    for (const cls of otherClasses) {
      let cBody = cls.classBody;

      // Collect field names (supports multiple fields: int length, width; or int a = 1, b = 2;)
      const fields = [];
      const fieldDeclRegex = /(?:public\s+|private\s+|protected\s+)?(static\s+)?\b(?:int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+([a-zA-Z_$][a-zA-Z0-9_$]*(?:\s*=\s*[^,;]+)?(?:\s*,\s*[a-zA-Z_$][a-zA-Z0-9_$]*(?:\s*=\s*[^,;]+)?)*)\s*;/g;
      cBody = cBody.replace(fieldDeclRegex, (m, staticPart, declList) => {
        const parts = declList.split(',');
        const jsDeclarations = [];
        for (const part of parts) {
          const trimmed = part.trim();
          const match = trimmed.match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)(?:\s*=\s*(.*))?$/);
          if (match) {
            const fieldName = match[1];
            const initExpr = match[2];
            fields.push({ fieldName, isStatic: !!staticPart });
            jsDeclarations.push(`${staticPart || ''}${fieldName}${initExpr !== undefined ? ' = ' + initExpr : ''};`);
          }
        }
        return jsDeclarations.join('\n');
      });

      // 1. Identify all constructors in this class (Supports Constructor Overloading)
      const ctorHeaderRegex = new RegExp(`(?:public\\s+|private\\s+|protected\\s+)?\\b${cls.className}\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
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

      let ctorDispatcher = '';
      if (ctors.length === 1) {
        const cleanParams = ctors[0].rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+/g, '');
        cBody = cBody.replace(ctors[0].fullMatch, `constructor(${cleanParams}) {`);
      } else if (ctors.length > 1) {
        for (let i = 0; i < ctors.length; i++) {
          const ctor = ctors[i];
          const cleanParams = ctor.rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+/g, '');
          cBody = cBody.replace(ctor.fullMatch, `__ctor_${i}(${cleanParams}) {`);
        }

        // Support constructor chaining this(...) inside constructors
        cBody = cBody.replace(/(?<!\w)this\s*\(([^)]*)\);/g, 'this.__init($1);');

        ctorDispatcher = `\n  constructor(...__args) {\n    this.__init(...__args);\n  }\n\n  __init(...__args) {\n`;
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

      // 2. Identify all methods in this class (Supports Method Overloading inside domain classes)
      const methodRegex = /(?:public\s+|private\s+|protected\s+)?(static\s+)?(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(([^)]*)\)\s*\{/g;
      const classMethods = [];
      let methMatch;
      while ((methMatch = methodRegex.exec(cBody)) !== null) {
        const fullMatch = methMatch[0];
        const staticPart = methMatch[1] || '';
        const fnName = methMatch[2];
        const rawParams = methMatch[3];
        if (fnName === cls.className) continue;
        const paramList = rawParams.trim() ? rawParams.split(',').map(p => {
          const parts = p.trim().split(/\s+/);
          const type = parts.slice(0, -1).join(' ');
          const name = parts[parts.length - 1];
          return { type, name };
        }) : [];
        classMethods.push({ fullMatch, staticPart, fnName, rawParams, paramList });
      }

      const methodCounts = {};
      for (const m of classMethods) {
        methodCounts[m.fnName] = (methodCounts[m.fnName] || 0) + 1;
      }

      const methodDispatchers = [];
      const classOverloadTrackers = {};

      for (const item of classMethods) {
        const { fullMatch, staticPart, fnName, paramList, rawParams } = item;
        const cleanParams = rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+/g, '');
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

      // 3. Qualify unqualified instance fields in methods and constructors (strictly excluding if/while/for control flow)
      const knownNames = [
        'constructor',
        ...ctors.map((_, i) => `__ctor_${i}`),
        ...classMethods.map(m => (methodCounts[m.fnName] > 1 ? null : m.fnName)).filter(Boolean),
        ...Object.keys(classOverloadTrackers).flatMap(fn =>
          Array.from({ length: classOverloadTrackers[fn] }, (_, i) => `__ovld_${fn}_${i}`)
        )
      ];

      if (knownNames.length > 0) {
        const fnBlockRegex = new RegExp(`\\b(${knownNames.join('|')})\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
        let fnMatch;
        const fnSpans = [];
        while ((fnMatch = fnBlockRegex.exec(cBody)) !== null) {
          const fnName = fnMatch[1];
          const params = fnMatch[2].split(',').map(p => p.trim()).filter(Boolean);
          const fnBodyStart = fnBlockRegex.lastIndex;
          let depth = 1;
          let j = fnBodyStart;
          while (j < cBody.length && depth > 0) {
            if (cBody[j] === '{') depth++;
            else if (cBody[j] === '}') depth--;
            j++;
          }
          fnSpans.push({ fnName, params, fnBodyStart, fnEnd: j, fnBody: cBody.slice(fnBodyStart, j - 1) });
        }

        for (let k = fnSpans.length - 1; k >= 0; k--) {
          const span = fnSpans[k];
          let fnInner = span.fnBody;
          for (const { fieldName, isStatic } of fields) {
            if (!span.params.includes(fieldName)) {
              const prefix = isStatic ? `${cls.className}.` : 'this.';
              const re = new RegExp(`(?<![a-zA-Z0-9_$.])\\b${fieldName}\\b(?![a-zA-Z0-9_$])`, 'g');
              fnInner = fnInner.replace(re, `${prefix}${fieldName}`);
            }
          }
          cBody = cBody.slice(0, span.fnBodyStart) + fnInner + cBody.slice(span.fnEnd - 1);
        }
      }

      // Append dispatchers to class body
      cBody += ctorDispatcher + methodsDispatcherCode;

      transpiledClassesCode += `class ${cls.className} {${cBody}}\n\n`;
    }

    if (mainClass) {
      body = mainClass.classBody;
      const methodRegex = /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(([^)]*)\)\s*\{/g;
      const methods = [];
      let m;
      while ((m = methodRegex.exec(body)) !== null) {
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
        const cleanParams = rawParams.replace(/\b(?:void|int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+/g, '');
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
    const hasMain = /(?:public\s+|private\s+|protected\s+)?(?:static\s+)?void\s+main\s*\([^)]*\)\s*\{/.test(code);
    if (hasMain) {
      const mainMatch = code.match(/(?:public\s+|private\s+|protected\s+)?(?:static\s+)?void\s+main\s*\([^)]*\)\s*\{([\s\S]*)\}/);
      if (mainMatch) {
        body = mainMatch[1];
        hasTranspiledMain = true;
      }
    }
  }

  // 4. Collect declared double/float variables
  const floatVars = new Set();
  const floatDeclRegex = /\b(?:double|float)\s+([^;(){]+)[;)]/g;
  let fMatch;
  while ((fMatch = floatDeclRegex.exec(body)) !== null) {
    const declList = fMatch[1];
    const parts = declList.split(',');
    for (const part of parts) {
      const vm = part.trim().match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)/);
      if (vm) floatVars.add(vm[1]);
    }
  }

  // Helper to check if an expression snippet involves floats/doubles
  const hasFloat = (str) => {
    if (/\d+\.\d+|\.\d+/.test(str)) return true;
    if (/\b(?:double|float|nextDouble|nextFloat|Number)\b/.test(str)) return true;
    for (const fv of floatVars) {
      if (new RegExp(`\\b${fv}\\b`).test(str)) return true;
    }
    return false;
  };

  // 5. Type casts: (double) expr -> Number(expr), (int) expr -> Math.trunc(expr)
  body = body.replace(/\(double\)\s*([a-zA-Z0-9_$.]+(?:\[[^\]]+\])?)/g, 'Number($1)');
  body = body.replace(/\(double\)\s*\(([^)]+)\)/g, 'Number($1)');
  body = body.replace(/\(int\)\s*([a-zA-Z0-9_$.]+(?:\[[^\]]+\])?)/g, 'Math.trunc($1)');
  body = body.replace(/\(int\)\s*\(([^)]+)\)/g, 'Math.trunc($1)');

  // 6. Compound assignment /=
  // e.g. "n /= 10;" -> "n = Math.trunc(n / 10);"
  body = body.replace(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\/=\s*([^;\n]+)/g, (match, v, expr) => {
    if (floatVars.has(v) || hasFloat(expr)) {
      return `${v} /= (${expr})`;
    }
    return `${v} = Math.trunc(${v} / (${expr}))`;
  });

  // 7. Atomic operand term: parenthesized expr, identifier with optional .prop / [idx], or integer literal
  const TERM = '(?:\\([^()]+\\)|[a-zA-Z_$][a-zA-Z0-9_$]*(?:\\.[a-zA-Z_$][a-zA-Z0-9_$]*|\\[[^\\]]+\\])*|\\d+)';

  // 8. Multiplication chain before division: e.g. price * 20 / arr.length or a * b * c / d
  body = body.replace(new RegExp(`(?<![.*\\/%\\w$]\\s*)((?:${TERM})(?:\\s*[*]\\s*(?:${TERM}))+)\\s*\\/\\s*(${TERM})`, 'g'), (match, leftChain, right) => {
    if (hasFloat(leftChain) || hasFloat(right)) return match;
    return `Math.trunc((${leftChain}) / ${right})`;
  });

  // 9. Java integer division between two terms: e.g. sum / arr.length, a / b, n / 10, arr[i] / 2
  body = body.replace(new RegExp(`(?<![.*\\/%\\w$]\\s*)(${TERM})\\s*\\/\\s*(${TERM})`, 'g'), (match, left, right) => {
    if (hasFloat(left) || hasFloat(right)) return match;
    return `Math.trunc(${left} / ${right})`;
  });

  // 10. Collect declared integer variables (int, long, short, byte) to enforce Java integer semantics
  const intVars = new Set();
  const intDeclRegex = /\b(?:int|long|short|byte)\s+([^;(){]+)[;)]/g;
  let iMatch;
  while ((iMatch = intDeclRegex.exec(body)) !== null) {
    const declList = iMatch[1];
    const parts = declList.split(',');
    for (const part of parts) {
      const vm = part.trim().match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)/);
      if (vm) intVars.add(vm[1]);
    }
  }

  // Force integer variable initializations to Math.trunc if assigned a value (e.g. int average = sum/arr.length;)
  body = body.replace(/\b(?:int|long|short|byte)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*([^;]+);/g, (match, v, expr) => {
    if (/^\s*(?:new\s+|\[)/.test(expr)) return match;
    return `let ${v} = Math.trunc(${expr});`;
  });

  // Force subsequent assignments to integer variables to Math.trunc
  for (const iv of intVars) {
    const assignRegex = new RegExp(`(?<![a-zA-Z0-9_$.])(${iv})\\s*=\\s*([^;]+);`, 'g');
    body = body.replace(assignRegex, (match, v, expr) => {
      if (/^\s*(?:Math\.trunc|new\s+|\[)/.test(expr)) return match;
      return `${v} = Math.trunc(${expr});`;
    });
  }

  const TYPE = '(?:int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)';

  // 11. 2D Arrays: int[][] arr = new int[rows][cols]; or int arr[][] = new int[rows][cols];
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

  // Array literals: int[][] arr = {{1, 2}, {3, 4}}; or int[] arr = {1, 2, 3}; or int[] arr = new int[]{1, 2, 3};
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
    /(?<!\blet\s+)\b(?:int|double|float|long|short|byte|boolean|String|char|[A-Z][a-zA-Z0-9_]*)(?:\s*\[\s*\])*\s+(?=[a-zA-Z_$])/g,
    'let '
  );

  // Strip remaining access modifiers (public, private, protected)
  body = body.replace(/\b(?:public|private|protected)\s+/g, '');
  transpiledClassesCode = transpiledClassesCode.replace(/\b(?:public|private|protected)\s+/g, '');

  // String equals:
  body = body.replace(/([a-zA-Z0-9_$.()]+)\.equals\(([^)]+)\)/g, '($1 === $2)');
  body = body.replace(/([a-zA-Z0-9_$.()]+)\.equalsIgnoreCase\(([^)]+)\)/g, '(String($1).toLowerCase() === String($2).toLowerCase())');

  let fullCode = transpiledClassesCode + body;

  // 10. Restore string literals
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

  try {
    const jsCode = transpileJavaToJS(javaCode);

    // Create execution scope with safely sandboxed runner
    const runner = new Function(
      'System',
      'Scanner',
      'Character',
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

    runner(System, MockScanner, Character, Math, stdinInput);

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
