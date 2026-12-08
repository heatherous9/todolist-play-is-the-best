function renderStats() {
  const todos = loadVisibleTodos();
  const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
  const todayQuests = todos.filter((todo) => isTodayQuest(todo, today));

  const totalCount = todayQuests.length;
  const scheduledCount = todayQuests.filter(
    (todo) => todo.questStatus === "todo",
  ).length;
  const inProgressCount = todayQuests.filter(
    (todo) => todo.questStatus === "inProgress",
  ).length;
  const completedCount = todayQuests.filter(
    (todo) => todo.questStatus === "done",
  ).length;
  const remainingCount = totalCount - completedCount;

  function getPercent(count) {
    if (totalCount === 0) return 0;
    return Math.round((count / totalCount) * 100);
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  const completionPercent = `${getPercent(completedCount)}%`;

  // 통계 카드 4개
  setText("stats-total-count", totalCount);
  setText("stats-completed-count", completedCount);
  setText("stats-in-progress-count", inProgressCount);
  setText("stats-completion-percent", completionPercent);

  // 원형 프로그레스
  const donut = document.querySelector(".stats-achievement-rate");
  const donutPercent = document.getElementById("stats-donut-percent");

  function updateDonut(percent) {
    donut.style.setProperty("--percent", percent);
    donutPercent.textContent = percent;
  }

  updateDonut(completionPercent);

  // 나의 퀘스트 달성률
  setText("stats-total-text", `${totalCount}개의 퀘스트 중`);
  setText("stats-cleared-text", `${completedCount}개를 클리어했어요!`);
  setText("stats-completed-text", `완료 ${completedCount}개`);
  setText("stats-remaining-text", `남은 퀘스트 ${remainingCount}개`);

  // 가로 막대 프로그레스바
  const bar = document.querySelector(
    ".stats-achievement-progress-bar .progress-bar",
  );

  function updateProgress(percent) {
    bar.style.width = percent;
  }

  updateProgress(completionPercent);

  // 진행 상태별 현황
  const statusRows = [
    { className: "todo", count: scheduledCount },
    { className: "in-progress", count: inProgressCount },
    { className: "done", count: completedCount },
  ];

  statusRows.forEach(({ className, count }) => {
    const percent = `${getPercent(count)}%`;

    setText(`${className}-count`, `${count}개`);
    setText(`${className}-percent`, `(${percent})`);
    document.querySelector(`.status-progress-bar.${className}`).style.width =
      percent;
  });

  // 하단 안내 문구의 남은 퀘스트 개수
  setText(
    "stats-message-text",
    `숫자보다 중요한 건 오늘의 작은 실천이에요. 남은 ${remainingCount}개의 퀘스트도 나의 페이스대로!`,
  );
}
renderStats();
document.addEventListener("quests:changed", renderStats);
