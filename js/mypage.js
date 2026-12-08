// 프로필에 있는 진행률
const bar1 = document.querySelector(".progress-bar");
const output1 = document.querySelector(".achievement-percent");

// 카테고리 달성률 공부
const bar2 = document.querySelector(".progress-bar-one");
const output2 = document.querySelector(".study-percent");

// 카테고리 달성률 업무
const bar3 = document.querySelector(".progress-bar-two");
const output3 = document.querySelector(".work-percent");

// 카테고리 달성률 일상
const bar4 = document.querySelector(".progress-bar-three");
const output4 = document.querySelector(".daily-life-percent");

// 카테고리 달성률 건강
const bar5 = document.querySelector(".progress-bar-four");
const output5 = document.querySelector(".health-percent");

// 카테고리 달성률 기타
const bar6 = document.querySelector(".progress-bar-five");
const output6 = document.querySelector(".others-percent");

// 카테고리 달성률 사이드 프로젝트
const bar7 = document.querySelector(".progress-bar-six");
const output7 = document.querySelector(".side-projects-percent");

// 공통 함수
// 공통 함수
function updateProgress(bar, output, percent) {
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

// 상태별 진행률
function changeStatus(bar, output, status) {
  if (status === "30") {
    updateProgress(bar, output, 30);
  } else if (status === "60") {
    updateProgress(bar, output, 60);
  } else if (status === "90") {
    updateProgress(bar, output, 90);
  } else if (status === "100") {
    updateProgress(bar, output, 100);
  }
}

// 초기 진행률
updateProgress(bar1, output1, 45);
updateProgress(bar2, output2, 30);
updateProgress(bar3, output3, 60);
updateProgress(bar4, output4, 100);
updateProgress(bar5, output5, 33);
updateProgress(bar6, output6, 0);
updateProgress(bar7, output7, 0);

// 등록한 카테고리
const categoryNumber = document.querySelector(".category-number");

// 완료된 작업 개수
const completedNumber = document.querySelector(".completed-number");

// 개수 변경 함수
function updateCount(element, count) {
  element.textContent = `${count}개`;
}

// 초기 개수
updateCount(categoryNumber, 6);
updateCount(completedNumber, 5);

// 매일 생긴 퀘스트를 다 보여주면 같은 제목이 계속 나오겠징
// 원본을 지웠어도 반복 규칙은 남아있으니깐 여기선 전체 목록에서 찾기
const repeatList = document.getElementById("repeat-list");
const repeatCard = document.getElementById("repeat-card");

function renderRepeatList() {
  const sources = loadTodos().filter(isRepeatSource);
  repeatList.replaceChildren();
  document.getElementById("repeat-empty").hidden = sources.length > 0;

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

document.getElementById("repeat-stop").addEventListener("click", () => {
  stopRepeat(repeatDeleteDialog.dataset.questId);
  repeatDeleteDialog.close();
  renderRepeatList();
});

window.addEventListener("storage", (event) => {
  if (
    repeatDialog.open &&
    (event.key === QUEST_STORAGE_KEY || event.key === null)
  ) {
    renderRepeatList();
  }
});
// localStorage에서 데이터 가져오기
const projects = JSON.parse(localStorage.getItem("projects")) || [];

// 기타 데이터
const others = projects.filter((item) => item.category === "기타");

// 사이드 프로젝트 데이터
const sideProjects = projects.filter(
  (item) => item.category === "사이드 프로젝트",
);

// 기타 영역 업데이트
function updateOthers() {
  const section = document.querySelector(".others-more");
  const count = document.querySelector(".is-completed-five");

  // 데이터가 없으면 숨기기
  if (others.length === 0) {
    section.style.display = "none";
    return;
  }

  // 데이터가 있으면 표시
  section.style.display = "block";

  const total = others.length;

  const completed = others.filter((item) => item.completed === true).length;

  const percent = Math.round((completed / total) * 100);

  // 완료 개수 / 전체 개수 변경
  count.textContent = `완료 ${completed} / 전체 ${total}`;

  // 기존 진행률 함수 사용
  updateProgress(bar6, output6, percent);
}

// 사이드 프로젝트 영역 업데이트
function updateSideProjects() {
  const section = document.querySelector(".side-projects-more");
  const count = document.querySelector(".is-completed-six");

  // 데이터가 없으면 숨기기
  if (sideProjects.length === 0) {
    section.style.display = "none";
    return;
  }

  // 데이터가 있으면 표시
  section.style.display = "block";

  const total = sideProjects.length;

  const completed = sideProjects.filter(
    (item) => item.completed === true,
  ).length;

  const percent = Math.round((completed / total) * 100);

  // 완료 개수 / 전체 개수 변경
  count.textContent = `완료 ${completed} / 전체 ${total}`;

  // 기존 진행률 함수 사용
  updateProgress(bar7, output7, percent);
}

// 함수 실행
updateOthers();
updateSideProjects();
