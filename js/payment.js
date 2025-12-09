const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const header = document.querySelector(".header");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let users = JSON.parse(localStorage.getItem("users")) || [];

btnRegister.addEventListener("click", function () {
  window.location.href = "../pages/register.html";
});

btnLogin.addEventListener("click", function () {
  window.location.href = "../pages/log_in.html";
});

headerLogo.addEventListener("click", function () {
  window.location.href = "../pages/homepages.html";
});

if (currentUser) {
  headerBtns.classList.add("hidden");
  userElement.classList.remove("hidden");
} else {
  headerBtns.classList.remove("hidden");
  userElement.classList.add("hidden");
}

function renderUser() {
  if (!currentUser) return;

  const htmls = `
    <button id="user-btn" class="user-btn cursor-pt">
      <i class="fa-solid fa-user"> </i>${currentUser.firstName} ${currentUser.secondName} 
      <i class="fa-solid fa-caret-down"></i>
    </button>
    <div id="dropdown" class="dropdown hidden">
      <a class="cursor-pt hover-cl-red" href="../pages/user_manager.html">Thông tin cá nhân</a>
      <p id="logout" class="cursor-pt hover-cl-red">Đăng xuất</p>
    </div>
  `;
  userElement.innerHTML = htmls;

  const userBtnNew = document.querySelector("#user-btn");
  const dropdownNew = document.querySelector("#dropdown");
  const logoutNew = document.querySelector("#logout");

  userBtnNew.addEventListener("click", function () {
    dropdownNew.classList.toggle("hidden");
  });

  logoutNew.addEventListener("click", function () {
    localStorage.removeItem("currentUser");
    headerBtns.classList.remove("hidden");
    userElement.classList.add("hidden");
    dropdownNew.classList.add("hidden");
    window.location.reload();
  });
}
renderUser();

function renderPaymentInfo() {
  const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo")) || {};
  const movieName = bookingInfo.movieName || "Phim không xác định";
  const selectedDate = bookingInfo.selectedDate || "Ngày không xác định";
  const selectedTime = bookingInfo.selectedTime || "Giờ không xác định";
  const selectedSeats = bookingInfo.selectedSeats || "Chưa có ghế nào";
  const seatCount = bookingInfo.seatCount || 0;
  const totalPrice = bookingInfo.totalPrice || "0";
  const showtime = `${selectedTime} - ${selectedDate}`;
  const seatCategory =
    selectedSeats !== "Chưa có ghế nào"
      ? `Ghế (${selectedSeats})`
      : "Không có ghế";
  const formattedPrice = parseInt(totalPrice).toLocaleString("vi-VN") + "đ";

  document.getElementById(
    "movie-name"
  ).textContent = `${movieName} - T13 - Phụ đề`;
  document.getElementById("showtime").textContent = showtime;
  document.getElementById("seats").textContent = selectedSeats;
  document.getElementById("seat-category").textContent = seatCategory;
  document.getElementById("seat-count").textContent = seatCount;
  document.getElementById("total-price").textContent = formattedPrice;
  document.getElementById("payment-amount").textContent = formattedPrice;
  document.getElementById("total-amount").textContent = formattedPrice;
}

function saveBookedSeats() {
  const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo")) || {};
  const selectedSeats = bookingInfo.selectedSeats || "";
  const selectedDate = bookingInfo.selectedDate || "";
  const selectedTime = bookingInfo.selectedTime || "";
  const movieName = bookingInfo.movieName || "";
  const seatCount = bookingInfo.seatCount || 0;
  const totalPrice = bookingInfo.totalPrice || "0";

  if (selectedSeats && selectedDate && selectedTime && movieName) {
    let bookedSeatsData =
      JSON.parse(localStorage.getItem("bookedSeatsData")) || {};
    const bookingKey = `${movieName}_${selectedDate}_${selectedTime}`;

    if (!bookedSeatsData[bookingKey]) {
      bookedSeatsData[bookingKey] = [];
    }

    const seatsArray = selectedSeats.split(", ");
    bookedSeatsData[bookingKey] = [
      ...new Set([...bookedSeatsData[bookingKey], ...seatsArray]),
    ];

    localStorage.setItem("bookedSeatsData", JSON.stringify(bookedSeatsData));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderPaymentInfo();
  const btnThanhToan = document.querySelector(".btn-thanhtoan");
  if (btnThanhToan) {
    btnThanhToan.addEventListener("click", () => {
      const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo"));
      saveBookedSeats();
      addTicketToUser(bookingInfo);
      localStorage.removeItem("bookingInfo");
      window.location.href = "../pages/payment_success.html";
    });
  }
});

function addTicketToUser(ticket) {
  const userIndex = users.findIndex((user) => user.email === currentUser.email);
  if (userIndex !== -1) {
    const user = users[userIndex];

    if (typeof user.rewardPoints !== "number") {
      user.rewardPoints = 0;
    }

    user.bookedTicket.push(ticket);

    const seatCount = ticket.seatCount || 0;
    const bonusPoints = seatCount * 5;
    user.rewardPoints += bonusPoints;

    users[userIndex] = user;
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(user));
  }
}
