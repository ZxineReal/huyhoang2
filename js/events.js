document.addEventListener('DOMContentLoaded', () => {
  let events = JSON.parse(localStorage.getItem('events')) || [];

  const modal = document.getElementById('eventModal');
  const closeBtn = document.querySelector('#eventModal .close');
  const eventForm = document.getElementById('eventForm');
  const modalTitle = document.getElementById('modalTitle');
  const submitBtn = document.getElementById('submitBtn');
  const eventIdInput = document.getElementById('eventId');

  const deleteModal = document.getElementById('deleteModal');
  const deleteCloseBtn = document.querySelector('#deleteModal .delete-close');
  const deleteEventName = document.getElementById('deleteEventName');
  const confirmDeleteBtn = document.getElementById('confirmDelete');
  const cancelDeleteBtn = document.getElementById('cancelDelete');

  const searchInput = document.querySelector('.controls input');

  if (!modal || !deleteModal) {
    console.error('Không tìm thấy modal hoặc deleteModal');
    return;
  }

  modal.style.display = 'none';
  deleteModal.style.display = 'none';

  const addButton = document.querySelector('.add-button');
  let editIndex = null;
  let deleteIndex = null;
  let imageDataToSave = null;

  const eventsPerPage = 5;
  let currentPage = 1;

  function filterEvents() {
    const search = searchInput ? searchInput.value.toLowerCase() : '';
    return events.filter(event => {
      const matchesSearch = search ? 
        (event.id.toLowerCase().includes(search) || 
         event.name.toLowerCase().includes(search) || 
         (event.content || '').toLowerCase().includes(search)) : true;
      return matchesSearch;
    });
  }

  function renderEvents() {
    const filteredEvents = filterEvents();
    const tbody = document.querySelector('.movie-table tbody');
    const pagination = document.querySelector('.pagination');
    
    if (!tbody || !pagination) {
      console.error('Không tìm thấy tbody hoặc pagination');
      return;
    }

    tbody.innerHTML = '';
    const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);
    const startIndex = (currentPage - 1) * eventsPerPage;
    const endIndex = startIndex + eventsPerPage;
    const paginatedEvents = filteredEvents.slice(startIndex, endIndex);

    paginatedEvents.forEach((event, index) => {
      const imageCell = event.imageData
        ? `<img src="${event.imageData}" alt="Hình ảnh sự kiện" class="movie-image">`
        : `<span class="no-image">-</span>`;
      const contentCell = event.content || '-';
      const row = `
        <tr>
          <td>${startIndex + index + 1}</td>
          <td>${event.id}</td>
          <td>${event.name}</td>
          <td>${contentCell}</td>
          <td>${imageCell}</td>
          <td>${event.selectedDate}</td>
          <td class="actions">
            <img width="14px" src="../assets/icons/edit.png" alt="Sửa" class="edit-btn" data-index="${events.indexOf(event)}">
            <img width="12px" src="../assets/icons/bin.png" alt="Xóa" class="delete-btn" data-index="${events.indexOf(event)}">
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

    saveToLocalStorage();
    attachEventListeners();
    attachPaginationListeners();
  }

  function saveToLocalStorage() {
    try {
      localStorage.setItem('events', JSON.stringify(events));
    } catch (e) {
      console.error('Lỗi khi lưu vào localStorage:', e);
      alert('Không thể lưu dữ liệu. Vui lòng kiểm tra bộ nhớ trình duyệt.');
    }
  }

  function clearErrors() {
    document.getElementById('eventIdError').textContent = '';
    document.getElementById('eventNameError').textContent = '';
    document.getElementById('eventContentError').textContent = '';
    document.getElementById('selectedDateError').textContent = '';
    document.getElementById('eventFileError').textContent = '';
  }

  function validateField(field, errorElement, message) {
    errorElement.textContent = message;
  }

  function handleFileSelect(file, callback) {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        callback(e.target.result);
      };
      reader.onerror = () => {
        document.getElementById('eventFileError').textContent = 'Lỗi khi đọc file';
      };
      reader.readAsDataURL(file);
    } else {
      callback(null);
    }
  }

  addButton.addEventListener('click', () => {
    modal.style.display = 'flex';
    modalTitle.textContent = 'Thêm sự kiện';
    submitBtn.textContent = 'Lưu';
    eventForm.reset();
    eventIdInput.value = `EV${String(events.length + 1).padStart(3, '0')}`;
    imageDataToSave = null;
    clearErrors();
    editIndex = null;
  });

  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
    clearErrors();
  });

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
      clearErrors();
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
    if (deleteIndex !== null && deleteIndex >= 0 && deleteIndex < events.length) {
      events.splice(deleteIndex, 1);
      const totalPages = Math.ceil(filterEvents().length / eventsPerPage);
      if (currentPage > 1 && filterEvents().length % eventsPerPage === 0) {
        currentPage--;
      } else if (currentPage > totalPages) {
        currentPage = totalPages || 1;
      }
      renderEvents();
      deleteModal.style.display = 'none';
      deleteIndex = null;
    }
  });

  document.getElementById('eventFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    const errorElement = document.getElementById('eventFileError');
    if (file && !file.type.startsWith('image/')) {
      errorElement.textContent = 'Vui lòng chọn file hình ảnh (.jpg, .jpeg, .png)';
      return;
    }
    handleFileSelect(file, (data) => {
      imageDataToSave = data;
      errorElement.textContent = '';
    });
  });

  eventForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const eventId = document.getElementById('eventId').value.trim();
    const eventName = document.getElementById('eventName').value.trim();
    const eventContent = document.getElementById('eventContent').value.trim();
    const selectedDate = document.getElementById('selectedDate').value;
    const eventFile = document.getElementById('eventFile').files[0];

    let hasError = false;

    if (!eventId) {
      validateField(document.getElementById('eventId'), document.getElementById('eventIdError'), 'Không được để trống');
      hasError = true;
    }
    if (!eventName) {
      validateField(document.getElementById('eventName'), document.getElementById('eventNameError'), 'Không được để trống');
      hasError = true;
    }
    if (!selectedDate) {
      validateField(document.getElementById('selectedDate'), document.getElementById('selectedDateError'), 'Vui lòng chọn ngày');
      hasError = true;
    }
     if (!eventContent) {
      validateField(document.getElementById('eventContent'), document.getElementById('eventContentError'), 'Không được để trống');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    const event = {
      id: eventId,
      name: eventName,
      content: eventContent || '',
      selectedDate: selectedDate,
      updatedAt: new Date().toISOString(),
      fileName: eventFile ? eventFile.name : (editIndex !== null ? events[editIndex]?.fileName || '' : ''),
      imageData: imageDataToSave || (editIndex !== null ? events[editIndex]?.imageData || '' : '')
    };

    if (editIndex !== null && editIndex >= 0 && editIndex < events.length) {
      events.splice(editIndex, 1);
      events.unshift(event);
    } else {
      events.unshift(event);
    }

    renderEvents();
    modal.style.display = 'none';
    eventForm.reset();
    imageDataToSave = null;
    editIndex = null;
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      currentPage = 1;
      renderEvents();
    });
  }

  function attachEventListeners() {
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        editIndex = parseInt(e.target.dataset.index);
        if (editIndex >= 0 && editIndex < events.length) {
          const event = events[editIndex];
          document.getElementById('eventId').value = event.id;
          document.getElementById('eventName').value = event.name;
          document.getElementById('eventContent').value = event.content || '';
          document.getElementById('selectedDate').value = event.selectedDate;
          imageDataToSave = event.imageData;
          modal.style.display = 'flex';
          modalTitle.textContent = 'Sửa sự kiện';
          submitBtn.textContent = 'Cập nhật';
          clearErrors();
        }
      });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        deleteIndex = parseInt(e.target.dataset.index);
        if (deleteIndex >= 0 && deleteIndex < events.length) {
          deleteEventName.textContent = events[deleteIndex].name || events[deleteIndex].id;
          deleteModal.style.display = 'flex';
        }
      });
    });
  }

  function attachPaginationListeners() {
    document.getElementById('prevBtn')?.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderEvents();
      }
    });

    document.getElementById('nextBtn')?.addEventListener('click', () => {
      const totalPages = Math.ceil(filterEvents().length / eventsPerPage);
      if (currentPage < totalPages) {
        currentPage++;
        renderEvents();
      }
    });

    document.querySelectorAll('.pagination button[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPage = parseInt(btn.dataset.page);
        renderEvents();
      });
    });
  }

  renderEvents();
});