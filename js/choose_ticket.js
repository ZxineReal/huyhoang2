function showSeatSection() {
  const section = document.getElementById("seat-section");
  if (section) {
    section.style.display = "block";
    section.scrollIntoView({ behavior: "smooth" });
  }
}

function hideSeatSection() {
  const section = document.getElementById("seat-section");
  if (section) {
    section.style.display = "none";
  }
}

const layout = [
  "A1 A2 A3 A4 A5 A6 A7 A8 A9 A10 A11 A12 A13 A14 A15",
  "B1 B2 B3 B4 B5 B6 B7 B8 B9 B10 B11 B12 B13 B14 B15",
  "C1 C2 C3 C4 C5 C6 C7 C8 C9 C10 C11 C12 C13 C14 C15",
  "D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12 D13 D14 D15",
  "E1 E2 E3 E4 E5 E6 E7 E8 E9 E10 E11 E12 E13 E14 E15",
  "F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 F13 F14 F15",
  "G1 G2 G3 G4 G5 G6 G7 G8 G9 G10 G11 G12 G13 G14 G15",
  "H1 H2 H3 H4 H5 H6 H7 H8 H9 H10 H11 H12 H13 H14 H15",
  "I1 I2 I3 I4 I5 I6 I7 I8 I9 I10 I11 I12 I13 I14 I15",
  "J1 J2 J3 J4 J5 J6 J7 J8 J9 J10 J11 J12 J13 J14 J15",
  "K1 K2 K3 K4 K5 K6 K7 K8 K9 K10 K11 K12 K13 K14 K15",
];

const seatContainer = document.getElementById("seat-container");

function updateSelectedSeats() {
  const selectedSeats = document.querySelectorAll(".seat.selected");
  const selectedSeatsDiv = document.getElementById("selected-seats");
  const totalPriceSpan = document.getElementById("total-price");

  let total = 0;
  let seatList = [];

  selectedSeats.forEach((seat) => {
    seatList.push(seat.innerText);
    total += seat.classList.contains("custom") ? 75000 : 70000;
  });

  selectedSeatsDiv.innerText =
    seatList.length > 0 ? seatList.join(", ") : "Chưa có ghế nào";
  totalPriceSpan.textContent =
    selectedSeats.length === 0 ? "0" : `${total.toLocaleString("vi-VN")} đ`;
}

function selectShowtime(button) {
  const buttons = document.querySelectorAll(".showtime-btn");
  buttons.forEach((btn) => {
    btn.classList.remove("bg-red-600");
    btn.classList.add("bg-gray-800");
  });

  button.classList.remove("bg-gray-800");
  button.classList.add("bg-red-600");

  const currentMovie = JSON.parse(localStorage.getItem("currentMovie")) || {};
  currentMovie.selectedTime = button.getAttribute("data-time");
  localStorage.setItem("currentMovie", JSON.stringify(currentMovie));
  console.log("Selected time:", currentMovie.selectedTime);
}

function selectDate(button) {
  const buttons = document.querySelectorAll(".date-btn");
  buttons.forEach((btn) => {
    btn.classList.remove("bg-red-600");
    btn.classList.add("bg-gray-800");
  });

  button.classList.remove("bg-gray-800");
  button.classList.add("bg-red-600");

  const currentMovie = JSON.parse(localStorage.getItem("currentMovie")) || {};
  currentMovie.selectedDate = button.getAttribute("data-date");
  localStorage.setItem("currentMovie", JSON.stringify(currentMovie));
  console.log("Selected date:", currentMovie.selectedDate);
}

function createSeatElement(seatId) {
  const seat = document.createElement("div");
  seat.classList.add("seat", "available");
  seat.innerText = seatId;

  const currentMovie = JSON.parse(localStorage.getItem("currentMovie")) || {};
  const movieName = currentMovie.name || "";
  const selectedDate = currentMovie.selectedDate || "";
  const selectedTime = currentMovie.selectedTime || "";

  const bookedSeatsData =
    JSON.parse(localStorage.getItem("bookedSeatsData")) || {};
  const bookingKey = `${movieName}_${selectedDate}_${selectedTime}`;
  const bookedSeats = bookedSeatsData[bookingKey] || [];

  if (bookedSeats.includes(seatId)) {
    seat.classList.remove("available");
    seat.classList.add("booked");
    seat.style.pointerEvents = "none";
    return seat;
  }

  if (/^[D-J](1[0-2]|[3-9])$/.test(seatId)) {
    seat.classList.add("custom");
  }

  seat.onclick = function () {
    seat.classList.toggle("selected");
    updateSelectedSeats();
  };

  return seat;
}

