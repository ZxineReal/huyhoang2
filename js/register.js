document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("form");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const firstName = document.querySelector(".first_name").value.trim();
    const secondName = document.querySelector(".second_name").value.trim();
    const accountName = document.querySelector(".account_name").value.trim();
    const phoneNumber = document.querySelector(".phone_number").value.trim();
    const email = document.querySelector(".email").value.trim();
    const password = document.querySelector(".password").value;
    const confirmPassword = document.querySelector(".confirm_password").value;
    const rewardPoints = 0;

    clearErrors();
    let isValid = true;

    if (!firstName) {
      showError(".first_name_error", "Họ không được để trống");
      isValid = false;
    }
    if (!secondName) {
      showError(".second_name_error", "Tên không được để trống");
      isValid = false;
    }
    if (!accountName) {
      showError(".account_name_error", "Tên tài khoản không được để trống");
      isValid = false;
    }

    if (!phoneNumber) {
      showError(".phone_number_error", "Số điện thoại không được để trống");
      isValid = false;
    } else if (!/^\d{9,11}$/.test(phoneNumber)) {
      showError(".phone_number_error", "Số điện thoại không hợp lệ");
      isValid = false;
    }

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      showError(".email_error", "Email không hợp lệ");
      isValid = false;
    }

    if (password.length < 6) {
      showError(".password_error", "Mật khẩu tối thiểu 6 ký tự");
      isValid = false;
    }

    if (!confirmPassword) {
      showError(".confirm_password_error", "Mật khẩu tối thiểu 6 ký tự");
      isValid = false;
    }

    if (password !== confirmPassword) {
      showError(".confirm_password_error", "Xác nhận mật khẩu không khớp");
      isValid = false;
    }

    if (!isValid) return;

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const isAccountTaken = users.some((u) => u.accountName === accountName);
    const isEmailTaken = users.some((u) => u.email === email);
    const isPhoneTaken = users.some((u) => u.phoneNumber === phoneNumber);

    if (isAccountTaken) {
      showError(".account_name_error", "Tên tài khoản đã tồn tại");
      return;
    }
    if (isEmailTaken) {
      showError(".email_error", "Email đã được đăng ký");
      return;
    }
    if (isPhoneTaken) {
      showError(".phone_number_error", "Số điện thoại đã được đăng ký");
      return;
    }

    const newUser = {
      firstName,
      secondName,
      accountName,
      phoneNumber,
      email,
      password,
      bookedTicket: [],
      rewardPoints,
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    Swal.fire({
      icon: "success",
      title: "Đăng ký thành công!",
      text: "Vui lòng đăng nhập.",
      confirmButtonText: "OK",
      customClass: {
        popup: "my-swal-popup",
        title: "my-swal-title",
        confirmButton: "my-confirm-button",
      },
    }).then(() => {
      window.location.href = "./log_in.html";
    });

    form.reset();
  });

  function showError(selector, message) {
    document.querySelector(selector).textContent = message;
  }

  function clearErrors() {
    document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
  }
});
