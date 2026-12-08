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

function questRow(quest) {
  const row = cardTemplate.content.firstElementChild.cloneNode(true);
  const [state, label, icon] = statusInfo[quest.questStatus];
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
  meta.append(quest.category, createDot(), ranks[quest.priority]);
  if (quest.repeat) {
    const repeatIcon = createIcon("repeat");
    const repeatText = quest.isPreview ? "반복 예정" : "매일 반복";
    meta.append(createDot(), repeatText, repeatIcon);
  }
  return row;
}

function createDot() {
  const dot = document.createElement("span");
  dot.className = "meta-dot";
  return dot;
}

function createIcon(name) {
  const icon = document.createElement("img");
  icon.src = "assets/" + name + ".svg";
  icon.alt = "";
  return icon;
}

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

// 하루짜리는 수행 날짜 하나만 있고 장기 프로젝트는 시작일이랑 마감일이 있음
function getQuestsByDate(todos, day) {
  return todos.filter((todo) => {
    const end = todo.endDate || todo.startDate;
    if (todo.repeat) return day === end;

    // 14일부터 18일까지면 14일이랑 18일도 포함해서 보여주기
    const start = todo.startDate || end;
    return start <= day && day <= end;
  });
}

function countDone(quests) {
  return quests.filter((quest) => quest.questStatus === "done").length;
}

// 점이랑 숫자를 따로 넣으면 줄바꿈될때 둘이 떨어지니깐 같이 묶어주기
function createMarker(icon, label, count) {
  const marker = document.createElement("span");
  marker.setAttribute("role", "img");
  marker.setAttribute("aria-label", label + " " + count + "개");
  marker.append(createIcon(icon), count);
  return marker;
}

function renderDaySummary(button, quests) {
  const markers = document.createElement("span");
  markers.className = "date-markers";

  // 일반퀘랑 반복퀘는 수행일이 endDate고 장기퀘는 마감일이 endDate임
  // 그러니깐 달력에서 보고있는 날짜에 끝내야 하는 퀘스트만 확인하면 되겠징
  const due = quests.filter(
    (quest) => (quest.endDate || quest.startDate) === button.dataset.date,
  );
  const allDone = due.length > 0 && countDone(due) === due.length;

  if (allDone) {
    markers.append(createMarker("done_check", "전체 완료", due.length));
  } else {
    const planned = quests.filter((quest) => quest.questStatus === "todo").length;
    const active = quests.filter(
      (quest) => quest.questStatus === "inProgress",
    ).length;

    if (planned) markers.append(createMarker("todo_dot", "진행 예정", planned));
    if (active) markers.append(createMarker("doing_dot", "진행 중", active));
  }
  if (markers.childElementCount) button.append(markers);
}

// 중간에 하나가 끝났다고 다른 막대가 위로 올라가면 어느 퀘스트인지 헷갈리겠징
// 한주씩 시작일 순서대로 보면서 먼저 끝난 자리가 있으면 거기에 넣어주기
function getProjectRows(todos, firstDay, lastDay) {
  const projects = todos.filter(
    (quest) =>
      !quest.repeat &&
      quest.startDate &&
      quest.startDate < quest.endDate &&
      quest.startDate <= lastDay &&
      quest.endDate >= firstDay,
  );
  projects.sort((a, b) => a.startDate.localeCompare(b.startDate));

  const rows = [];
  for (const project of projects) {
    const row = rows.find((items) => items.at(-1).endDate < project.startDate);
    if (row) row.push(project);
    else rows.push([project]);
  }
  return rows;
}

function renderProjects(button, rows) {
  const day = button.dataset.date;
  const slots = rows.map((row) =>
    row.find((item) => item.startDate <= day && day <= item.endDate),
  );
  const projects = slots.filter(Boolean);
  if (!projects.length) return;

  const bars = document.createElement("span");
  bars.className = "project-bars";
  // 너무 얇아지면 안보이니깐 여섯줄까지만 그리고 나머지는 목록에서 보기
  const visible = slots.length > 6 ? projects.slice(0, 6) : slots;
  for (const project of visible) {
    const bar = document.createElement("span");
    bars.append(bar);
    if (!project) continue;

    bar.className = "project";
    if (day === project.startDate) bar.classList.add("start");
    if (day === project.endDate) bar.classList.add("end");

    // 막대가 얇을때는 날짜 눌러서 제목을 확인하면 됨
    const firstDay = day === project.startDate || button.closest("td").cellIndex === 0;
    if (visible.length === 1 && firstDay) {
      bar.textContent = project.title;
    }
  }

  bars.title = projects.map((quest) => quest.title).join(", ");
  bars.setAttribute("aria-label", bars.title);
  button.append(bars);

  if (projects.some((quest) => quest.endDate === day)) {
    const deadline = document.createElement("span");
    deadline.className = "deadline";
    deadline.setAttribute("aria-label", "마감");
    const label = document.createElement("span");
    label.textContent = "마감";
    deadline.append(createIcon("deadline-flag"), label);
    button.append(deadline);
  }
}

function renderQuestPanel(key, today) {
  const days = tbody.querySelectorAll(".day");
  const todos = getCalendarTodos(days).filter((todo) =>
    Object.hasOwn(statusInfo, todo.questStatus),
  );

  for (const week of tbody.rows) {
    const buttons = week.querySelectorAll(".day");
    const rows = getProjectRows(
      todos,
      buttons[0].dataset.date,
      buttons[6].dataset.date,
    );

    for (const button of buttons) {
      const quests = getQuestsByDate(todos, button.dataset.date);
      if (!quests.length) continue;

      if (rows.length) renderProjects(button, rows);
      renderDaySummary(button, quests);
    }
  }

  // 날짜칸이랑 옆에 목록이랑 개수가 다르면 안되니깐 같은 함수로 가져오기
  const selected = getQuestsByDate(todos, key);
  const complete = countDone(selected);
  const total = selected.length;
  const percent = total ? Math.round((100 * complete) / total) : 0;
  questList.replaceChildren(...selected.map(questRow));
  const summary = document.getElementById("quest-summary");
  summary.textContent = "전체 " + total + "개 / 완료 " + complete + "개";
  if (today) summary.prepend("오늘", createDot());
  const progress = document.getElementById("quest-progress");
  progress.max = total || 1;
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
