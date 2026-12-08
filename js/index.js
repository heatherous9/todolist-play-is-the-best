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
  return dateString
    ? escapeHtml(dateString.slice(5, 10).replace("-", "."))
    : "미지정"; // 2026-12-02 -> 12.02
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

// 저장할 때는 팀 공통 필드인 questStatus를 사용해요.
// 예를 들어 진행 중은 저장소에서 inProgress, 화면의 열 이름은 doing이에요.
function toBoardCard(todo) {
  const grade = GRADE_BY_PRIORITY[todo.priority] ?? "A";
  return {
    id: todo.id,
    title: todo.title,
    desc: todo.description ?? "",
    category: todo.category,
    grade,
    priority: PRIORITY[grade],
    due: todo.endDate,
    created: todo.createdAt ? formatDate(new Date(todo.createdAt)) : null,
    status: STATUS_ALIAS[todo.questStatus],
    repeat: todo.repeat,
  };
}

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
const ICON_CAL = `<svg width="14" height="14" viewBox="0 0 14 14" ${getStrokeAttributes("#A1A1B5")}><path d="M4 1v2.5M10 1v2.5M1 5.5h12M1 2.5h12v10H1z"/></svg>`;
const ICON_PREV = `<svg width="15" height="15" viewBox="0 0 15 15" ${getStrokeAttributes("#A1A1B5")}><path d="M9 3.5L5 7.5l4 4"/></svg>`;
const ICON_NEXT = `<svg width="15" height="15" viewBox="0 0 15 15" ${getStrokeAttributes("#A1A1B5")}><path d="M6 3.5l4 4-4 4"/></svg>`;
const ICON_REPEAT = `<svg width="15" height="15" viewBox="0 0 15 15" ${getStrokeAttributes("#A78BFA")}><path d="M2 6.5V5a2 2 0 0 1 2-2h7.5M9.5 1l2 2-2 2M13 8.5V10a2 2 0 0 1-2 2H3.5M5.5 14l-2-2 2-2"/></svg>`;

