/* Live TypeScript checker component.
   Loads the real TypeScript compiler (5.9.3) from jsDelivr and type-checks code in the browser,
   with `strict: true`, the same mode most React codebases use.

   Markup:
   <div class="practice ts-editor"
        data-mode="fix"                      <!-- "fix": solved when 0 errors and rules pass. "explore": no goal. -->
        data-forbid="any|as"                 <!-- optional: words that may not appear (comments ignored) -->
        data-require="name"                  <!-- optional: regex the solution must match -->
        data-forbid-pattern="[\w)\]]!(?!=)" data-forbid-label="the ! assertion"   <!-- optional: forbidden regex + how to name it -->
        data-goal="Make it compile without any or as.">
     <p class="label">Exercise</p>
     <p class="prompt">…</p>
     <textarea class="code">…starting code…</textarea>
     <div class="hint">Optional hint, revealed by a button.</div>
   </div>

   Add data-tsx to an editor for React code (.tsx, jsx: react-jsx, @types/react 19.2.18; import from "react").

   JS API: await TSCheck.ready (and await TSCheck.loadReact() for tsx); then pass { tsx: true } as the last argument for React code.
     TSCheck.check(code)             → { diagnostics, js }
     TSCheck.typeAt(code, offset)    → { name, type } | null   (what hover shows)
     TSCheck.typeOf(code, name, n=1) → { name, type } | null   (nth identifier with that name)
*/
(function () {
  const TS_VERSION = "5.9.3";
  const CDN = `https://cdn.jsdelivr.net/npm/typescript@${TS_VERSION}/lib/`;
  const ROOT_LIBS = ["es2020", "dom"];
  const FILE = "lesson.ts";
  const TSX_FILE = "lesson.tsx";
  // React types for .tsx editors (data-tsx). Pinned so lessons stay reproducible.
  const REACT_TYPES = "https://cdn.jsdelivr.net/npm/@types/react@19.2.18/";
  const CSSTYPE = "https://cdn.jsdelivr.net/npm/csstype@3.2.3/";

  const libText = new Map();   // "lib.es5.d.ts" -> text
  const libSF = new Map();     // parsed SourceFile cache, parsed once
  const vfs = new Map();       // "/node_modules/…" -> text (React types)
  const vfsSF = new Map();

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
  }

  async function loadLibs() {
    let wave = ROOT_LIBS.map(n => `lib.${n}.d.ts`);
    while (wave.length) {
      const texts = await Promise.all(wave.map(async f => {
        const r = await fetch(CDN + f);
        if (!r.ok) throw new Error(`Could not load ${f} (${r.status})`);
        return [f, await r.text()];
      }));
      const next = new Set();
      for (const [f, t] of texts) {
        libText.set(f, t);
        for (const m of t.matchAll(/\/\/\/\s*<reference\s+lib="([^"]+)"/g)) {
          const dep = `lib.${m[1].toLowerCase()}.d.ts`;
          if (!libText.has(dep)) next.add(dep);
        }
      }
      wave = [...next];
    }
  }

  let options;
  const ready = (async () => {
    if (!window.ts) await loadScript(CDN + "typescript.js");
    await loadLibs();
    options = {
      strict: true,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      lib: ROOT_LIBS.map(n => `lib.${n}.d.ts`),
      noEmitOnError: false,
      removeComments: false,
      newLine: ts.NewLineKind.LineFeed,
    };
  })();

  let reactPromise;
  /** Load @types/react (+ csstype) into the virtual file system, once. */
  function loadReact() {
    return reactPromise ??= ready.then(() => Promise.all([
      [REACT_TYPES + "index.d.ts", "/node_modules/@types/react/index.d.ts"],
      [REACT_TYPES + "global.d.ts", "/node_modules/@types/react/global.d.ts"],
      [REACT_TYPES + "jsx-runtime.d.ts", "/node_modules/@types/react/jsx-runtime.d.ts"],
      [CSSTYPE + "index.d.ts", "/node_modules/csstype/index.d.ts"],
    ].map(async ([url, path]) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`Could not load React types (${r.status})`);
      vfs.set(path, await r.text());
    })));
  }

  function build(code, onWrite, tsx = false) {
    const file = tsx ? TSX_FILE : FILE;
    const opts = tsx
      ? { ...options, jsx: ts.JsxEmit.ReactJSX, moduleResolution: ts.ModuleResolutionKind.Node10, types: [] }
      : options;
    const isLib = n => n.startsWith("/lib/") && libText.has(n.slice(5));
    const host = {
      getSourceFile(name, langVersion) {
        if (name === file) return ts.createSourceFile(file, code, langVersion, true, tsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
        if (vfs.has(name)) {
          if (!vfsSF.has(name)) vfsSF.set(name, ts.createSourceFile(name, vfs.get(name), langVersion, false));
          return vfsSF.get(name);
        }
        const base = name.split("/").pop();
        if (!libText.has(base)) return undefined;
        if (!libSF.has(base)) libSF.set(base, ts.createSourceFile(name, libText.get(base), langVersion, false));
        return libSF.get(base);
      },
      getDefaultLibFileName: () => "/lib/lib.d.ts",
      getDefaultLibLocation: () => "/lib",
      writeFile: (name, text) => { if (onWrite && name.endsWith(".js")) onWrite(text); },
      getCurrentDirectory: () => "/",
      getDirectories: () => [],
      fileExists: n => n === file || vfs.has(n) || isLib(n),
      readFile: n => (n === file ? code : vfs.has(n) ? vfs.get(n) : isLib(n) ? libText.get(n.slice(5)) : undefined),
      directoryExists: d => { const dir = d.replace(/\/$/, "") + "/"; return dir === "/" || dir === "/lib/" || [...vfs.keys()].some(k => k.startsWith(dir)); },
      realpath: n => n,
      getCanonicalFileName: n => n,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => "\n",
    };
    const program = ts.createProgram([file], opts, host);
    const sf = program.getSourceFile(file);
    return { program, sf, file };
  }

  function check(code, { tsx = false } = {}) {
    let js = "";
    const { program, sf, file } = build(code, t => { js = t; }, tsx);
    const diagnostics = ts.getPreEmitDiagnostics(program)
      .filter(d => !d.file || d.file.fileName === file)
      .map(d => {
        const pos = d.file && d.start != null ? d.file.getLineAndCharacterOfPosition(d.start) : { line: 0, character: 0 };
        return {
          line: pos.line + 1, col: pos.character + 1, code: d.code,
          message: ts.flattenDiagnosticMessageText(d.messageText, "\n"),
          error: d.category === ts.DiagnosticCategory.Error,
        };
      });
    program.emit(sf);
    return { diagnostics, js: js.trim() };
  }


  // ---- Type lookups: what the editor shows when you hover ----
  function identifiers(sf) {
    const out = [];
    (function walk(n) { if (ts.isIdentifier(n)) out.push(n); ts.forEachChild(n, walk); })(sf);
    return out;
  }
  function describe(checker, id) {
    const type = checker.getTypeAtLocation(id);
    return { name: id.text, type: checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation) };
  }
  /** Type of the identifier at a character offset (null if the caret isn't on a name). */
  function typeAt(code, pos, { tsx = false } = {}) {
    const { program, sf } = build(code, null, tsx);
    const id = identifiers(sf).find(n => n.getStart(sf) <= pos && pos <= n.getEnd());
    return id ? describe(program.getTypeChecker(), id) : null;
  }
  /** Type of the nth (1-based) identifier called `name`. */
  function typeOf(code, name, occurrence = 1, { tsx = false } = {}) {
    const { program, sf } = build(code, null, tsx);
    const id = identifiers(sf).filter(n => n.text === name)[occurrence - 1];
    return id ? describe(program.getTypeChecker(), id) : null;
  }

  function stripComments(code) {
    return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  }

  function mount(root) {
    const ta = root.querySelector("textarea.code");
    const initial = ta.value.replace(/^\n/, "");
    ta.value = initial;
    ta.spellcheck = false;
    ta.setAttribute("autocapitalize", "off");
    ta.rows = Math.max(5, initial.split("\n").length + 1);
    const mode = root.dataset.mode || "explore";
    const tsx = root.dataset.tsx != null;
    const fileName = tsx ? TSX_FILE : FILE;
    const forbid = root.dataset.forbid ? root.dataset.forbid.split("|").map(w => w.trim()) : [];
    const require = root.dataset.require ? new RegExp(root.dataset.require) : null;
    const forbidPattern = root.dataset.forbidPattern ? new RegExp(root.dataset.forbidPattern) : null;
    const hint = root.querySelector(".hint");

    const status = el("div", "status", "Loading the TypeScript compiler…");
    const probe = el("div", "probe", "Click any name in the code to see its type, like hovering in your editor.");
    const diags = el("ul", "diags");
    const goal = mode === "fix" ? el("div", "goal pending", root.dataset.goal || "Goal: zero errors.") : null;
    const jsLabel = el("p", "label", "The JavaScript that actually runs");
    const jsPre = el("pre"); const jsCode = el("code"); jsPre.appendChild(jsCode);
    const jsOut = el("div", "js-out"); jsOut.append(jsLabel, jsPre);
    const controls = el("div", "controls");
    const btnJs = button("Show emitted JS", () => {
      root.classList.toggle("show-js");
      btnJs.textContent = root.classList.contains("show-js") ? "Hide emitted JS" : "Show emitted JS";
    });
    const btnReset = button("Reset", () => { ta.value = initial; run(); });
    controls.append(btnJs, btnReset);
    if (hint) controls.append(button("Hint", () => root.classList.toggle("show-hint")));
    ta.after(probe, status, diags, ...(goal ? [goal] : []), controls, jsOut);
    if (hint) jsOut.after(hint);

    ta.addEventListener("keydown", e => {
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.setRangeText("  ", s, ta.selectionEnd, "end");
        schedule();
      }
    });
    let t; const schedule = () => { clearTimeout(t); t = setTimeout(run, 250); };
    ta.addEventListener("input", schedule);
    const showType = () => {
      if (!window.ts || !options) return;
      let r = null;
      try { r = typeAt(ta.value, ta.selectionStart, { tsx }); } catch (e) { /* ignore */ }
      if (r) { probe.replaceChildren(el("span", "probe-name", r.name), document.createTextNode(": "), el("span", "probe-type", r.type)); probe.classList.add("on"); }
    };
    ta.addEventListener("click", showType);
    ta.addEventListener("keyup", e => { if (e.key.startsWith("Arrow")) showType(); });

    function run() {
      const code = ta.value;
      let res;
      try { res = check(code, { tsx }); } catch (e) { status.textContent = "Checker crashed: " + e.message; return; }
      const errs = res.diagnostics.filter(d => d.error);
      status.textContent = errs.length
        ? `tsc found ${errs.length} error${errs.length > 1 ? "s" : ""}`
        : "tsc: no errors ✓";
      diags.replaceChildren(...res.diagnostics.map(d => {
        const li = el("li");
        const where = el("span", "where", `${fileName}(${d.line},${d.col}): error TS${d.code}: `);
        li.append(where, document.createTextNode(d.message));
        return li;
      }));
      jsCode.textContent = res.js || "// (nothing emitted)";
      if (goal) {
        const src = stripComments(code);
        const used = forbid.filter(w => new RegExp(`\\b${w}\\b`).test(src));
        if (forbidPattern && forbidPattern.test(src)) used.push(root.dataset.forbidLabel || root.dataset.forbidPattern);
        const missing = require && !require.test(src);
        const solved = errs.length === 0 && !used.length && !missing;
        goal.className = "goal " + (solved ? "solved" : "pending");
        goal.textContent = solved
          ? "Solved: zero errors, fixed properly."
          : used.length ? `Zero errors isn't enough: remove ${used.map(w => w.includes(" ") ? w : "`" + w + "`").join(", ")} and fix the real problem.`
          : (root.dataset.goal || "Goal: zero errors.");
        root.classList.toggle("solved", solved);
      }
    }
    (tsx ? loadReact() : ready).then(run).catch(e => {
      status.textContent = "Couldn't load the TypeScript compiler (are you offline?). " + e.message +
        " You can paste the code into the TS Playground instead: typescriptlang.org/play";
    });
  }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function button(text, onClick) { const b = el("button", null, text); b.type = "button"; b.addEventListener("click", onClick); return b; }

  window.TSCheck = { ready, loadReact, check, typeAt, typeOf };
  function init() { document.querySelectorAll(".ts-editor").forEach(mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
