/* Predict-the-type drill. The learner types the type they think TypeScript infers,
   and the real compiler (via ts-check.js) grades it. Load after ts-check.js.

   Markup:
   <div class="practice type-predict" data-target="title" data-occurrence="1">
     <p class="label">Predict 1</p>
     <pre><code>const title = "Inbox";</code></pre>
     <div class="why">Explanation shown after answering.</div>
   </div>
   data-target:     identifier whose type to predict
   data-occurrence: which occurrence of that name (1-based, default 1)
   data-accept:     optional extra accepted answers, separated by ||
   data-tsx:        React code (.tsx); a "React." prefix in answers is ignored
*/
(function () {
  // Loose comparison: ignore whitespace, ; and , separators, quote style, a "React." prefix,
  // Array<T> vs T[], function parameter names, and the order of a top-level union.
  function norm(t) {
    let s = t.trim().replace(/'/g, '"').replace(/\s+/g, "").replace(/\bReact\./g, "");
    const isFunction = s.includes("=>");
    if (isFunction) s = s.replace(/([(,])[A-Za-z_$][\w$]*\??:/g, "$1");
    s = s.replace(/[;,]/g, "").replace(/^Array<(.+)>$/, "$1[]");
    return isFunction ? s : unionParts(s).sort().join("|");
  }
  function unionParts(s) {
    const parts = [""]; let depth = 0;
    for (const ch of s) {
      if ("<({[".includes(ch)) depth++;
      else if (">)}]".includes(ch)) depth--;
      if (ch === "|" && depth === 0) parts.push(""); else parts[parts.length - 1] += ch;
    }
    return parts;
  }

  function mount(root) {
    const code = root.querySelector("pre code").textContent;
    const target = root.dataset.target;
    const occurrence = Number(root.dataset.occurrence || 1);
    const accept = (root.dataset.accept || "").split("||").map(a => a.trim()).filter(Boolean);
    const why = root.querySelector(".why");

    const row = document.createElement("div"); row.className = "row";
    const lbl = document.createElement("label");
    lbl.innerHTML = `Type of <code class="tp-target"></code> is`;
    lbl.querySelector("code").textContent = target;
    const input = document.createElement("input");
    input.placeholder = "type your prediction…"; input.spellcheck = false; input.autocomplete = "off";
    input.setAttribute("aria-label", `Predicted type of ${target}`);
    const check = btn("Check"), giveUp = btn("Show me");
    row.append(lbl, input, check, giveUp);
    const result = document.createElement("div"); result.className = "result";
    root.querySelector("pre").after(row, result);
    if (why) result.append(why);

    let actual = null;
    const tsx = root.dataset.tsx != null;
    (tsx ? TSCheck.loadReact() : TSCheck.ready).then(() => { actual = TSCheck.typeOf(code, target, occurrence, { tsx }); })
      .catch(() => { result.textContent = "Couldn't load the compiler, so this drill can't be graded."; root.classList.add("done"); });

    function finish(guess) {
      if (!actual || root.classList.contains("done")) return;
      const ok = guess != null && [actual.type, ...accept].some(a => norm(a) === norm(guess));
      root.classList.add("done", ok ? "right" : "wrong");
      input.disabled = check.disabled = giveUp.disabled = true;
      const head = document.createElement("p");
      head.innerHTML = `<span class="verdict ${ok ? "good" : "bad"}">${ok ? "Correct." : guess == null ? "Here it is." : "Not quite."}</span> The compiler says: `;
      const a = document.createElement("code"); a.className = "actual";
      a.textContent = `${target}: ${actual.type}`;
      head.append(a);
      result.prepend(head);
      document.dispatchEvent(new CustomEvent("practice:answered", { detail: { ok } }));
    }
    check.addEventListener("click", () => input.value.trim() && finish(input.value));
    input.addEventListener("keydown", e => { if (e.key === "Enter" && input.value.trim()) finish(input.value); });
    giveUp.addEventListener("click", () => finish(null));
  }
  function btn(text) { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = text; return b; }

  function init() { document.querySelectorAll(".type-predict").forEach(mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
