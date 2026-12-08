const questCreateDialog = document.querySelector("#quest-create-dialog");
const detailDialog = document.querySelector("#quest-detail-dialog");
const rewardDialog = document.querySelector("#quest-reward-dialog");
const deleteDialog = document.querySelector("#quest-delete-dialog");
const repeatDialog = document.querySelector("#quest-repeat-dialog");
const repeatDeleteDialog = document.querySelector(
  "#quest-repeat-delete-dialog",
);

// 버튼 눌렀을 때 각 모달 켜지게
const modalOpen = [
  ["[data-open-quest-detail]", detailDialog],
  ["[data-open-quest-reward]", rewardDialog],
  ["[data-open-quest-delete]", deleteDialog],
  ["[data-open-quest-repeat]", repeatDialog],
  ["[data-open-quest-repeat-delete]", repeatDeleteDialog],
];

modalOpen.forEach(([selector, modal]) => {
  if (!modal) return;

  document.querySelectorAll(selector).forEach((button) => {
    button.addEventListener("click", () => {
      modal.showModal();
    });
  });
});

// 닫기 버튼 눌렀을 때, 바깥부분 눌렀을 때 꺼지게
[
  questCreateDialog,
  detailDialog,
  rewardDialog,
  deleteDialog,
  repeatDialog,
  repeatDeleteDialog,
].forEach((modal) => {
  if (!modal) return;

  modal.querySelectorAll("[data-close-quest]").forEach((button) => {
    button.addEventListener("click", () => modal.close());
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });
});

const questCreateForm = document.getElementById("quest-create-form");
const questStatusPicker = questCreateForm.querySelector(".quest-status-picker");
const questStatusInput = questCreateForm.querySelector('[name="status"]');
const questStatusText = document.getElementById("quest-status-text");

// 제목 길이 갱신
const questTitleInput = questCreateForm?.querySelector("#quest-title");
const questTitleCount = questCreateForm?.querySelector("#quest-title-count");
questTitleInput?.addEventListener("input", () => {
  questTitleCount.textContent = questTitleInput.value.length;
});

const fields = questCreateForm.elements;
let editingQuest = null;

// 예전에 지운 카테고리는 수정창에서만 잠깐 보여주기
function selectQuestCategory(name) {
  if (![...fields.category].some((radio) => radio.value === name)) {
    const template = document.getElementById("quest-category-template");
    const label = template.content.querySelector("label").cloneNode(true);
    label.dataset.oldCategory = "";
    label.querySelector("input").value = name;
    label.querySelector("span").textContent = name;
    questCreateForm.querySelector(".quest-category-list").append(label);
  }
  fields.category.value = name;
}

const projectFields = document.getElementById("project-fields");
const projectCategory = questCreateForm.querySelector(
  'input[value="장기 프로젝트"]',
);

function updateDateFields() {
  const isProject = projectCategory.checked && !projectCategory.disabled;
  questCreateForm.querySelector('label[for="quest-date"]').textContent =
    isProject ? "시작일" : "수행 날짜";
  projectFields.hidden = !isProject;
  fields.endDate.disabled = !isProject;
  fields.endDate.min = fields.date.value;
  fields.repeat.closest(".quest-checkbox").hidden = isProject;
  fields.repeat.disabled = isProject || Boolean(editingQuest?.repeat);
  if (isProject) fields.repeat.checked = false;
}

questCreateForm
  .querySelector(".quest-category-list")
  .addEventListener("change", updateDateFields);
fields.date.addEventListener("change", updateDateFields);

