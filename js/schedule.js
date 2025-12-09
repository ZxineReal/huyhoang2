document.addEventListener('DOMContentLoaded', () => {
    let movies = JSON.parse(localStorage.getItem('movies')) || [];
    let schedules = [];

    movies.forEach(movie => {
        if (movie.showTime && Array.isArray(movie.showTime)) {
            movie.showTime.forEach((schedule, index) => {
                schedules.push({
                    movieId: movie.id,
                    theater: schedule.theater,
                    selectedDates: schedule.selectedDates || [],
                    times: schedule.times || [],
                    indexInMovie: index
                });
            });
        }
    });

    const scheduleModal = document.getElementById('scheduleModal');
    const closeBtn = document.querySelector('#scheduleModal .close');
    const scheduleForm = document.getElementById('scheduleForm');
    const showScheduleFormBtn = document.getElementById('showScheduleFormBtn');
    const modalTitle = document.getElementById('modalTitle');
    const addTimeBtn = document.getElementById('addTimeBtn');
    const addDateBtn = document.getElementById('addDateBtn');
    const dateInput = document.getElementById('scheduleDate');
    const dateList = document.getElementById('dateList');
    const timeList = document.getElementById('timeList');

    const deleteModal = document.getElementById('deleteModal');
    const deleteCloseBtn = document.querySelector('#deleteModal .delete-close');
    const deleteMovieName = document.getElementById('deleteMovieName');
    const confirmDeleteBtn = document.getElementById('confirmDelete');
    const cancelDeleteBtn = document.getElementById('cancelDelete');

    const addButton = document.querySelector('.add-button');
    let editIndex = null;
    let deleteIndex = null;
    let tempTimes = [];
    let tempDates = [];

    const moviesPerPage = 5;
    let currentPage = 1;

    scheduleModal.style.display = 'none';
    deleteModal.style.display = 'none';

    const scheduleMovieSelect = document.getElementById('scheduleMovie');
    scheduleMovieSelect.innerHTML = '<option value="">Chọn phim</option>';
    movies.forEach(movie => {
        const option = document.createElement('option');
        option.value = movie.id;
        option.textContent = movie.name;
        scheduleMovieSelect.appendChild(option);
    });

    function renderSchedules() {
        const tbody = document.querySelector('.schedule-table tbody');
        const pagination = document.querySelector('.pagination');
        tbody.innerHTML = '';
        const totalPages = Math.ceil(schedules.length / moviesPerPage);
        const startIndex = (currentPage - 1) * moviesPerPage;
        const endIndex = startIndex + moviesPerPage;
        const paginatedSchedules = schedules.slice(startIndex, endIndex);

        paginatedSchedules.forEach((schedule, index) => {
            const movie = movies.find(m => m.id === schedule.movieId);
            const movieName = movie ? movie.name : 'Không tìm thấy phim';
            const scheduleCell = schedule.selectedDates && schedule.selectedDates.length
                ? schedule.selectedDates.map((date, i) => 
                    `${date}: ${schedule.times.length ? schedule.times.join(', ') : '-'}`)
                    .join('<br>')
                : '-';
            const row = `
                <tr>
                    <td>${startIndex + index + 1}</td>
                    <td>${scheduleCell}</td>
                    <td>${movieName}</td>
                    <td>${schedule.theater}</td>
                    <td class="actions">
                        <img width="14px" src="../assets/icons/edit.png" alt="Sửa" class="edit-btn" data-index="${index}">
                        <img width="12px" src="../assets/icons/bin.png" alt="Xóa" class="delete-btn" data-index="${index}">
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', row);
        });

        let paginationHTML = '';
        if (currentPage !== 1) {
            paginationHTML += `<button id="prevBtn">Trước</button>`;
        }
        paginationHTML += Array.from({ length: totalPages }, (_, i) => `
            <button class="${currentPage === i + 1 ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>
        `).join('');
        if (currentPage !== totalPages && totalPages > 0) {
            paginationHTML += `<button id="nextBtn">Sau</button>`;
        }
        pagination.innerHTML = paginationHTML;

        localStorage.setItem('movies', JSON.stringify(movies));
        attachEventListeners();
        attachPaginationListeners();
    }

    function renderTempDates() {
        dateList.innerHTML = '';
        if (tempDates.length === 0) {
            dateList.innerHTML = '<p>Chưa có ngày chiếu</p>';
        } else {
            tempDates.forEach((date, index) => {
                const dateItem = `
                    <div class="date-item" data-date-index="${index}">
                        <span>${date}</span>
                        <button type="button" class="delete-date-btn">Xóa</button>
                    </div>
                `;
                dateList.insertAdjacentHTML('beforeend', dateItem);
            });
        }
    }

    function renderTempTimes() {
        timeList.innerHTML = '';
        if (tempTimes.length === 0) {
            timeList.innerHTML = '<p>Chưa có giờ chiếu</p>';
        } else {
            tempTimes.forEach((time, index) => {
                const timeItem = `
                    <div class="time-item" data-time-index="${index}">
                        <span>${time}</span>
                        <button type="button" class="delete-time-btn">Xóa</button>
                    </div>
                `;
                timeList.innerHTML += timeItem;
            });
        }
    }

    function clearErrors() {
        document.getElementById('scheduleMovieError').textContent = '';
        document.getElementById('scheduleTheaterError').textContent = '';
        document.getElementById('scheduleDateError').textContent = '';
        document.getElementById('scheduleTimeError').textContent = '';
    }

    function validateField(field, errorElement, fieldName) {
        if (!field.value.trim()) {
            errorElement.textContent = `${fieldName} không được để trống`;
            return false;
        }
        return true;
    }

    function validateScheduleDate(dateValue, errorElement) {
        const selectedDate = new Date(dateValue);
        const today = new Date('2025-05-16'); 
        today.setHours(0, 0, 0, 0); 
        selectedDate.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            errorElement.textContent = 'Lịch chiếu không hợp lệ (ngày chiếu phải từ hôm nay trở đi)';
            return false;
        }
        return true;
    }

    function validateAllScheduleDates(dates, errorElement) {
        const today = new Date('2025-05-16');
        today.setHours(0, 0, 0, 0);

        for (let dateValue of dates) {
            const selectedDate = new Date(dateValue);
            selectedDate.setHours(0, 0, 0, 0);
            if (selectedDate < today) {
                errorElement.textContent = 'Lịch chiếu không hợp lệ (ngày chiếu phải từ hôm nay trở đi)';
                return false;
            }
        }
        return true;
    }

    addButton.addEventListener('click', () => {
        editIndex = null;
        modalTitle.textContent = 'Thêm lịch chiếu';
        scheduleForm.reset();
        tempTimes = [];
        tempDates = [];
        renderTempTimes();
        renderTempDates();
        scheduleModal.style.display = 'flex';
        clearErrors();
    });

    closeBtn.addEventListener('click', () => {
        scheduleModal.style.display = 'none';
        clearErrors();
        tempTimes = [];
        tempDates = [];
        renderTempTimes();
        renderTempDates();
    });

    window.addEventListener('click', (e) => {
        if (e.target === scheduleModal) {
            scheduleModal.style.display = 'none';
            clearErrors();
            tempTimes = [];
            tempDates = [];
            renderTempTimes();
            renderTempDates();
        } else if (e.target === deleteModal) {
            deleteModal.style.display = 'none';
        }
    });

    deleteCloseBtn.addEventListener('click', () => {
        deleteModal.style.display = 'none';
    });

    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.style.display = 'none';
    });

    confirmDeleteBtn.addEventListener('click', () => {
        const schedule = schedules[deleteIndex];
        const movie = movies.find(m => m.id === schedule.movieId);
        if (movie && movie.showTime) {
            movie.showTime.splice(schedule.indexInMovie, 1);
            schedules.splice(deleteIndex, 1);
            schedules.forEach((sched, idx) => {
                if (sched.movieId === schedule.movieId && sched.indexInMovie > schedule.indexInMovie) {
                    sched.indexInMovie--;
                }
            });
        }
        const totalPages = Math.ceil(schedules.length / moviesPerPage);
        if (currentPage > totalPages && totalPages > 0) {
            currentPage = totalPages;
        }
        localStorage.setItem('movies', JSON.stringify(movies));
        renderSchedules();
        deleteModal.style.display = 'none';
    });

    showScheduleFormBtn.addEventListener('click', () => {
        scheduleForm.style.display = 'block';
        showScheduleFormBtn.style.display = 'none';
        tempTimes = [];
        tempDates = [];
        renderTempTimes();
        renderTempDates();
    });

    addDateBtn.addEventListener('click', () => {
        const dateValue = dateInput.value;
        const dateError = document.getElementById('scheduleDateError');

        if (!dateValue) {
            dateError.textContent = 'Ngày chiếu không được để trống';
            return;
        }

        if (!validateScheduleDate(dateValue, dateError)) {
            return;
        }

        if (tempDates.includes(dateValue)) {
            dateError.textContent = 'Ngày chiếu đã tồn tại';
            return;
        }

        tempDates.push(dateValue);
        dateInput.value = '';
        dateError.textContent = '';
        renderTempDates();
    });

    addTimeBtn.addEventListener('click', () => {
        const timeInput = document.getElementById('scheduleTime');
        const timeError = document.getElementById('scheduleTimeError');
        const timeValue = timeInput.value;

        if (!timeValue) {
            timeError.textContent = 'Giờ chiếu không được để trống';
            return;
        }

        if (tempTimes.includes(timeValue)) {
            timeError.textContent = 'Giờ chiếu đã tồn tại';
            return;
        }

        tempTimes.push(timeValue);
        timeInput.value = '';
        timeError.textContent = '';
        renderTempTimes();
    });

    scheduleForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const movieId = document.getElementById('scheduleMovie');
        const theater = document.getElementById('scheduleTheater');

        let hasError = false;

        if (!validateField(movieId, document.getElementById('scheduleMovieError'), 'Tên phim')) {
            hasError = true;
        }
        if (!validateField(theater, document.getElementById('scheduleTheaterError'), 'Rạp chiếu')) {
            hasError = true;
        }
        if (tempDates.length === 0) {
            document.getElementById('scheduleDateError').textContent = 'Vui lòng thêm ít nhất một ngày chiếu';
            hasError = true;
        } else if (!validateAllScheduleDates(tempDates, document.getElementById('scheduleDateError'))) {
            hasError = true;
        }
        if (tempTimes.length === 0) {
            document.getElementById('scheduleTimeError').textContent = 'Vui lòng thêm ít nhất một giờ chiếu';
            hasError = true;
        }

        if (hasError) return;

        const schedule = {
            selectedDates: [...tempDates],
            times: [...tempTimes],
            theater: theater.value
        };

        const currentMovie = movies.find(movie => movie.id === movieId.value);
        if (!currentMovie) {
            alert('Không tìm thấy phim');
            return;
        }

        if (!currentMovie.showTime) {
            currentMovie.showTime = [];
        }

        if (editIndex !== null) {
            currentMovie.showTime[schedules[editIndex].indexInMovie] = schedule;
            const editedSchedule = schedules[editIndex];
            editedSchedule.selectedDates = [...tempDates];
            editedSchedule.times = [...tempTimes];
            editedSchedule.theater = theater.value;
        } else {
            currentMovie.showTime.push(schedule);
            schedules.push({
                movieId: movieId.value,
                theater: theater.value,
                selectedDates: [...tempDates],
                times: [...tempTimes],
                indexInMovie: currentMovie.showTime.length - 1
            });
        }

        localStorage.setItem('movies', JSON.stringify(movies));
        renderSchedules();

        scheduleForm.reset();
        tempTimes = [];
        tempDates = [];
        renderTempTimes();
        renderTempDates();
        scheduleForm.style.display = 'none';
        showScheduleFormBtn.style.display = 'block';
        scheduleModal.style.display = 'none';
    });

    function attachEventListeners() {
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                editIndex = parseInt(e.target.dataset.index);
                const schedule = schedules[editIndex];
                document.getElementById('scheduleMovie').value = schedule.movieId;
                document.getElementById('scheduleTheater').value = schedule.theater;
                tempTimes = [...schedule.times];
                tempDates = [...schedule.selectedDates];
                renderTempTimes();
                renderTempDates();
                modalTitle.textContent = 'Sửa lịch chiếu';
                scheduleModal.style.display = 'flex';
                scheduleForm.style.display = 'block';
                showScheduleFormBtn.style.display = 'none';
                clearErrors();
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                deleteIndex = parseInt(e.target.dataset.index);
                const movie = movies.find(m => m.id === schedules[deleteIndex].movieId);
                deleteMovieName.textContent = movie ? movie.name : 'Không tìm thấy phim';
                deleteModal.style.display = 'flex';
            });
        });
    }

    dateList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-date-btn')) {
            const dateIndex = parseInt(e.target.closest('.date-item').dataset.dateIndex);
            tempDates.splice(dateIndex, 1);
            renderTempDates();
        }
    });

    timeList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-time-btn')) {
            const timeIndex = parseInt(e.target.closest('.time-item').dataset.timeIndex);
            tempTimes.splice(timeIndex, 1);
            renderTempTimes();
        }
    });

    function attachPaginationListeners() {
        document.getElementById('prevBtn')?.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderSchedules();
            }
        });

        document.getElementById('nextBtn')?.addEventListener('click', () => {
            const totalPages = Math.ceil(schedules.length / moviesPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                renderSchedules();
            }
        });

        document.querySelectorAll('.pagination button[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
                currentPage = parseInt(btn.dataset.page);
                renderSchedules();
            });
        });
    }

    renderSchedules();
});