function createCard(quest) {
  const dueDateHtml = `<span class="mainpage-card-date">${ICON_CAL}${formatShortDate(quest.due)}</span>`;
  const createdDateHtml = `<span class="mainpage-card-date">등록 ${formatShortDate(quest.created)}</span>`;
  const datesHtml =
    quest.status === "done"
      ? dueDateHtml + createdDateHtml
      : createdDateHtml + dueDateHtml;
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
    <li class="mainpage-card" data-id="${escapeHtml(quest.id)}">
      <div class="mainpage-card-top">
        <div class="mainpage-card-tags">
          <span class="mainpage-badge mainpage-badge-${quest.grade.toLowerCase()}">${quest.grade}등급 ${quest.priority}</span>
          <span class="mainpage-badge">${escapeHtml(quest.category)}</span>
        </div>
        <button type="button" class="mainpage-card-menu" aria-label="더보기">${ICON_DOTS}</button>
      </div>
      <div class="mainpage-card-text">
        <h4 class="mainpage-card-title">${escapeHtml(quest.title)}</h4>
        <p class="mainpage-card-description">${escapeHtml(quest.desc)}</p>
      </div>
      <div class="mainpage-card-bottom">
        ${datesHtml}${repeatHtml}
        <div class="mainpage-card-moves">${moveButtonsHtml}</div>
      </div>
    </li>`;
}

function renderBoard(todos) {
  const quests = todos.map(toBoardCard);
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

// 목록을 다시 그릴 때마다 버튼도 새로 생겨요. 그래서 클릭은 부모인 칸반보드에서 받아요.
const statusOrder = ["todo", "inProgress", "done"];
document
  .querySelector(".main-kanbanboard")
  .addEventListener("click", (event) => {
    const button = event.target.closest("button");
    const card = button?.closest(".mainpage-card");
    if (!card) return;

    // 다른 탭에서 수정하거나 삭제했을 수 있으니 클릭 시점에 다시 읽어요.
    const todos = loadTodos();
    const todo = todos.find((item) => String(item.id) === card.dataset.id);
    if (!todo) return renderHome();
    if (button.matches(".mainpage-card-menu")) return openQuestDetail(todo);

    const index = statusOrder.indexOf(todo.questStatus);
    if (index < 0 || !button.dataset.move) return;
    const offset = button.dataset.move === "next" ? 1 : -1;
    const nextStatus = statusOrder[index + offset];
    if (!nextStatus) return;

    updateQuestStatus(todo, nextStatus);
    saveTodos(todos);
    document.dispatchEvent(new Event("quests:changed"));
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
function renderHeroProgress(todos) {
  const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
  const todayQuests = todos.filter((todo) => isTodayQuest(todo, today));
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

// 검색 필터 정렬 초기화 DOM 요소 및 헬퍼 함수

const toolbarSelects = document.querySelectorAll(".main-toolbar-select");
const categorySelect = toolbarSelects[2];
const searchInputs = document.querySelectorAll(".main-toolbar-search");
const resetButtons = document.querySelectorAll(".main-button-reset");

const GRADE_RANK = { S: 3, A: 2, B: 1 };
const extraFilter = { today: false, repeat: false };

//
function getAllCategories(todos = []) {
  const defaults = ["공부", "업무", "일상", "건강", "장기 프로젝트"];
  let stored = [];

  if (typeof loadCategories === "function") {
    stored = loadCategories();
  } else {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.toLowerCase().includes("categor")) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key));
          if (Array.isArray(parsed)) {
            stored = parsed.map((item) =>
              typeof item === "string"
                ? item
                : (item?.name ?? item?.label ?? ""),
            );
            break;
          }
        } catch (_) {}
      }
    }
  }

  const fromTodos = todos.map((todo) => todo.category).filter(Boolean);
  return [...new Set([...defaults, ...stored, ...fromTodos].filter(Boolean))];
}

function renderCategoryOptions(todos = []) {
  if (!categorySelect) return;

  const previousValue = categorySelect.value;
  const categories = getAllCategories(todos);

  while (categorySelect.options.length > 1) {
    categorySelect.remove(1);
  }

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });

  if (previousValue && categories.includes(previousValue)) {
    categorySelect.value = previousValue;
  } else {
    categorySelect.selectedIndex = 0;
  }
}

function getActiveSearchKeyword() {
  for (const input of searchInputs) {
    if (input.value.trim()) return input.value.trim().toLowerCase();
  }
  return "";
}

function getTimestamp(value) {
  if (!value) return 0;
  const parsed = typeof value === "number" ? value : Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function getFilteredAndSortedTodos(todos) {
  let result = [...todos];

  // 검색 조건 적용 (제목 + 상세내용)
  const keyword = getActiveSearchKeyword();
  if (keyword) {
    result = result.filter((todo) => {
      const title = String(todo.title ?? "").toLowerCase();
      const desc = String(todo.description ?? "").toLowerCase();
      return title.includes(keyword) || desc.includes(keyword);
    });
  }

  // 필터 조건 적용 (우선순위 / 카테고리)
  const prioritySelect = toolbarSelects[0];
  const categorySelect = toolbarSelects[2];

  if (prioritySelect && prioritySelect.selectedIndex > 0) {
    const selectedText = prioritySelect.value.trim();
    const targetGrade = selectedText.startsWith("S")
      ? "S"
      : selectedText.startsWith("A")
        ? "A"
        : selectedText.startsWith("B")
          ? "B"
          : "";

    if (targetGrade) {
      result = result.filter(
        (todo) => (GRADE_BY_PRIORITY[todo.priority] ?? "A") === targetGrade,
      );
    }
  }

  if (categorySelect && categorySelect.selectedIndex > 0) {
    const selectedCategory = categorySelect.value;
    result = result.filter((todo) => todo.category === selectedCategory);
  }

  if (extraFilter.today) {
    const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
    result = result.filter((todo) => isTodayQuest(todo, today));
  }
  if (extraFilter.repeat) {
    result = result.filter((todo) => todo.repeat);
  }

  // 정렬 적용
  const sortSelect = toolbarSelects[1];
  if (sortSelect && sortSelect.selectedIndex > 0) {
    const sortIndex = sortSelect.selectedIndex;
    result.sort((a, b) => {
      if (sortIndex === 1) {
        return getTimestamp(b.createdAt) - getTimestamp(a.createdAt);
      }
      if (sortIndex === 2) {
        return getTimestamp(a.createdAt) - getTimestamp(b.createdAt);
      }
      if (sortIndex === 3) {
        const rankA = GRADE_RANK[GRADE_BY_PRIORITY[a.priority] ?? "A"] ?? 0;
        const rankB = GRADE_RANK[GRADE_BY_PRIORITY[b.priority] ?? "A"] ?? 0;
        return rankB - rankA;
      }
      if (sortIndex === 4) {
        return String(a.title ?? "").localeCompare(String(b.title ?? ""), "ko");
      }
      return 0;
    });
  }

  return result;
}

//  renderHome()

function renderHome() {
  const allVisibleTodos = loadVisibleTodos();
  renderCategoryOptions(allVisibleTodos);
  const filteredTodos = getFilteredAndSortedTodos(allVisibleTodos);

  renderBoard(filteredTodos);
  setElementText(getElementById("mainResultCount"), filteredTodos.length);
  renderHeroProgress(allVisibleTodos);
}

// 검색 입력 · 필터/정렬 변경 · 초기화 버튼 이벤트 리스너 시작
searchInputs.forEach((input) => {
  input.addEventListener("input", () => {
    searchInputs.forEach((other) => {
      if (other !== input) other.value = input.value;
    });
    renderHome();
  });
});

toolbarSelects.forEach((select) => {
  select.addEventListener("change", renderHome);
});

resetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    searchInputs.forEach((input) => {
      input.value = "";
    });
    toolbarSelects.forEach((select) => {
      select.selectedIndex = 0;
    });
    renderHome();
  });
});
// 이벤트 리스너 끝

renderHome();
document.addEventListener("quests:changed", renderHome);
window.addEventListener("storage", (event) => {
  if (event.key === QUEST_STORAGE_KEY || event.key === null) renderHome();
});