// 등록이랑 수정은 입력하는게 같으니깐 모달 하나로 같이 쓰기
function openQuestForm(todo = null) {
  editingQuest = todo;
  questCreateForm.reset();
  // 새로 등록할때는 오늘로 두고 달력에서 고른 날짜가 있으면 그날로 바꿔주기
  fields.date.value = repeatDateFormatter.format(new Date());
  projectCategory.disabled = Boolean(todo?.repeat);
  questStatusPicker.open = false;
  questStatusInput.value = todo?.questStatus ?? "todo";
  questStatusText.textContent = questDetailStatusLabels[questStatusInput.value];
  questTitleCount.textContent = todo?.title.length ?? 0;

  const header = questCreateForm.querySelector(".modal-header");
  header.querySelector("h2").textContent = todo
    ? "퀘스트 수정"
    : "새로운 퀘스트 등록";
  header.querySelector("p").textContent = todo
    ? "수정할 내용을 입력해 주세요."
    : "작은 미션부터, 새로운 모험을 시작해 보세요.";
  header
    .querySelector("button")
    .setAttribute("aria-label", todo ? "수정창 닫기" : "등록창 닫기");
  questCreateForm.querySelector('[type="submit"]').textContent = todo
    ? "저장하기"
    : "등록하기";

  questCreateForm.querySelector("[data-old-category]")?.remove();
  if (todo) {
    fields.title.value = todo.title;
    fields.description.value = todo.description ?? "";
    fields.date.value = todo.startDate || todo.endDate;
    fields.endDate.value = todo.startDate ? todo.endDate : "";
    fields.includeToday.checked = Boolean(todo.includeToday);
    fields.priority.value = todo.priority;
    selectQuestCategory(todo.category);
  }

  fields.repeat.checked = Boolean(todo?.repeat);
  updateDateFields();
  const help = document.getElementById("quest-repeat-help");
  help.textContent = "매일 새로운 퀘스트로 자동 등록됩니다.";
  if (todo?.repeat) {
    help.textContent = todo.repeatSourceId
      ? "이번 퀘스트만 수정돼요."
      : "앞으로 생성될 퀘스트에도 반영돼요.";
  }
  questCreateDialog.showModal();
}

document.querySelectorAll("[data-open-quest]").forEach((button) => {
  button.addEventListener("click", () => openQuestForm());
});

detailDialog
  ?.querySelector("[data-edit-quest]")
  .addEventListener("click", () => {
    const todo = loadVisibleTodos().find(
      (item) => String(item.id) === detailDialog.dataset.questId,
    );
    detailDialog.close();
    if (todo) openQuestForm(todo);
    else showToast("이미 삭제된 퀘스트예요.", "error");
  });

function updateQuest(todo, values, questStatus, repeat) {
  // 제목만 바꿨는데 완료시간도 바뀌면 안되니깐 상태가 바뀐 경우만 따로 처리
  if (todo.questStatus !== questStatus) {
    updateQuestStatus(todo, questStatus);
  } else {
    todo.updatedAt = new Date().toISOString();
  }

  // 반복 종료후 다시 시작하면 지금 고른 퀘스트가 새 원본이 됨
  if (!todo.repeat && repeat) {
    delete todo.repeatSourceId;
    todo.repeat = true;
    // 예전 퀘스트에 반복을 켰다고 지난 날짜까지 다시 만들면 안되니깐
    todo.repeatGeneratedThrough = repeatDateFormatter.format(new Date());
  }

  // 원본을 다음달로 옮겼으면 그날부터 다시 시작해야겠징
  if (
    todo.repeatGeneratedThrough &&
    values.endDate > todo.repeatGeneratedThrough
  ) {
    delete todo.repeatGeneratedThrough;
  }
  Object.assign(todo, values);
}

