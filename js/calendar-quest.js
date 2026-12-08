const questList = document.getElementById("day-quests");

const cardTemplate = document.getElementById("calendar-card");
const statusInfo = {
  todo: ["planned", "진행 예정", "todo_circle"],
  inProgress: ["active", "진행 중", "doing_circle"],
  done: ["complete", "완료", "done_circle"],
};
const ranks = {
  high: "S등급 높음",
  medium: "A등급 보통",
  low: "B등급 낮음",
};

function questRow(quest, status) {
  const row = cardTemplate.content.firstElementChild.cloneNode(true);
  const [state, label, icon] = statusInfo[status];
  if (quest.isPreview) {
    // 아직 생기지도 않은 퀘스트를 눌러서 원본을 바꾸면 안됨
    const button = row.querySelector("button");
    button.disabled = true;
    button.removeAttribute("aria-haspopup");
    button.removeAttribute("data-open-quest-detail");
    row.querySelector(".chevron").remove();
  } else {
    row.dataset.questId = quest.id;
  }
  row.dataset.status = state;
  row.querySelector(".status").src = "assets/" + icon + ".svg";
  row.querySelector(".sr-only").textContent = label;
  row.querySelector("strong").textContent = quest.title;
  const meta = row.querySelector("small");
  meta.classList.add("quest-meta");
  const dot = document.createElement("span");
  dot.className = "meta-dot";
  meta.append(quest.category, dot, ranks[quest.priority]);
  if (quest.repeat) {
    const repeatIcon = document.createElement("img");
    repeatIcon.src = "assets/repeat.svg";
    repeatIcon.alt = "";
    const repeatText = quest.isPreview ? "반복 예정" : "매일 반복";
    meta.append(dot.cloneNode(), repeatText, repeatIcon);
  }
  return row;
}

const markerSource = {
  planned: "assets/todo_dot.svg",
  active: "assets/doing_dot.svg",
  complete: "assets/done_check.svg",
};

function getCalendarTodos(days) {
  const todos = loadTodos();
  const visible = loadVisibleTodos(todos);
  const today = dateKey(new Date());

  // 원본을 지워도 매일 반복은 계속되니깐 원본은 전체 목록에서 찾기
  for (const source of todos.filter(isRepeatSource)) {
    const lastDay = source.repeatGeneratedThrough ?? source.endDate;

    // 다음달로 넘겼다고 다음달 퀘스트까지 저장하면 안되겠징
    // 달력에 보이는 날짜만 미리 보여주고 실제 저장은 그날에 하기
    for (const button of days) {
      const day = button.dataset.date;
      if (day <= today || day <= lastDay) continue;

      visible.push({
        ...source,
        endDate: day,
        questStatus: "todo",
        isPreview: true,
      });
    }
  }
  return visible;
}

function renderQuestPanel(key, today) {
  const days = tbody.querySelectorAll(".day");
  const todos = getCalendarTodos(days);
  const markers = new Map();
  const rows = [];

  for (const todo of todos) {
    const day = todo.endDate;
    const status = todo.questStatus;

    if (!day || !Object.hasOwn(statusInfo, status)) continue;

    if (!markers.has(day)) markers.set(day, []);
    markers.get(day).push(status);

    if (day === key) {
      rows.push(questRow(todo, status));
    }
  }
  for (const button of days) {
    const states = markers.get(button.dataset.date);
    if (!states) continue;
    const group = document.createElement("span");
    group.className = "date-markers";
    for (const status of states) {
      const [state, label] = statusInfo[status];
      const icon = document.createElement("img");
      icon.src = markerSource[state];
      icon.alt = label;
      group.append(icon);
    }
    button.append(group);
  }
  questList.replaceChildren(...rows);
  const complete = rows.filter(
    (row) => row.dataset.status === "complete",
  ).length;
  const percent = rows.length ? Math.round((100 * complete) / rows.length) : 0;
  document.getElementById("quest-summary").textContent =
    (today ? "오늘 " : "") +
    "전체 " +
    rows.length +
    "개 / 완료 " +
    complete +
    "개";
  const progress = document.getElementById("quest-progress");
  progress.max = rows.length || 1;
  progress.value = complete;
  progress.textContent = document.getElementById("quest-percent").textContent =
    percent + "%";
}

window.addEventListener("storage", (event) => {
  if (
    event.storageArea === localStorage &&
    (event.key === QUEST_STORAGE_KEY || event.key === null)
  ) {
    selectDate(selectedDate);
  }
});
selectDate(selectedDate);

// 상세보기
questList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-open-quest-detail]");
  if (!button) return;

  // 클릭한 카드의 ID로 저장된 객체를 찾음
  const row = button.closest("[data-quest-id]");
  const todo = loadTodos().find(
    (item) => String(item.id) === row.dataset.questId,
  );
  if (!todo) return;
  openQuestDetail(todo);
});

// 달력에서 고른 날짜를 등록할때 또 고를 필요없음
document.querySelectorAll("[data-open-quest]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById("quest-date").value = dateKey(selectedDate);
  });
});

document.addEventListener("quests:changed", (event) => {
  const endDate = event.detail?.endDate;
  selectDate(endDate ? new Date(endDate + "T00:00:00") : selectedDate);
});
