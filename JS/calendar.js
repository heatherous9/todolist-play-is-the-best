// 요일은 맨날 일월화수목금토 똑같기 때문에 날짜가 적히는 tbody만 가져오기
const tbody = document.querySelector(".month-grid tbody");

const monthTitle = document.querySelector("#month-title time");
const selectedTitle = document.querySelector("#selected-date time");

// 처음엔 오늘을 선택하고 다른 날을 누르면 바꿔줘야하므로 let을 사용
let selectedDate = new Date();

// 기기의 현지 날짜를 YYYY-MM-DD 형식으로 만드는 함수
function dateKey(date) {
  // 12월은 getMonth() 하면 11이니깐 +1을 하고 padStart(2, "0")은 7을 "07"로 만들어줌!
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function renderCalendar(year, month) {
  // 다음 달 눌렀는데 12월 밑에 1월이 또 생기면 안되므로 먼저 기존날짜를 싹~~~비우기
  tbody.replaceChildren();
  // "2026-12-01"에서 앞에 7글자만 자르면 뭐겠냐링!! "2026-12"
  monthTitle.dateTime = dateKey(new Date(year, month, 1)).slice(0, 7);
  monthTitle.textContent = `${year}년 ${month + 1}월`;

  // 오늘이 7일이어도 내가 18일을 누를 수 있기때문에 '오늘'이랑 '선택한 날'은 따로 따로 기억해두기!
  const today = dateKey(new Date());
  const selected = dateKey(selectedDate);

  /*
    🤗 잠꽌 알고 쓰쟈리~~~
    new Date(2026, 11, -1); // 11월 29일
    new Date(2026, 11, 0);  // 12월의 1일이 아니라 11월 30일임!!!
    new Date(2026, 11, 1);  // 12월 1일
    new Date(2026, 11, 32); // 2027년 1월 1일이 됨!!!!
  */

  // 2026년 12월을 예로 들어보쟈!
  // 그럼 이건 뭐겠냐링!!! 2가 되겟징!! 화요일임!! (0부터 시작하며 일월화수...순서니깐)
  const firstDay = new Date(year, month, 1).getDay(); // 2
  // 그럼 이건 뭐?? 12월 말일인 31일!!!
  const lastDay = new Date(year, month + 1, 0).getDate(); // 31

  // 한주는 7일임 그러니  2+31 = 33 -> 이걸 7일로 나누면 4.7뭐시깽이가 나옴 즉 4주하고 좀 더 필요함
  const totalDays = Math.ceil((firstDay + lastDay) / 7) * 7; // 5*7 = 35, 즉 35칸 필요함

  let tr; // 같은 주의 날짜들은 같은 행에 넣어주려고 선언해두기

  //   i는 달력 칸의 번호
  //   일   월    화    수   목    금   토
  //   0    1    2    3    4    5    6
  //   7    8    9    10   11   12   13
  //   ...
  //   28   29   30   31   32   33   34

  for (let i = 0; i < totalDays; i++) {
    if (i % 7 === 0) {
      // 0 일 될따마다 새로운 행을 만들어주려는것!
      tr = document.createElement("tr");
      tbody.append(tr);
    }

    // 이게 가장 중요함
    // firstDay가 2였던 걸 대입하면
    // i가 0일때, 0 - 2 + 1 = -1  => 11월 29일
    // i가 1일때, 1 - 2 + 1 = 0  => 11월 30일
    // i가 2일때, 2 - 2 + 1 = 1  => 12월 1일
    // i가 3일때, 3 - 2 + 1 = 2  => 12월 2일
    // i가 4일때, 4 - 2 + 1 = 3  => 12월 3일
    // ...
    // i가 32일때, 32 - 2 + 1 = 31  => 12월 31일
    // i가 33일때, 33 - 2 + 1 = 32  => 1월 1일
    // i가 34일때, 34 - 2 + 1 = 33  => 1월 2일
    const date = new Date(year, month, i - firstDay + 1);

    // 한 칸을 뜯어보면 td 안에 button 안에 time!! 일단 하나씩 만들고 밑에서 조립할거임!
    const td = document.createElement("td");
    const button = document.createElement("button");
    const time = document.createElement("time");

    button.type = "button";
    button.classList.add("day");

    // 다른달에 투명도 적용하기 🫥
    if (date.getMonth() !== month) {
      button.classList.add("outside");
    }

    // 요 칸이 며칠인지 버튼에 적어두기! dataset.date에 넣으면 HTML엔 data-date로 들어가겠죠!
    const key = dateKey(date);
    button.dataset.date = key;
    // 내가 누른 날은 aria-pressed가 true!! 실제 오늘은 aria-current로 알려주기!
    button.setAttribute("aria-pressed", key === selected);
    if (key === today) button.setAttribute("aria-current", "date");

    // 화면엔 7만 보여도 날짜 정보는 2026-12-07, 읽어줄 땐 12월 7일!!
    time.dateTime = key;
    time.textContent = date.getDate();
    time.setAttribute(
      "aria-label",
      `${date.getMonth() + 1}월 ${date.getDate()}일`,
    );

    button.append(time);
    button.addEventListener("click", () => {
      // 누른 날짜로 달력을 다시 그리면 방금 누른 버튼은 없어져버림!!
      // 그럼 키보드로 이동하던 사람은?? 새로 만든 버튼에 포커스를 돌려주쟈!
      selectDate(date);
      tbody
        .querySelector('[aria-pressed="true"]')
        .focus({ preventScroll: true });
    });

    td.append(button);
    tr.append(td);
    // 요기까지가 날짜 한 칸!! 이 날 무슨 퀘스트가 있는지는 calendar-quests.js에 물어보쟈!
    // renderDayQuests(button, key);
  }
}

// 11월 30일을 누르면?? 선택한 날도 바꾸고 달력도 11월로 바꿔줘야겟징!!
function selectDate(date) {
  selectedDate = date;
  renderCalendar(date.getFullYear(), date.getMonth());

  const key = dateKey(date);

  selectedTitle.dateTime = key;
  // 요일도 직접 계산해야 하나용?? ko-KR로 월, 일, 요일을 달라하면 "12월 7일 월요일" 요렇게 나오지요~
  selectedTitle.textContent = date.toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  // 날짜 바꿨는데 옆에 어제 퀘스트가 남아있으면 안되니깐 목록도 같이 바꾸기!!
  renderQuestPanel(key, key === dateKey(new Date()));
}

// 🤔 1월 31일에서 월만 2월로 바꾸면?? 2월 31일은 없으니깐 3월로 넘어가버림!!!
// 그래서 이동할 땐 1일로 잡아주쟈리! 12월에서 한 달 더하면 연도도 알아서 바뀜!!
function moveMonth(offset) {
  selectDate(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth() + offset, 1),
  );
}

// 이전 달은 -1, 다음 달은 +1!! 오늘은 클릭하는 순간의 날짜를 새로 가져오도록 하기!
document
  .querySelector('[data-action="prev-month"]')
  .addEventListener("click", () => moveMonth(-1));
document
  .querySelector('[data-action="next-month"]')
  .addEventListener("click", () => moveMonth(1));
document
  .querySelector('[data-action="today"]')
  .addEventListener("click", () => selectDate(new Date()));

// 함수만 만들어두면 실행이 될까용?? 아뉘아뉘 아뉘져~~~ 페이지 열리자마자 오늘 날짜로 한 번 그려주라고 한번 호출!✨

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
