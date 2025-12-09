document.addEventListener("DOMContentLoaded", function () {
  const btnRegister = document.querySelector("#btn-register");
  const btnLogin = document.querySelector("#btn-login");
  const headerLogo = document.querySelector(".header-logo");
  const headerBtns = document.querySelector("#header-buttons");
  const userElement = document.querySelector("#user");

  let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
  if (!currentUser) window.location.href = "../pages/homepages.html";

  if (btnRegister)
    btnRegister.addEventListener("click", () => {
      window.location.href = "../pages/register.html";
    });

  if (btnLogin)
    btnLogin.addEventListener("click", () => {
      window.location.href = "../pages/log_in.html";
    });

  if (headerLogo)
    headerLogo.addEventListener("click", () => {
      window.location.href = "../pages/homepages.html";
    });

  const updateUserState = () => {
    headerBtns?.classList.toggle("hidden", !!currentUser);
    userElement?.classList.toggle("hidden", !currentUser);
  };
  updateUserState();

  const renderUser = () => {
    if (!currentUser || !userElement) return;

    userElement.innerHTML = `
      <button id="user-btn" class="user-btn cursor-pt">
        <i class="fa-solid fa-user"></i> ${currentUser.firstName} ${currentUser.secondName}
        <i class="fa-solid fa-caret-down"></i>
      </button>
      <div id="dropdown" class="dropdown hidden">
        <a class="cursor-pt hover-cl-red" href="../pages/user_manager.html">Thông tin cá nhân</a>
        <p id="logout" class="cursor-pt hover-cl-red">Đăng xuất</p>
      </div>
    `;

    document.querySelector("#user-btn")?.addEventListener("click", () => {
      document.querySelector("#dropdown")?.classList.toggle("hidden");
    });
    document.querySelector("#logout")?.addEventListener("click", () => {
      localStorage.removeItem("currentUser");
      window.location.reload();
    });
  };
  renderUser();

  const userInfoForm = document.querySelector("form");
  document.querySelector(".first_name").value = currentUser.firstName || "";
  document.querySelector(".second_name").value = currentUser.secondName || "";
  document.querySelector(".phone_number").value = currentUser.phoneNumber || "";
  document.querySelector(".address").value = currentUser.address || "";
  document.querySelector(".user_account_name").value =
    currentUser.accountName || "";
  document.querySelector(".email").value = currentUser.email || "";

  const paidTicketTable = document.querySelector(".paid_ticket_history");
  const renderTicketHistory = () => {
    if (!currentUser?.bookedTicket?.length) {
      paidTicketTable.innerHTML = `
        <tbody>
          <tr><td colspan="4" style="text-align: center">Chưa có lịch sử giao dịch</td></tr>
        </tbody>
      `;
      return;
    }
    const rows = currentUser.bookedTicket
      .map(
        (ticket) => `
        <tr>
          <td>${ticket.selectedDate} ${ticket.selectedTime}</td>
          <td>${ticket.movieName}</td>
          <td>${ticket.seatCount}</td>
          <td>${ticket.totalPrice.toLocaleString()} VND</td>
        </tr>
      `
      )
      .join("");
    paidTicketTable.innerHTML = `
      <thead>
        <tr>
          <th>Thời gian</th>
          <th>Tên phim</th>
          <th>Số vé</th>
          <th>Tổng tiền</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    `;
  };

  const renderBonusPoints = () => {
    const pointsSection = document.querySelector(".bonus_points_history");
    if (!pointsSection) return;

    const tickets = currentUser.bookedTicket || [];
    if (!tickets.length) {
      pointsSection.innerHTML = `
        <table>
          <tbody>
            <tr><td colspan="4" style="text-align: center">Chưa có điểm thưởng nào</td></tr>
          </tbody>
        </table>
      `;
      return;
    }
    const rows = tickets
      .map((ticket) => {
        const dateTime = `${ticket.selectedDate} ${ticket.selectedTime}`;
        const count = ticket.seatCount || 0;
        const earnedPoints = count * 5;
        return `
          <tr>
            <td style="color: white;" >${dateTime}</td>
            <td style="color: white;" >${ticket.movieName}</td>
            <td style="color: white;" >${count}</td>
            <td style="color: white;" >${earnedPoints} điểm</td>
          </tr>
        `;
      })
      .join("");
    pointsSection.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Thời gian đặt vé</th>
            <th>Tên phim</th>
            <th>Số vé</th>
            <th>Điểm cộng</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  };

  // Tabs setup
  const sections = {
    info: {
      element: userInfoForm,
      button: document.querySelector("#default_chose"),
    },
    tickets: {
      element: paidTicketTable,
      button: document.querySelectorAll(".triplet_button")[1],
      render: renderTicketHistory,
    },
    points: {
      element: document.querySelector(".bonus_points_history"),
      button: document.querySelectorAll(".triplet_button")[2],
      render: renderBonusPoints,
    },
  };

  const switchTab = (activeTab) => {
    Object.values(sections).forEach(({ element }) => {
      element.style.display = "none";
    });
    document
      .querySelectorAll(".triplet_button")
      .forEach((btn) => btn.classList.remove("active_button"));

    activeTab.element.style.display =
      activeTab === sections.info ? "block" : "table";
    activeTab.button.classList.add("active_button");
    if (activeTab.render) activeTab.render();

    const saveBtn = document.querySelector(".confirm_button");
    const changePasswordBtn = document.querySelector(".change_password_button");
    const showPersonal = activeTab === sections.info;
    if (saveBtn) saveBtn.style.display = showPersonal ? "inline-block" : "none";
    if (changePasswordBtn)
      changePasswordBtn.style.display = showPersonal ? "inline-block" : "none";
  };

  sections.info.button.addEventListener("click", () =>
    switchTab(sections.info)
  );
  sections.tickets.button.addEventListener("click", () =>
    switchTab(sections.tickets)
  );
  sections.points.button.addEventListener("click", () =>
    switchTab(sections.points)
  );
  switchTab(sections.info);

  const changePasswordForm = document.querySelector(".change_password");
  document
    .querySelector(".change_password_button")
    .addEventListener("click", () => {
      changePasswordForm.style.display = "block";
    });
  document.querySelector(".x_icon").addEventListener("click", () => {
    changePasswordForm.style.display = "none";
  });

  document
    .querySelector(".submit_password")
    .addEventListener("click", async (e) => {
      e.preventDefault();
      const oldPass = document.querySelector(".recent_password").value;
      const newPass = document.querySelector(".new_password").value;
      const confirmPass = document.querySelector(".confirm_new_password").value;

      if (oldPass !== currentUser.password) {
        Swal.fire("Lỗi", "Mật khẩu cũ không đúng", "error");
        return;
      }
      if (newPass !== confirmPass) {
        Swal.fire("Lỗi", "Mật khẩu mới không khớp", "warning");
        return;
      }

      const result = await Swal.fire({
        title: "Bạn có chắc chắn muốn đổi mật khẩu?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Đồng ý",
        cancelButtonText: "Hủy",
        customClass: {
          popup: "my-swal-popup",
          title: "my-swal-title",
          confirmButton: "my-confirm-button",
        },
      });

      if (result.isConfirmed) {
        const updatedUser = { ...currentUser, password: newPass };

        localStorage.setItem("currentUser", JSON.stringify(updatedUser));

        const users = JSON.parse(localStorage.getItem("users")) || [];
        const updatedUsers = users.map((user) =>
          user.accountName === currentUser.accountName ? updatedUser : user
        );
        localStorage.setItem("users", JSON.stringify(updatedUsers));

        currentUser = updatedUser;

        Swal.fire({
          icon: "success",
          title: "Đổi mật khẩu thành công!",
          confirmButtonText: "OK",
          customClass: {
            popup: "my-swal-popup",
            title: "my-swal-title",
            confirmButton: "my-confirm-button",
          },
        });
        changePasswordForm.style.display = "none";
      }
    });

  document
    .querySelector(".confirm_button")
    .addEventListener("click", async (e) => {
      e.preventDefault();
      const result = await Swal.fire({
        title: "Bạn có chắc chắn muốn cập nhật thông tin?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Đồng ý",
        cancelButtonText: "Hủy",
        customClass: {
          popup: "my-swal-popup",
          title: "my-swal-title",
          confirmButton: "my-confirm-button",
        },
      });

      if (result.isConfirmed) {
        const updatedUser = {
          ...currentUser,
          firstName: document.querySelector(".first_name").value,
          secondName: document.querySelector(".second_name").value,
          phoneNumber: document.querySelector(".phone_number").value,
          address: document.querySelector(".address").value,
        };
        const users = JSON.parse(localStorage.getItem("users")).map((user) =>
          user.accountName === currentUser.accountName ? updatedUser : user
        );
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("currentUser", JSON.stringify(updatedUser));
        currentUser = updatedUser;

        Swal.fire({
          icon: "success",
          title: "Chỉnh sửa thông tin thành công!",
          confirmButtonText: "OK",
          customClass: {
            popup: "my-swal-popup",
            title: "my-swal-title",
            confirmButton: "my-confirm-button",
          },
        });
      }
    });
});
