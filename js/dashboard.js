document.addEventListener('DOMContentLoaded', () => {
  let movies = JSON.parse(localStorage.getItem('movies')) || [];

  const detailModal = document.getElementById('detailModal');
  const detailCloseBtn = document.querySelector('#detailModal .close');
  const detailName = document.getElementById('detailName');
  const detailId = document.getElementById('detailId');
  const detailGenre = document.getElementById('detailGenre');
  const detailRating = document.getElementById('detailRating');
  const detailStatus = document.getElementById('detailStatus');
  const detailUpdatedAt = document.getElementById('detailUpdatedAt');

  detailModal.style.display = 'none';

  function updateDashboardStats() {
    const totalMovies = movies.length;
    const activeMovies = movies.filter(movie => movie.status === 'Đang Chiếu').length;
    const upcomingMovies = movies.filter(movie => movie.status === 'Sắp chiếu').length;
    document.querySelector('.overview .card:nth-child(1) p').textContent = totalMovies.toString();
    document.querySelector('.overview .card:nth-child(2) p').textContent = activeMovies.toString();
    document.querySelector('.overview .card:nth-child(3) p').textContent = upcomingMovies.toString();
  }

  function renderRecentMovies() {
    const sections = document.querySelectorAll('.section');
    if (sections.length < 2) {
      document.body.insertAdjacentHTML('afterbegin', '<div class="debug-message">Lỗi: Không đủ section!</div>');
      return;
    }
    const section = sections[1];
    const tbody = section.querySelector('.table tbody');
    if (!tbody) {
      document.body.insertAdjacentHTML('afterbegin', '<div class="debug-message">Lỗi: Không tìm thấy bảng phim gần đây!</div>');
      return;
    }
    tbody.innerHTML = '';

    const recentMovies = movies
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 3);

    if (!recentMovies || recentMovies.length === 0) {
      const row = `
        <tr>
          <td colspan="5" class="no-data">Chưa có phim</td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', row);
      return;
    }

    recentMovies.forEach((movie, index) => {
      const statusClass = movie.status === 'Đang Chiếu' ? 'status-active' : 'status-ended';
      const genreLabel = {
        'Sci-Fi': 'Khoa học viễn tưởng',
        'Romance': 'Lãng mạn',
        'Action': 'Hành động',
        'Drama': 'Tâm lý',
        'Comedy': 'Hài kịch'
      }[movie.genre] || movie.genre;
      const row = `
        <tr>
          <td>${movie.id}</td>
          <td>${movie.name}</td>
          <td>${genreLabel}</td>
          <td class="${statusClass}">${movie.status}</td>
          <td><span class="btn" data-index="${index}">Xem chi tiết</span></td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', row);
    });

    attachDetailListeners();
  }

  function renderSchedules() {
    const sections = document.querySelectorAll('.section');
    if (sections.length < 1) {
      document.body.insertAdjacentHTML('afterbegin', '<div class="debug-message">Lỗi: Không tìm thấy section lịch chiếu!</div>');
      return;
    }
    const section = sections[0];
    const tbody = section.querySelector('.table tbody');
    if (!tbody) {
      document.body.insertAdjacentHTML('afterbegin', '<div class="debug-message">Lỗi: Không tìm thấy bảng lịch chiếu!</div>');
      return;
    }
    tbody.innerHTML = '';

    let schedules = [];
    movies.forEach(movie => {
      if (movie.showTime && Array.isArray(movie.showTime)) {
        movie.showTime.forEach(schedule => {
          if (schedule.selectedDates && schedule.times && schedule.theater) {
            schedules.push({
              movieId: movie.id,
              theater: schedule.theater,
              selectedDates: schedule.selectedDates || [],
              times: schedule.times || []
            });
          }
        });
      }
    });

    const today = new Date('2025-05-16');
    const todayString = today.toISOString().split('T')[0];

    const todaySchedules = schedules.filter(schedule => 
      schedule.selectedDates && schedule.selectedDates.includes(todayString)
    );

    if (!todaySchedules || todaySchedules.length === 0) {
      const row = `
        <tr>
          <td colspan="3" class="no-data">Chưa có lịch chiếu hôm nay</td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', row);
      return;
    }

    todaySchedules.forEach(schedule => {
      const movie = movies.find(m => m.id === schedule.movieId);
      const movieName = movie ? movie.name : 'Không tìm thấy phim';
      const times = schedule.times && schedule.times.length > 0 ? schedule.times.join(', ') : 'N/A';
      const theater = schedule.theater || 'N/A';
      const row = `
        <tr>
          <td>${times}</td>
          <td>${movieName}</td>
          <td>${theater}</td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', row);
    });
  }

  function attachDetailListeners() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.target.dataset.index);
        const recentMovies = movies
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
          .slice(0, 3);
        const movie = recentMovies[index];
        detailName.textContent = movie.name;
        detailId.textContent = movie.id;
        detailGenre.textContent = movie.genre;
        detailRating.textContent = movie.ageRating || 'N/A';
        detailStatus.textContent = movie.status;
        detailUpdatedAt.textContent = new Date(movie.updatedAt).toLocaleString();
        detailModal.style.display = 'flex';
      });
    });
  }

  detailCloseBtn.addEventListener('click', () => {
    detailModal.style.display = 'none';
  });

  window.addEventListener('click', (e) => {
    if (e.target === detailModal) {
      detailModal.style.display = 'none';
    }
  });

  setInterval(() => {
    movies = JSON.parse(localStorage.getItem('movies')) || [];
    renderSchedules();
    renderRecentMovies();
    updateDashboardStats();
  }, 1000);

  window.addEventListener('storage', () => {
    movies = JSON.parse(localStorage.getItem('movies')) || [];
    updateDashboardStats();
    renderRecentMovies();
    renderSchedules();
  });

  updateDashboardStats();
  renderRecentMovies();
  renderSchedules();
});