// 상태 버튼을 누르면 값 바뀌게
if (questCreateForm) {
  questStatusPicker
    .querySelectorAll("button[data-status]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        questStatusInput.value = button.dataset.status;
        questStatusText.textContent = button.textContent.trim();
        questStatusPicker.open = false;
      });
    });

  questCreateForm.addEventListener("submit", (event) => {
    // 폼을 제출할 때 페이지가 새로고침되지 않게함
    event.preventDefault();

    const formData = new FormData(questCreateForm);
    const title = (formData.get("title") || "").trim();

    // 제목에 공백만 입력했을 때 리턴
    if (!title) {
      showToast("퀘스트 제목을 입력해 주세요.", "error", questCreateDialog);
      document.getElementById("quest-title").focus();
      return;
    }

    const questStatus = formData.get("status") || "todo";
    const isProject = projectCategory.checked && !projectCategory.disabled;
    const repeat = !isProject && fields.repeat.checked;
    const startDate = isProject ? fields.date.value : null;
    const endDate = isProject ? fields.endDate.value : fields.date.value;

    if (!fields.date.value) {
      const message = isProject
        ? "시작일을 선택해 주세요."
        : "수행 날짜를 선택해 주세요.";
      showToast(message, "error", questCreateDialog);
      fields.date.focus();
      return;
    }

    if (isProject && (!endDate || endDate < startDate)) {
      showToast(
        "마감일은 시작일과 같거나 이후로 선택해 주세요.",
        "error",
        questCreateDialog,
      );
      fields.endDate.focus();
      return;
    }

    const todos = loadTodos();
    const values = {
      title,
      description: formData.get("description") || "",
      category: fields.category.value || editingQuest?.category || "공부",
      priority: formData.get("priority") || "medium",
      startDate,
      endDate,
      includeToday: isProject && fields.includeToday.checked,
    };

    if (editingQuest) {
      // 수정하는 사이에 다른 탭에서 지우거나 바꿨으면 덮어쓰지 않기
      const todo = todos.find((item) => item.id === editingQuest.id);
      if (
        !todo ||
        todo.repeatRuleOnly ||
        todo.updatedAt !== editingQuest.updatedAt ||
        todo.questStatus !== editingQuest.questStatus ||
        todo.repeat !== editingQuest.repeat
      ) {
        questCreateDialog.close();
        showToast("퀘스트가 변경됐어요. 목록에서 다시 확인해 주세요.", "error");
        return;
      }

      updateQuest(todo, values, questStatus, repeat);
    } else {
      const timestamp = new Date().toISOString();
      todos.push({
        ...values,
        id: crypto.randomUUID(),
        questStatus,
        createdAt: timestamp,
        updatedAt: timestamp,
        completedAt: questStatus === "done" ? timestamp : null,
        repeat,
      });
    }
    saveTodos(todos);
    questCreateDialog.close();
    showToast(
      editingQuest ? "퀘스트를 수정했어요." : "새로운 퀘스트가 등록되었습니다!",
      "success",
    );
    // 등록창에서 수행 날짜를 바꿨으면 달력도 그날로 이동
    document.dispatchEvent(
      new CustomEvent("quests:changed", { detail: { endDate } }),
    );
  });
}

// 상세보기모달 이벤트

detailDialog?.addEventListener("click", (event) => {
  const button = event.target.closest(
    ".quest-status-options button[data-status], [data-clear-quest]",
  );
  if (!button) return;

  const isClearButton = button.hasAttribute("data-clear-quest");
  const nextStatus = isClearButton ? "done" : button.dataset.status;

  const todos = loadTodos();
  const todo = todos.find(
    (item) => String(item.id) === detailDialog.dataset.questId,
  );
  if (!todo) return;

  // 상태 메뉴에서 선택했을 때만 메뉴를 접어요.
  if (!isClearButton) {
    const picker = button.closest("details");
    picker.open = false;
    picker.querySelector("summary").focus();
  }

  if (todo.questStatus === nextStatus) {
    if (isClearButton) detailDialog.close();
    return;
  }

  updateQuestStatus(todo, nextStatus);
  const timestamp = todo.updatedAt;
  saveTodos(todos);

  if (isClearButton) {
    detailDialog.close();
    showToast("퀘스트를 클리어했어요!", "success");
  } else {
    const statusLabel = questDetailStatusLabels[nextStatus];
    detailDialog.dataset.questStatus = nextStatus;
    detailDialog.querySelector(".quest-detail-status-tag").textContent =
      statusLabel;
    detailDialog.querySelector("#detail-quest-status-text").textContent =
      statusLabel;

    const [, , , updated, completed] = detailDialog.querySelectorAll(
      ".quest-detail-info dd",
    );
    const formattedTime = new Date(timestamp).toLocaleString("ko-KR");
    updated.textContent = formattedTime;
    completed.textContent = todo.completedAt ? formattedTime : "미완료";

    if (nextStatus === "done") {
      showToast("퀘스트를 클리어했어요!", "success", detailDialog);
    }
  }

  document.dispatchEvent(new Event("quests:changed"));
});

const questDetailStatusLabels = {
  todo: "진행 예정",
  inProgress: "진행 중",
  done: "완료",
};

const questDetailRankLabels = {
  high: "S등급 높음",
  medium: "A등급 보통",
  low: "B등급 낮음",
};

