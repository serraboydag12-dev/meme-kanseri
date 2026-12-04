const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const progressRange = document.querySelector("#progressRange");
const progressValue = document.querySelector("#progressValue");
const assay = document.querySelector("#assay");
const simulationNote = document.querySelector("#simulationNote");
const resetSimulation = document.querySelector("#resetSimulation");

function updateSimulation() {
  if (!progressRange || !assay || !progressValue) return;

  const progress = Number(progressRange.value);
  const gapWidth = 48 * (1 - progress / 100);
  const halfField = (100 - gapWidth) / 2;

  assay.querySelector(".left-field").style.width = halfField + "%";
  assay.querySelector(".right-field").style.width = halfField + "%";
  assay.querySelector(".gap-zone").style.width = gapWidth + "%";
  progressValue.value = progress + "%";
  progressValue.textContent = progress + "%";

  if (simulationNote) {
    if (progress === 0) {
      simulationNote.textContent = "Başlangıç: Hücre tabakaları arasında belirgin bir boşluk bulunuyor.";
    } else if (progress < 35) {
      simulationNote.textContent = "İlk aşama: Hücre kenarları boşluğa doğru ilerlemeye başlıyor.";
    } else if (progress < 75) {
      simulationNote.textContent = "Orta aşama: Modelde hücrelerin kapladığı alan artıyor; boşluk daralıyor.";
    } else if (progress < 100) {
      simulationNote.textContent = "İleri aşama: Simülasyondaki boşluk büyük ölçüde daralmış durumda.";
    } else {
      simulationNote.textContent = "Model sonucu: Görselleştirmedeki boşluk kapanmış durumda. Bu, gerçek deney sonucu veya biyolojik ölçüm değildir.";
    }
  }
}

if (progressRange) {
  progressRange.addEventListener("input", updateSimulation);
  updateSimulation();
}

if (resetSimulation && progressRange) {
  resetSimulation.addEventListener("click", () => {
    progressRange.value = "0";
    updateSimulation();
  });
}

const year = document.querySelector("#currentYear");
if (year) year.textContent = new Date().getFullYear();
const quizOptions = document.querySelectorAll(".quiz-option");
const quizFeedback = document.querySelector("#quizFeedback");
const quizReset = document.querySelector("#quizReset");
quizOptions.forEach((option) => {
  option.addEventListener("click", () => {
    quizOptions.forEach((item) => item.classList.remove("correct", "incorrect"));
    const correct = option.dataset.correct === "true";
    option.classList.add(correct ? "correct" : "incorrect");
    if (quizFeedback) {
      quizFeedback.textContent = correct
        ? "Doğru! Yeni bir kitle farklı nedenlerden kaynaklanabilir; nedeninin anlaşılması için sağlık profesyonelinin değerlendirmesi gerekir."
        : "Bu seçenek doğru değil. Belirtiler tek başına tanı koydurmaz; yeni bir değişiklik sağlık profesyonelince değerlendirilmelidir.";
    }
  });
});
if (quizReset) {
  quizReset.addEventListener("click", () => {
    quizOptions.forEach((item) => item.classList.remove("correct", "incorrect"));
    if (quizFeedback) quizFeedback.textContent = "Bir seçeneğe tıkla; açıklaması burada görünecek.";
  });
}
