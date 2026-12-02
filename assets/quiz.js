/* Multiple-choice quiz component.
   Markup:
   <div class="practice quiz" data-correct="2">        <!-- 0-based index of the right option -->
     <p class="label">Question 1</p>
     <p class="prompt">…</p>
     <div class="options"><button class="option">…</button> …</div>
     <div class="why">Explanation shown after answering.</div>
   </div>
   Optional: <span class="score" data-quiz-score></span> anywhere on the page shows a running score.
*/
(function () {
  function init() {
    const quizzes = Array.from(document.querySelectorAll(".quiz"));
    const scoreEls = document.querySelectorAll("[data-quiz-score]");
    let answered = 0, right = 0;
    const updateScore = () => scoreEls.forEach(el => {
      el.textContent = answered ? `${right} / ${answered} correct so far (${quizzes.length} questions)` : `${quizzes.length} questions`;
    });
    quizzes.forEach(q => {
      const correct = Number(q.dataset.correct);
      const options = Array.from(q.querySelectorAll("button.option"));
      const why = q.querySelector(".why");
      options.forEach((btn, i) => {
        btn.type = "button";
        btn.addEventListener("click", () => {
          if (q.classList.contains("answered")) return;
          q.classList.add("answered");
          answered++;
          const ok = i === correct;
          if (ok) right++;
          options.forEach((b, j) => {
            b.disabled = true;
            if (j === correct) b.classList.add("correct");
            else if (j === i) b.classList.add("wrong");
          });
          if (why) {
            const v = document.createElement("span");
            v.className = "verdict " + (ok ? "good" : "bad");
            v.textContent = ok ? "Correct." : "Not quite.";
            why.prepend(v);
          }
          updateScore();
        });
      });
    });
    updateScore();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