function openQuestDetail(todo) {
  if (!detailDialog) return;

  const statusLabel = questDetailStatusLabels[todo.questStatus];

  detailDialog.querySelector(".quest-detail-name").textContent = todo.title;
  deleteDialog.querySelector(".quest-abandon-body > p > span").textContent =
    todo.title;
  detailDialog.querySelector(".quest-detail-description").textContent =
    todo.description || "상세 내용이 없어요.";
  detailDialog.querySelector(".quest-detail-priority").textContent =
    questDetailRankLabels[todo.priority];
  detailDialog.querySelector(".quest-detail-category").textContent =
    todo.category;
  detailDialog.querySelector(".quest-detail-status-tag").textContent =
    statusLabel;
  detailDialog.querySelector("#detail-quest-status-text").textContent =
    statusLabel;

  const [date, repeat, created, updated, completed] =
    detailDialog.querySelectorAll(".quest-detail-info dd");

  date.textContent = todo.startDate
    ? todo.startDate + " ~ " + todo.endDate
    : todo.endDate || "미지정";
  repeat.textContent = todo.repeat ? "예" : "아니요";
  created.textContent = new Date(todo.createdAt).toLocaleString("ko-KR");
  updated.textContent = new Date(todo.updatedAt).toLocaleString("ko-KR");
  completed.textContent = todo.completedAt
    ? new Date(todo.completedAt).toLocaleString("ko-KR")
    : "미완료";

  detailDialog.dataset.questId = todo.id;
  detailDialog.dataset.priority = todo.priority;
  detailDialog.dataset.questStatus = todo.questStatus;
  detailDialog.showModal();
}

// 카테고리
const categoryDialog = document.querySelector("#quest-create-dialog");
if (categoryDialog) {
  const categoryList = categoryDialog.querySelector(".quest-category-list");
  const categoryInput = categoryDialog.querySelector("#new-category");
  const categoryAddButton = categoryDialog.querySelector("[data-add-category]");
  const categoryCount = categoryDialog.querySelector("#quest-category-count");
  const categoryTemplate = document.querySelector("#quest-category-template");

  function updateCategoryCount() {
    const radios = categoryList.querySelectorAll(
      'input[name="category"]:not([data-old-category] input)',
    );
    categoryCount.textContent = radios.length;
  }

  categoryAddButton.addEventListener("click", () => {
    const name = categoryInput.value.trim();
    const radios = categoryList.querySelectorAll(
      'input[name="category"]:not([data-old-category] input)',
    );

    if (!name) {
      showToast("카테고리 이름을 입력해 주세요.", "error", questCreateDialog);
      return;
    }

    if (radios.length >= 12) {
      showToast(
        "카테고리는 최대 12개까지 추가할 수 있어요.",
        "error",
        questCreateDialog,
      );
      return;
    }

    if ([...fields.category].some((radio) => radio.value === name)) {
      showToast("이미 있는 카테고리예요.", "error", questCreateDialog);
      return;
    }
    appendCategory(name);
    saveCategoryList();
    showToast(`‘${name}’ 카테고리를 추가했어요.`, "success", questCreateDialog);
    categoryInput.value = "";
    updateCategoryCount();
  });

  function appendCategory(name) {
    const item = categoryTemplate.content.firstElementChild.cloneNode(true);
    item.querySelector('input[name="category"]').value = name;
    item.querySelector(".quest-category-name").textContent = name;

    const removeButton = item.querySelector("[data-remove-category]");
    removeButton.dataset.removeCategory = name;
    removeButton.setAttribute("aria-label", `${name} 카테고리 삭제`);

    categoryList.append(item);
  }

  function saveCategoryList() {
    const names = Array.from(
      categoryList.querySelectorAll("[data-remove-category]"),
      (button) => button.dataset.removeCategory,
    );

    saveCustomCategories(names);
  }

  categoryList.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-category]");
    if (!removeButton) return;

    const item = removeButton.parentElement;
    const wasSelected = item.querySelector('input[name="category"]').checked;
    item.remove();
    saveCategoryList();
    showToast("카테고리를 삭제했어요.", "error", questCreateDialog);

    if (wasSelected) {
      categoryList.querySelector('input[name="category"]').checked = true;
    }

    updateCategoryCount();
  });
  // 직접 추가해둔 장기 프로젝트가 있으면 두번 나오지 않게 하기
  for (const name of loadCustomCategories()) {
    if (name !== projectCategory.value) appendCategory(name);
  }
  updateCategoryCount();
}

// 토스트 함수
const toastTimers = new WeakMap();

