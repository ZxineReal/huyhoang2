document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.querySelector(".email").value.trim();
    const password = document.querySelector(".password").value;

    clearErrors();
    let isValid = true;

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      showError(".email_error", "Email không hợp lệ");
      isValid = false;
    }

    if (password.length < 6) {
      showError(".password_error", "Mật khẩu tối thiểu 6 ký tự");
      isValid = false;
    }

    if (!isValid) return;

    const adminData = JSON.parse(localStorage.getItem("admin"));
    if (adminData && adminData.email === email) {
      if (adminData.password !== password) {
        showError(".password_error", "Sai mật khẩu Admin!");
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Chào mừng Admin!",
        text: "Bạn sẽ được chuyển hướng.",
        confirmButtonText: "OK",
        customClass: {
          popup: "my-swal-popup",
          title: "my-swal-title",
          confirmButton: "my-confirm-button",
        },
      }).then(() => {
        window.location.href = "../pages/dashboard.html";
      });
      return;
    }

    const userList = JSON.parse(localStorage.getItem("users")) || [];
    const foundUser = userList.find((user) => user.email === email);

    if (!foundUser) {
      showError(".email_error", "Tài khoản không tồn tại!");
      return;
    }

    if (foundUser.password !== password) {
      showError(".password_error", "Sai mật khẩu!");
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(foundUser));

    Swal.fire({
      icon: "success",
      title: "Đăng nhập thành công!",
      confirmButtonText: "OK",
      customClass: {
        popup: "my-swal-popup",
        title: "my-swal-title",
        confirmButton: "my-confirm-button",
      },
    }).then(() => {
      window.location.href = "./homepages.html";
    });

    form.reset();
  });

  function showError(selector, message) {
    const errorElement = document.querySelector(selector);
    errorElement.textContent = message;
  }

  function clearErrors() {
    document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
  }
});
