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

function renderDaySummary(button, quests) {
  const total = quests.length;
  const done = countDone(quests);
  const summary = document.createElement("span");
  summary.className = "summary";
  const markers = document.createElement("span");
  markers.className = "date-markers";

  // 장기 프로젝트가 남아있어도 오늘 할 일반퀘랑 반복퀘는 다 했을 수 있으니깐
  const daily = quests.filter(
    (quest) => !quest.startDate || !quest.endDate || quest.repeat,
  );
  // 장기 프로젝트만 있는 날은 실제로 끝냈을때만 체크하기
  const allDone =
    daily.length > 0
      ? daily.every((quest) => quest.questStatus === "done")
      : done === total;

  if (allDone) {
    const check = createIcon("done_check");
    check.className = "tick";
    summary.classList.add("done");
    summary.append(check, "전체 완료");
    markers.append(createIcon("done_check"));
  } else if (done === 0) {
    summary.textContent = total + "개의 퀘스트";
  } else {
    summary.append(total + "개", createDot(), done + "개 완료");
  }

  // 모바일은 같은 상태가 여러개여도 점 하나씩만 찍기
  if (!allDone && quests.some((quest) => quest.questStatus === "todo")) {
    markers.append(createIcon("todo_dot"));
  }
  if (!allDone && quests.some((quest) => quest.questStatus === "inProgress")) {
    markers.append(createIcon("doing_dot"));
  }
  markers.setAttribute("role", "img");
  markers.setAttribute(
    "aria-label",
    allDone ? "전체 완료" : "전체 " + total + "개 중 " + done + "개 완료",
  );
  button.append(summary, markers);
}

function renderProject(button, projects) {
  const day = button.dataset.date;
  const project = projects[0];
  const bar = document.createElement("span");
  bar.className = "project";
  bar.title = projects.map((quest) => quest.title).join(", ");
  bar.setAttribute("aria-label", bar.title);

  // 날짜칸마다 하나씩 그려주면 시작일부터 마감일까지 연결돼 보임
  if (day === project.startDate) bar.classList.add("start");
  else if (day === project.endDate) bar.classList.add("end");
  else bar.classList.add("middle");

  // 다음주로 넘어가면 일요일에 제목을 한번 더 보여주기
  if (day === project.startDate || button.closest("td").cellIndex === 0) {
    bar.textContent = project.title;
  }
  if (projects.length > 1) bar.append(" +" + (projects.length - 1));

  if (projects.some((quest) => quest.endDate === day)) {
    const deadline = document.createElement("span");
    deadline.className = "deadline";
    deadline.setAttribute("aria-label", "마감");
    const label = document.createElement("span");
    label.textContent = "마감";
    deadline.append(createIcon("deadline-flag"), label);
    button.append(deadline);
  }
  button.append(bar);
}

function renderQuestPanel(key, today) {
  const days = tbody.querySelectorAll(".day");
  const todos = getCalendarTodos(days).filter((todo) =>
    Object.hasOwn(statusInfo, todo.questStatus),
  );

  for (const button of days) {
    const quests = getQuestsByDate(todos, button.dataset.date);
    if (!quests.length) continue;

    const projects = quests.filter(
      (quest) =>
        !quest.repeat && quest.startDate && quest.startDate < quest.endDate,
    );
    if (projects.length) renderProject(button, projects);
    renderDaySummary(button, quests);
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
