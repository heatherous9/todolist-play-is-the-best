const dialog = document.querySelector("#quest-create-dialog");
const detailDialog = document.querySelector("#quest-detail-dialog");

// 퀘스트 등록 모달
// 퀘스트 등록버튼 눌렀을 때 켜지게
document.querySelectorAll("[data-open-quest]").forEach((button) => {
  button.addEventListener("click", () => {
    dialog.querySelector("#repeat").checked = false;
    dialog.showModal();
  });
});

// 퀘스트 상세보기 모달
// 버튼 눌렀을 때 모달 켜지게
document.querySelectorAll("[data-open-quest-detail]").forEach((button) => {
  button.addEventListener("click", () => {
    detailDialog.showModal();
  });
});

// 닫기 버튼 눌렀을 때, 바깥부분 눌렀을 때 꺼지게
[dialog, detailDialog].forEach((modal) => {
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
