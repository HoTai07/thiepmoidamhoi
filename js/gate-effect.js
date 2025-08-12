document.addEventListener("DOMContentLoaded", function () {
    const centerImage = document.querySelector(".center-image");
    const leftGate = document.querySelector(".gate.left");
    const rightGate = document.querySelector(".gate.right");
    const sideLeft = document.querySelector(".side-bg.left");
    const sideRight = document.querySelector(".side-bg.right");
    const mainContent = document.getElementById("main-content");

    // 1s sau khi load -> chữ Song Hỷ mờ đi
    setTimeout(() => {
      centerImage.classList.add("fade-out");

      // 1s sau -> mở cửa
      setTimeout(() => {
        leftGate.classList.add("open");
        rightGate.classList.add("open");

        // 2s sau khi mở cửa -> đổi màu nền + hiện nội dung
        setTimeout(() => {
          sideLeft.style.backgroundColor = "#f5f0e1";
          sideRight.style.backgroundColor = "#f5f0e1";
          mainContent.style.display = "block";
        }, 2000);

      }, 1000);
    }, 1000);
  });