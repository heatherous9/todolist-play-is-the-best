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
  row.dataset.questId = quest.id;
  row.dataset.status = state;
  row.querySelector(".status").src = "assets/" + icon + ".svg";
  row.querySelector(".sr-only").textContent = label;
  row.querySelector("strong").textContent = quest.title;
  const meta = row.querySelector("small");
  meta.textContent = quest.category + " · " + ranks[quest.priority];
  if (quest.repeat) {
    meta.classList.add("quest-meta");
    const repeatIcon = document.createElement("img");
    repeatIcon.src = "assets/repeat.svg";
    repeatIcon.alt = "";
    meta.append(" · 매일 반복 ", repeatIcon);
  }
  return row;
}

const markerSource = {
  planned: "assets/todo_dot.svg",
  active: "assets/doing_dot.svg",
  complete: "assets/done_check.svg",
};
function renderQuestPanel(key, today) {
  const monthEnd = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth() + 1,
    0,
  );
  const todos = loadTodos(monthEnd);
  const markers = new Map();
  const rows = [];

  for (const todo of todos) {
    const day = todo.endDate;
    const status = todo.questStatus;

    if (!day || !Object.hasOwn(statusInfo, status)) continue;

    if (!markers.has(day)) markers.set(day, []);
    markers.get(day).push(status);

    if (day === key || (today && day < key)) {
      rows.push(questRow(todo, status));
    }
  }
  for (const button of tbody.querySelectorAll(".day")) {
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
    (today ? "오늘 · " : "") +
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

document.addEventListener("quests:changed", () => {
  selectDate(selectedDate);
});