function renderSeatLayout() {
  seatContainer.innerHTML = "";
  layout.forEach((row) => {
    const rowDiv = document.createElement("div");
    rowDiv.className = "flex gap-1";
    row.split(" ").forEach((seatId) => {
      rowDiv.appendChild(createSeatElement(seatId));
    });
    seatContainer.appendChild(rowDiv);
  });
}

const bgr = document.querySelector("#bgr");

function renderMovieDetails(id) {
  const currentMovie = JSON.parse(localStorage.getItem("currentMovie"));
  if (!currentMovie) return;

  const movieDetails = document.querySelector("#movie-details");

  const imageSrc = currentMovie.imageData?.startsWith("data:image")
    ? currentMovie.imageData
    : "/assets/images/image.png";

  const htmls = `
    <div class="flex flex-col lg:flex-row items-start gap-6 mb-10 p-4 rounded-xl shadow text-white">
      <img src="${imageSrc}" alt="Poster phim" class="w-full lg:w-1/4 max-w-xs rounded-lg shadow-md">
      <div class="flex-1">
        <h2 class="text-3xl font-semibold mb-2">${currentMovie.name}</h2>
        <p class="text-sm text-gray-300 mb-2">
          <span class="font-medium">
          Thể loại:</span> ${currentMovie.genre} - Xuất xứ: ${currentMovie.origin} - Thời lượng: ${currentMovie.duration} -
          <span class="font-medium">Trạng thái:</span> ${
            currentMovie.status || "Chưa cập nhật"
          }
        </p>
        <p class="mb-2 text-gray-300">
          <span class="font-medium">Khởi chiếu:</span> ${
            currentMovie.releaseDate
          }
        </p>
        <p>${currentMovie.description}</p>
        <p class="text-xs text-red-400 italic mb-2">
          Kiểm duyệt: ${currentMovie.ageRating}
        </p>
        <div class="mt-4 flex gap-4">
          <a href="#" class="text-blue-400 hover:underline text-sm font-medium">Chi tiết nội dung</a>
          <a href="#" class="text-blue-400 hover:underline text-sm font-medium">Xem trailer</a>
        </div>
      </div>
    </div>
  `;

  movieDetails.innerHTML = htmls;
  bgr.style.backgroundImage = `url(${imageSrc})`;
}

function normalizeDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr.includes("/") ? dateStr.split("/").reverse().join("-") : dateStr);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function getDayAndMonth(dateStr) {
  const date = new Date(dateStr.includes("/") ? dateStr.split("/").reverse().join("-") : dateStr);
  const days = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  return {
    day: days[date.getDay()],
    month: `Th. ${date.getMonth() + 1}`,
    dateNum: date.getDate(),
  };
}

function renderDateButtons() {
  const dateContainer = document.getElementById("date-buttons");
  if (!dateContainer) {
    console.error("Date buttons container not found");
    return;
  }
  dateContainer.innerHTML = "";

  const currentMovie = JSON.parse(localStorage.getItem("currentMovie")) || {};
  const movies = JSON.parse(localStorage.getItem("movies")) || [];
  const movie = movies.find((m) => m.id === currentMovie.id);
  if (!movie || !movie.showTime || movie.showTime.length === 0) {
    dateContainer.innerHTML = "<p>Không có lịch chiếu</p>";
    console.warn("No showtimes available for this movie");
    return;
  }

  const uniqueDates = [
    ...new Set(
      movie.showTime.flatMap((schedule) =>
        schedule.selectedDates.map((date) => normalizeDate(date))
      )
    ),
  ];

  uniqueDates.forEach((date) => {
    const { day, month, dateNum } = getDayAndMonth(date);
    const dateButton = document.createElement("div");
    dateButton.className =
      "date-btn flex flex-col items-center bg-gray-800 px-4 py-2 rounded text-white hover:bg-red-500 cursor-pointer";
    dateButton.dataset.date = date;
    dateButton.innerHTML = `
      <div class="text-sm">${month}</div>
      <div class="text-2xl font-bold">${dateNum}</div>
      <div class="text-sm">${day}</div>
    `;
    dateButton.addEventListener("click", () => {
      console.log("Date button clicked:", date);
      selectDate(dateButton);
      const times = movie.showTime
        .filter((schedule) => schedule.selectedDates.map(normalizeDate).includes(date))
        .flatMap((schedule) => schedule.times)
        .sort();
      console.log("Times for date", date, ":", times);
      renderShowtimeButtons(times);
    });
    dateContainer.appendChild(dateButton);
  });
}

