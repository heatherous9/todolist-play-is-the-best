const bar = document.querySelector(".progress__bar");
const percentText = document.querySelector(".progress-percent");

function updateProgress(percent) {
  bar.style.width = `${percent}%`;
  percentText.textContent = `${percent}%`;
}

updateProgress(60); /* 메인페이지: 나의 퀘스트 + 칸반보드  */

/* ---------- 공통 ---------- */
function getElementById(elementId) {
  return document.getElementById(elementId);
}

function setElementText(element, text) {
  if (element) {
    element.textContent = text;
  }
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const today = formatDate(new Date());

function escapeHtml(text) {
  const specialChars = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return String(text).replace(/[&<>"']/g, function (character) {
    return specialChars[character];
  });
}

function formatShortDate(dateString) {
  return dateString.slice(5).replace("-", "."); // 2026-12-02 -> 12.02
}

const PRIORITY = { S: "높음", A: "보통", B: "낮음" };

const GRADE_BY_PRIORITY = { high: "S", medium: "A", normal: "A", low: "B" };
const STATUS_ALIAS = {
  todo: "todo",
  inProgress: "doing",
  doing: "doing",
  done: "done",
};

const statusTabs = document.querySelector(".main-status-tabs");
if (statusTabs) {
  statusTabs.addEventListener("click", function (event) {
    const selectedTab = event.target.closest(".main-status-tab");
    if (!selectedTab) return;

    document.querySelectorAll(".main-status-tab").forEach(function (tabItem) {
      tabItem.classList.toggle("is-active", tabItem === selectedTab);
    });

    document.querySelectorAll(".column").forEach(function (columnItem) {
      columnItem.classList.toggle(
        "is-active",
        columnItem.classList.contains(
          `main-column-${selectedTab.dataset.status}`,
        ),
      );
    });
  });
}

/* ---------- 임시 데이터 (나중에 실제 데이터로 교체) ---------- */
function createQuestData(
  id,
  status,
  grade,
  category,
  title,
  description,
  repeat = false,
) {
  return {
    id: id,
    title: title,
    desc: description,
    grade: grade,
    priority: PRIORITY[grade],
    category: category,
    due: today,
    created: today,
    status: status,
    repeat: repeat,
  };
}

const LONG_TITLE = "자바스크립트 비동기 개념 정리자바스크립트 비동기 개념 정리";
const SAMPLE_TASK = [
  "포트폴리오 레퍼런스 수집",
  "좋은 사례 3개를 찾아 저장하기",
];
const SAMPLE_STUDY = [
  "자바스크립트 비동기 개념 정리",
  "Promise와 async/await 예제를 정리해요.",
];

const quests = [
  createQuestData(
    1,
    "todo",
    "S",
    "공부",
    LONG_TITLE,
    "Promise와 async/await 예제를 정리해요.Promise와 async/await 예제를 정리해요.",
  ),
  createQuestData(2, "todo", "B", "업무", SAMPLE_TASK[0], SAMPLE_TASK[1]),
  createQuestData(3, "todo", "B", "업무", SAMPLE_TASK[0], SAMPLE_TASK[1]),
  createQuestData(4, "todo", "B", "업무", SAMPLE_TASK[0], SAMPLE_TASK[1]),
  createQuestData(5, "doing", "S", "공부", SAMPLE_STUDY[0], SAMPLE_STUDY[1]),
  createQuestData(6, "doing", "A", "건강", SAMPLE_TASK[0], SAMPLE_TASK[1]),
  createQuestData(7, "doing", "B", "업무", SAMPLE_TASK[0], SAMPLE_TASK[1]),
  createQuestData(8, "doing", "B", "업무", SAMPLE_TASK[0], SAMPLE_TASK[1]),
  createQuestData(
    9,
    "done",
    "S",
    "공부",
    SAMPLE_STUDY[0],
    SAMPLE_STUDY[1],
    true,
  ),
  createQuestData(
    10,
    "done",
    "A",
    "건강",
    SAMPLE_TASK[0],
    SAMPLE_TASK[1],
    true,
  ),
  createQuestData(
    11,
    "done",
    "B",
    "업무",
    SAMPLE_TASK[0],
    SAMPLE_TASK[1],
    true,
  ),
  createQuestData(12, "done", "B", "업무", SAMPLE_TASK[0], SAMPLE_TASK[1]),
];

/* ---------- 요소 찾기 (HTML의 class / id 그대로) ---------- */
const lists = {
  todo: getElementById("mainListTodo"),
  doing: getElementById("mainListDoing"),
  done: getElementById("mainListDone"),
};

const counts = {
  todo: getElementById("mainCountTodo"),
  doing: getElementById("mainCountDoing"),
  done: getElementById("mainCountDone"),
};

const tabCounts = {
  todo: getElementById("mainTabCountTodo"),
  doing: getElementById("mainTabCountDoing"),
  done: getElementById("mainTabCountDone"),
}; // 모바일 탭 (없으면 null)

/* ---------- 카드 ---------- */
function getStrokeAttributes(color) {
  return `fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
}

const ICON_DOTS = `<svg width="24" height="24" viewBox="0 0 24 24" fill="#A1A1B5"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>`;
const ICON_CAL = `<svg viewBox="0 0 14 14" ${getStrokeAttributes("#A1A1B5")}><path d="M4 1v2.5M10 1v2.5M1 5.5h12M1 2.5h12v10H1z"/></svg>`;
const ICON_PREV = `<svg width="15" height="15" viewBox="0 0 15 15" ${getStrokeAttributes("#A1A1B5")}><path d="M9 3.5L5 7.5l4 4"/></svg>`;
const ICON_NEXT = `<svg width="15" height="15" viewBox="0 0 15 15" ${getStrokeAttributes("#A1A1B5")}><path d="M6 3.5l4 4-4 4"/></svg>`;
const ICON_REPEAT = `<svg viewBox="0 0 15 15" ${getStrokeAttributes("#A78BFA")}><path d="M2 6.5V5a2 2 0 0 1 2-2h7.5M9.5 1l2 2-2 2M13 8.5V10a2 2 0 0 1-2 2H3.5M5.5 14l-2-2 2-2"/></svg>`;

function createCard(quest) {
  const dueDateHtml = `<span class="mainpage-card-date">${ICON_CAL}${formatShortDate(quest.due)}</span>`;
  const createdDateHtml = `<span class="mainpage-card-date">등록 ${formatShortDate(quest.created)}</span>`;
  const datesHtml =
    quest.status === "done"
      ? createdDateHtml + dueDateHtml
      : dueDateHtml + createdDateHtml; // 시안: 완료 컬럼은 등록일이 앞
  const repeatHtml = quest.repeat
    ? `<span class="mainpage-card-repeat">${ICON_REPEAT}</span>`
    : "";
  const prevButtonHtml = `<button type="button" class="mainpage-card-move" data-move="prev" aria-label="이전 단계로">${ICON_PREV}</button>`;
  const nextButtonHtml = `<button type="button" class="mainpage-card-move" data-move="next" aria-label="다음 단계로">${ICON_NEXT}</button>`;

  let moveButtonsHtml = "";
  if (quest.status === "todo") {
    moveButtonsHtml = nextButtonHtml;
  } else if (quest.status === "doing") {
    moveButtonsHtml = prevButtonHtml + nextButtonHtml;
  } else {
    moveButtonsHtml = prevButtonHtml;
  }

  return `
    <li class="mainpage-card" data-id="${quest.id}">
      <div class="mainpage-card-top">
        <div class="mainpage-card-tags">
          <span class="mainpage-badge mainpage-badge-${quest.grade.toLowerCase()}">${quest.grade}등급 · ${quest.priority}</span>
          <span class="mainpage-badge">${escapeHtml(quest.category)}</span>
        </div>
        <button type="button" class="mainpage-card-menu" aria-label="더보기">${ICON_DOTS}</button>
      </div>
      <div class="mainpage-card-text">
        <h4 class="mainpage-card-title">${escapeHtml(quest.title)}</h4>
        <p class="mainpage-card-desc">${escapeHtml(quest.desc)}</p>
      </div>
      <div class="mainpage-card-bottom">
        ${datesHtml}${repeatHtml}
        <div class="mainpage-card-moves">${moveButtonsHtml}</div>
      </div>
    </li>`;
}

function render() {
  Object.keys(lists).forEach(function (status) {
    const items = quests.filter(function (quest) {
      return quest.status === status;
    });
    lists[status].innerHTML = items.map(createCard).join("");
    setElementText(counts[status], items.length);
    setElementText(tabCounts[status], items.length);
  });
  setElementText(getElementById("mainTotalCount"), `전체 ${quests.length}개`);
  setElementText(getElementById("mainResultCount"), quests.length); // 검색·필터 기능이 생기기 전까지는 전체 개수
}

/* ---------- 동작 ---------- */

// 카드 이동 버튼: < 이전 컬럼, > 다음 컬럼
document
  .querySelector(".main-kanbanboard")
  .addEventListener("click", function (event) {
    const moveButton = event.target.closest(".mainpage-card-move");
    if (!moveButton) return;
    const cardElement = moveButton.closest(".mainpage-card");
    const targetQuest = quests.find(function (quest) {
      return String(quest.id) === cardElement.dataset.id;
    });
    const statusOrder = ["todo", "doing", "done"];
    const directionOffset = moveButton.dataset.move === "next" ? 1 : -1;
    const nextStatus =
      statusOrder[statusOrder.indexOf(targetQuest.status) + directionOffset];
    if (nextStatus) {
      targetQuest.status = nextStatus;
      render();
    }
  });
const rewardForm = document.getElementById("quest-reward-form");
const rewardInput = document.getElementById("quest-reward-name");
const heroRewardText = document.getElementById("hero-reward-text");
const rewardEditDialog = rewardForm.closest("dialog");
const savedReward = loadReward();
heroRewardText.textContent = savedReward;

// 해금 보상 설정 저장
rewardForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const reward = rewardInput.value.trim();

  // 공백만 있으면 리턴
  if (!reward) {
    alert("해금 보상을 입력해 주세요.");
    rewardInput.focus();
    return;
  }
  saveReward(reward);
  heroRewardText.textContent = reward;
  rewardEditDialog.close();
});

// 취소하고 다시 열면 빈 상태
rewardEditDialog.addEventListener("close", () => {
  rewardInput.value = "";
});

// 히어로 배너 막대 프로그레스 바
const heroProgressBar = document.querySelector(".hero-section .progress__bar");
const heroProgressPercent = document.querySelector(
  ".hero-section .progress-percent",
);
const heroProgressCaption = document.querySelector(
  ".hero-section .progress-caption",
);
// 퍼센트별 상자 그림 함수
function getHeroBoxFile(percent) {
  if (percent === 100) return "Clear.svg";
  if (percent >= 75) return "Gold.svg";
  if (percent >= 50) return "Silver.svg";
  if (percent >= 25) return "Bronze.svg";
  return "Wood.svg";
}
// 완료 퍼센트에 따라 히어로배너 상태 변경 함수
function renderHeroProgress() {
  const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
  const todayQuests = loadTodos().filter((todo) => todo.endDate === today);
  const completedCount = todayQuests.filter(
    (todo) => todo.questStatus === "done",
  ).length;

  const totalCount = todayQuests.length;
  const percent = totalCount
    ? Math.round((completedCount / totalCount) * 100)
    : 0;

  heroProgressBar.style.width = `${percent}%`;
  heroProgressPercent.textContent = `${percent}%`;
  heroProgressCaption.textContent = totalCount
    ? `오늘의 퀘스트 ${totalCount}개 중 ${completedCount}개를 클리어했어요!`
    : "오늘 수행할 퀘스트가 없어요.";

  const isCleared = totalCount > 0 && completedCount === totalCount;

  document
    .querySelector(".hero-section")
    .classList.toggle("is-cleared", isCleared);

  document.getElementById("hero-title-prefix").textContent = isCleared
    ? "QUEST CLEAR!"
    : "오늘의 퀘스트를 클리어하고";

  document.getElementById("hero-title-suffix").textContent = isCleared
    ? " 해금 완료! 이제 놀러 가세요!"
    : "을 해금하세요!";

  const rewardBox = document.getElementById("hero-reward-box");
  rewardBox.src = `./assets/Icon/${getHeroBoxFile(percent)}`;

  if (isCleared) {
    heroProgressCaption.textContent = "오늘의 퀘스트를 모두 완료했어요.";
  }
}

renderHeroProgress();
document.addEventListener("quests:changed", renderHeroProgress);
