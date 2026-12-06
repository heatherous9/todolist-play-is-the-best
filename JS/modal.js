const dialog = document.querySelector("#quest-create-dialog");
const detailDialog = document.querySelector("#quest-detail-dialog");
const rewardDialog = document.querySelector("#quest-reward-dialog");
const deleteDialog = document.querySelector("#quest-delete-dialog");
const repeatDialog = document.querySelector("#quest-repeat-dialog");
const repeatDeleteDialog = document.querySelector(
  "#quest-repeat-delete-dialog",
);

// 버튼 눌렀을 때 각 모달 켜지게
const modalOpen = [
  ["[data-open-quest]", dialog],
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

// 퀘스트 등록 모달에서 처음엔 반복 해제상태로 두기
document.querySelectorAll("[data-open-quest]").forEach((button) => {
  button.addEventListener("click", () => {
    dialog.querySelector("#repeat").checked = false;
  });
});

// 닫기 버튼 눌렀을 때, 바깥부분 눌렀을 때 꺼지게
[
  dialog,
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