function renderShowtimeButtons(times) {
  const showtimeContainer = document.getElementById("showtime-buttons");
  if (!showtimeContainer) {
    console.error("Showtime buttons container not found");
    return;
  }
  showtimeContainer.innerHTML = "";
  if (!times || times.length === 0) {
    showtimeContainer.innerHTML = "<p>Không có suất chiếu</p>";
    console.warn("No showtimes available for selected date");
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
  const age = currentUser.age || 18;

  const uniqueTimes = [...new Set(times)].sort();

  uniqueTimes.forEach((time) => {
    const showtimeButton = document.createElement("button");
    showtimeButton.className =
      "showtime-btn bg-gray-800 text-white px-6 py-2 rounded-full";
    showtimeButton.dataset.time = time;
    showtimeButton.textContent = time;

    const [hours] = time.split(":").map(Number);
    if ((age < 13 && hours >= 22) || (age < 16 && hours >= 23)) {
      showtimeButton.disabled = true;
      showtimeButton.classList.add("opacity-50");
    } else {
      showtimeButton.addEventListener("click", () => {
        console.log("Showtime button clicked:", time);
        selectShowtime(showtimeButton);
        showSeatSection();
        renderSeatLayout();
      });
    }
    showtimeContainer.appendChild(showtimeButton);
  });
}

function goToPayment() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  if (!currentUser) {
    const existingWarning = document.getElementById("warning-message");
    if (existingWarning) {
      return;
    }

    const paymentSection = document.getElementById("seat-section");
    const warningMessage = document.createElement("div");
    warningMessage.id = "warning-message";
    warningMessage.classList.add("text-red-600", "font-semibold", "mt-4");
    warningMessage.innerText = "Bạn cần đăng nhập tài khoản để thanh toán";
    paymentSection.appendChild(warningMessage);
    return;
  }

  const currentMovie = JSON.parse(localStorage.getItem("currentMovie")) || {};
  const movieName = currentMovie.name || "Phim không xác định";
  const selectedDate = currentMovie.selectedDate || "Ngày không xác định";
  const selectedTime = currentMovie.selectedTime || "Giờ không xác định";
  const selectedSeatsElement = document.getElementById("selected-seats");
  const selectedSeats =
    selectedSeatsElement.textContent !== "Chưa có ghế nào"
      ? selectedSeatsElement.textContent
      : "";
  const totalPrice = document
    .getElementById("total-price")
    .textContent.replace(" đ", "")
    .replace(/\./g, "");

  const seatCount = selectedSeats ? selectedSeats.split(", ").length : 0;

  const bookingInfo = {
    movieName: movieName,
    selectedDate: selectedDate,
    selectedTime: selectedTime,
    selectedSeats: selectedSeats,
    seatCount: seatCount,
    totalPrice: totalPrice,
  };

  localStorage.setItem("bookingInfo", JSON.stringify(bookingInfo));

  window.location.href = "../pages/payment.html";
}

function goBackToChooseTicket() {
  window.location.href = "../pages/choose_ticket.html";
}

const btnRegister = document.querySelector("#btn-register");
const btnLogin = document.querySelector("#btn-login");
const headerLogo = document.querySelector(".header-logo");
const header = document.querySelector(".header");
const headerBtns = document.querySelector("#header-buttons");
const userElement = document.querySelector("#user");

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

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

renderSeatLayout();
updateSelectedSeats();

const currentMovie = JSON.parse(localStorage.getItem("currentMovie")) || null;
if (currentMovie?.id) {
  renderMovieDetails(currentMovie.id);
}

renderUser();

document.addEventListener("DOMContentLoaded", () => {
  console.log("Page loaded, rendering date buttons");
  renderDateButtons();
});