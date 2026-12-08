/* ==========================================
   프로필 진행률 요소
========================================== */

// 프로필 전체 진행률
const bar1 = document.querySelector(".progress-bar");
const output1 = document.querySelector(".achievement-percent");

const output8 = document.querySelector(".achievement-media-percent");

// 공부
const bar2 = document.querySelector(".progress-bar-one");
const output2 = document.querySelector(".study-percent");

// 업무
const bar3 = document.querySelector(".progress-bar-two");
const output3 = document.querySelector(".work-percent");

// 일상
const bar4 = document.querySelector(".progress-bar-three");
const output4 = document.querySelector(".daily-life-percent");

// 건강
const bar5 = document.querySelector(".progress-bar-four");
const output5 = document.querySelector(".health-percent");

// 기타
const bar6 = document.querySelector(".progress-bar-five");
const output6 = document.querySelector(".others-percent");

// 사이드 프로젝트
const bar7 = document.querySelector(".progress-bar-six");
const output7 = document.querySelector(".side-projects-percent");

/* ==========================================
   공통 함수
========================================== */

function updateProgress(bar, output, percent) {
  if (!bar || !output) return;

  percent = Math.max(0, Math.min(100, percent));

  bar.style.width = `${percent}%`;
  output.textContent = `${percent}%`;

  if (percent === 100) {
    bar.style.backgroundColor = "#BEF264";
    output.style.color = "#BEF264";
  } else {
    bar.style.backgroundColor = "#A78BFA";
    output.style.color = "#A78BFA";
  }
}

function updateCount(element, count) {
  if (element) {
    element.textContent = `${count}개`;
  }
}

/* ==========================================
   카테고리 요소
========================================== */

const categoryNumber = document.querySelector(".category-number");
const completedNumber = document.querySelector(".completed-number");

/* ==========================================
   퀘스트 데이터 가져오기
========================================== */

function getProfileTodos() {
  if (typeof loadVisibleTodos === "function") {
    return loadVisibleTodos();
  }

  console.error("loadVisibleTodos() 함수를 찾을 수 없습니다.");
  return [];
}

/* ==========================================
   카테고리별 진행률 계산
========================================== */

function calculateProgress(todos, category) {
  const categoryTodos = todos.filter((item) => item.category === category);

  const total = categoryTodos.length;

  console.log(total);

  const completed = categoryTodos.filter(
    (item) => item.questStatus === "done",
  ).length;

  const percent = Math.min(100, Math.round((completed / total) * 100));

  return {
    total,
    completed,
    percent,
  };
}

/* ==========================================
   공부 진행률
========================================== */

function updateStudy(todos) {
  const result = calculateProgress(todos, "공부");

  const section = document.querySelector(".study-more");
  const count = document.querySelector(".is-completed");

  if (section) {
    section.style.display = result.total > 0 ? "block" : "none";
  }

  if (count) {
    count.textContent = `완료 ${result.completed} / 전체 ${result.total}`;
  }

  updateProgress(bar2, output2, result.percent);
}

/* ==========================================
   업무 진행률
========================================== */

function updateWork(todos) {
  const result = calculateProgress(todos, "업무");

  const section = document.querySelector(".study-work");
  const count = document.querySelector(".is-completed-two");

  if (section) {
    section.style.display = result.total > 0 ? "block" : "none";
  }

  if (count) {
    count.textContent = `완료 ${result.completed} / 전체 ${result.total}`;
  }

  updateProgress(bar3, output3, result.percent);
}

/* ==========================================
   일상 진행률
========================================== */

function updateDailyLife(todos) {
  const result = calculateProgress(todos, "일상");

  const section = document.querySelector(".daily-life-more");
  const count = document.querySelector(".is-completed-three");

  if (section) {
    section.style.display = result.total > 0 ? "block" : "none";
  }

  if (count) {
    count.textContent = `완료 ${result.completed} / 전체 ${result.total}`;
  }

  updateProgress(bar4, output4, result.percent);
}

/* ==========================================
   건강 진행률
========================================== */

function updateHealth(todos) {
  const result = calculateProgress(todos, "건강");

  const section = document.querySelector(".health-more");
  const count = document.querySelector(".is-completed-four");

  if (section) {
    section.style.display = result.total > 0 ? "block" : "none";
  }

  if (count) {
    count.textContent = `완료 ${result.completed} / 전체 ${result.total}`;
  }

  updateProgress(bar5, output5, result.percent);
}