function showToast(message, type = "info", container = document.body) {
  let toast = container.querySelector(":scope > .app-toast");

  if (!toast) {
    toast = document.createElement("p");
    toast.className = "app-toast";
    container.append(toast);

    if (container instanceof HTMLDialogElement) {
      container.addEventListener("close", () => {
        clearTimeout(toastTimers.get(container));
        toast.hidden = true;
      });
    }
  }

  clearTimeout(toastTimers.get(container));
  toast.dataset.type = type;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.hidden = false;
  toast.textContent = message;

  toastTimers.set(
    container,
    setTimeout(() => {
      toast.hidden = true;
    }, 2500),
  );
}

// 퀘스트 삭제하기
const confirmQuestDelete = deleteDialog?.querySelector("button.abandon");

confirmQuestDelete?.addEventListener("click", () => {
  const questId = detailDialog?.dataset.questId;
  if (!questId) return;

  const todos = loadTodos();
  const target = todos.find((todo) => String(todo.id) === questId);
  if (!target) return;

  // 반복 원본 삭제시 다음 퀘스트를 생성할 기준이 사라짐
  // 원본은 반복 규칙으로만 남기고 개별 퀘스트는 삭제
  if (target.repeat && !target.repeatSourceId) {
    target.repeatRuleOnly = true;
    saveTodos(todos);
  } else {
    saveTodos(todos.filter((todo) => todo !== target));
  }

  deleteDialog.close();
  detailDialog.close();

  document.dispatchEvent(new Event("quests:changed"));
  showToast("퀘스트를 포기했습니다.", "error");
});

// /* ---------- 모바일 검색·필터·정렬 모달 ----------
const filterDialog = document.getElementById("filter-dialog");
const filterOpenButton = document.querySelector(".main-filter-button");
const modalSearchInput = document.getElementById("filter-search");
const modalSearchClear = document.getElementById("filter-search-clear");
const modalCategoryList = document.getElementById("filter-category-list");
const modalPriorityList = document.getElementById("filter-priority-list");
const modalTodayCheck = document.getElementById("filter-today");
const modalRepeatCheck = document.getElementById("filter-repeat");
const modalSort = document.getElementById("filter-sort-key");
const modalSortReset = document.getElementById("filter-sort-reset");
const modalResetAll = document.getElementById("filter-reset-all");
const modalApplyButton = document.getElementById("filter-apply");

// PC 우선순위 select의 순서: 0 우선순위(전체), 1 S·높음, 2 A·보통, 3 B·낮음
const PRIORITY_INDEX = { 전체: 0, 높음: 1, 보통: 2, 낮음: 3 };
const modalToolbarSelects = document.querySelectorAll(".main-toolbar-select");
const pcPrioritySelect = modalToolbarSelects[0];
const pcSortSelect = modalToolbarSelects[1];

/* ---------- 열기 / 닫기 (<dialog>) ---------- */
function openFilterDialog() {
  loadModalFromPage();
  filterDialog.showModal();
  document.body.style.overflow = "hidden";
}

filterDialog.addEventListener("close", () => {
  document.body.style.overflow = "";
});

filterOpenButton.addEventListener("click", openFilterDialog);
filterDialog.addEventListener("click", (event) => {
  // 배경(dialog 자체)이나 닫기 버튼을 누르면 닫아요.
  if (
    event.target === filterDialog ||
    event.target.closest("[data-close-filter]")
  ) {
    filterDialog.close();
  }
});

/* ---------- 단일 선택 그룹 (카테고리 칩, 우선순위) ---------- */
function selectModalOption(list, value) {
  list.querySelectorAll("[data-value]").forEach((button) => {
    const isOn = button.dataset.value === value;
    button.classList.toggle("is-active", isOn);
    button.setAttribute("aria-checked", isOn);
  });
}

function getModalActiveValue(list) {
  const active = list.querySelector(".is-active");
  return active ? active.dataset.value : "전체";
}

/* ---------- PC select → 모달 ---------- */
// 카테고리 칩: PC 카테고리 select의 option을 그대로 사용
function renderModalCategoryChips() {
  const categories = [...categorySelect.options]
    .slice(1)
    .map((option) => option.value);
  const selected =
    categorySelect.selectedIndex > 0 ? categorySelect.value : "전체";

  modalCategoryList.innerHTML = ["전체", ...categories]
    .map(
      (category) =>
        `<button type="button" class="filter-chip" data-value="${escapeHtml(category)}" role="radio" aria-checked="false">${escapeHtml(category)}</button>`,
    )
    .join("");
  selectModalOption(modalCategoryList, selected);
}