/* ==========================================
   기타 진행률
========================================== */

function updateOthers(todos) {
  const result = calculateProgress(todos, "기타");

  const section = document.querySelector(".others-more");
  const count = document.querySelector(".is-completed-five");

  if (section) {
    section.style.display = result.total > 0 ? "block" : "none";
  }

  if (count) {
    count.textContent = `완료 ${result.completed} / 전체 ${result.total}`;
  }

  updateProgress(bar6, output6, result.percent);
}

/* ==========================================
   장기 프로젝트 진행률
========================================== */

function updateSideProjects(todos) {
  const result = calculateProgress(todos, "장기 프로젝트");

  const section = document.querySelector(".side-projects-more");
  const count = document.querySelector(".is-completed-six");

  if (section) {
    section.style.display = result.total > 0 ? "block" : "none";
  }

  if (count) {
    count.textContent = `완료 ${result.completed} / 전체 ${result.total}`;
  }

  updateProgress(bar7, output7, result.percent);
}

/* ==========================================
   전체 프로필 진행률
========================================== */
function updateProfileProgress() {
  const todos = getProfileTodos();

  const total_count = Object.keys(todos).length;

  const completed = todos.filter((item) => item.questStatus === "done").length;

  // 전체 달성률
  const percent = Math.min(100, Math.round((completed / total_count) * 100));

  // 전체 진행률
  updateProgress(bar1, output1, percent);
  updateProgress(bar1, output8, percent);

  // 카테고리별 진행률
  updateStudy(todos);
  updateWork(todos);
  updateDailyLife(todos);
  updateHealth(todos);
  updateOthers(todos);
  updateSideProjects(todos);

  // 등록한 카테고리 수
  updateCount(categoryNumber, total_count);

  // 완료된 작업 수
  updateCount(completedNumber, completed);
}

/* ==========================================
   반복 퀘스트 목록
========================================== */

const repeatList = document.getElementById("repeat-list");
const repeatCard = document.getElementById("repeat-card");

function renderRepeatList() {
  if (!repeatList || !repeatCard) return;

  const sources = loadTodos().filter(isRepeatSource);

  repeatList.replaceChildren();

  const empty = document.getElementById("repeat-empty");

  if (empty) {
    empty.hidden = sources.length > 0;
  }

  for (const source of sources) {
    const card = repeatCard.content.firstElementChild.cloneNode(true);

    card.querySelector("h3").textContent = source.title;

    card.querySelector("p").textContent = [
      source.category,
      questDetailRankLabels[source.priority],
      source.endDate,
    ].join(" / ");

    card.querySelector(".stop-btn").addEventListener("click", () => {
      document.getElementById("repeat-stop-name").textContent = source.title;

      repeatDeleteDialog.dataset.questId = source.id;
      repeatDeleteDialog.showModal();
    });

    repeatList.append(card);
  }
}

document.querySelectorAll("[data-open-quest-repeat]").forEach((button) => {
  button.addEventListener("click", renderRepeatList);
});

const repeatStopButton = document.getElementById("repeat-stop");

if (repeatStopButton) {
  repeatStopButton.addEventListener("click", () => {
    stopRepeat(repeatDeleteDialog.dataset.questId);
    repeatDeleteDialog.close();
    renderRepeatList();
    updateProfileProgress();
  });
}

/* ==========================================
   데이터 변경 감지
========================================== */

// 다른 페이지에서 데이터 변경
window.addEventListener("storage", (event) => {
  if (
    event.key === "play-quest-todos" ||
    event.key === QUEST_STORAGE_KEY ||
    event.key === null
  ) {
    updateProfileProgress();

    if (repeatDialog?.open) {
      renderRepeatList();
    }
  }
});

// 페이지에 다시 돌아왔을 때
window.addEventListener("pageshow", () => {
  updateProfileProgress();
});

// 페이지에 포커스가 돌아왔을 때
window.addEventListener("focus", () => {
  updateProfileProgress();
});

// 같은 페이지 내부에서 퀘스트 변경
document.addEventListener("quests:changed", () => {
  updateProfileProgress();
});

/* ==========================================
   최초 실행
========================================== */

updateProfileProgress();