// 정렬 select: PC 정렬 select의 option을 그대로 사용
function renderModalSortOptions() {
  modalSort.innerHTML = [...pcSortSelect.options]
    .map(
      (option, index) =>
        `<option value="${index}">${escapeHtml(option.textContent)}</option>`,
    )
    .join("");
  modalSort.value = pcSortSelect.selectedIndex;
}

const modalSearchInputs = document.querySelectorAll(".main-toolbar-search");
function loadModalFromPage() {
  modalSearchInput.value = modalSearchInputs[0]
    ? modalSearchInputs[0].value
    : "";

  renderModalCategoryChips();

  const priorityName =
    Object.keys(PRIORITY_INDEX).find(
      (name) => PRIORITY_INDEX[name] === pcPrioritySelect.selectedIndex,
    ) ?? "전체";
  selectModalOption(modalPriorityList, priorityName);

  modalTodayCheck.checked = Boolean(modalTodayCheck.checked);
  modalRepeatCheck.checked = Boolean(modalRepeatCheck.checked);

  renderModalSortOptions();
  updateModalView();
}

/* ---------- 모달 → PC select (바뀔 때마다 반영) ---------- */
function applyModalToPage() {
  const keyword = modalSearchInput.value;
  modalSearchInputs.forEach((input) => {
    input.value = keyword;
  });

  pcPrioritySelect.selectedIndex =
    PRIORITY_INDEX[getModalActiveValue(modalPriorityList)] ?? 0;

  const category = getModalActiveValue(modalCategoryList);
  if (category === "전체") categorySelect.selectedIndex = 0;
  else categorySelect.value = category;

  pcSortSelect.selectedIndex = Number(modalSort.value);

  extraFilter.today = modalTodayCheck.checked;
  extraFilter.repeat = modalRepeatCheck.checked;

  renderHome();
  updateModalView();
}

/* ---------- 모달 화면 갱신 (검색 지우기 버튼, 결과 개수) ---------- */
function updateModalView() {
  modalSearchClear.hidden = modalSearchInput.value === "";
  const count = getFilteredAndSortedTodos(loadVisibleTodos()).length;
  modalApplyButton.textContent = `결과 ${count}개 보기`;
}

/* ---------- 이벤트 ---------- */
[modalCategoryList, modalPriorityList].forEach((list) => {
  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-value]");
    if (!button) return;
    selectModalOption(list, button.dataset.value);
    applyModalToPage();
  });
});

modalSearchInput.addEventListener("input", applyModalToPage);
modalSearchClear.addEventListener("click", () => {
  modalSearchInput.value = "";
  modalSearchInput.focus();
  applyModalToPage();
});

[modalTodayCheck, modalRepeatCheck].forEach((check) => {
  check.addEventListener("change", applyModalToPage);
});

modalSort.addEventListener("change", applyModalToPage);

// 정렬만 초기화: PC의 초기화 버튼 동작을 그대로 실행해요.
modalSortReset.addEventListener("click", () => {
  resetButtons[0].click();
  loadModalFromPage();
});

// 전체 초기화: PC 초기화 + 모달에만 있는 체크박스까지 모두 초기화해요.
modalResetAll.addEventListener("click", () => {
  extraFilter.today = false;
  extraFilter.repeat = false;
  resetButtons[0].click();
  loadModalFromPage();
});

// 결과 보기: 이미 PC 화면과 연동돼 있으니 모달만 닫아요.
modalApplyButton.addEventListener("click", () => filterDialog.close());

// 퀘스트 이동·수정 등으로 보드가 다시 그려질 때 결과 개수도 갱신해요.
document.addEventListener("quests:changed", () => {
  if (filterDialog.open) updateModalView();
});

// 모바일 전용: 열린 채로 화면이 PC 크기로 바뀌면(필터 버튼이 숨겨지면) 모달을 닫아요.
window.addEventListener("resize", () => {
  if (filterDialog.open && filterOpenButton.offsetParent === null) {
    filterDialog.close();
  }
});
