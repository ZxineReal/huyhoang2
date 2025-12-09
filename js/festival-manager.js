document.addEventListener('DOMContentLoaded', () => {
  let festivals = JSON.parse(localStorage.getItem('festivals')) || [];

  const modal = document.getElementById('addFestivalModal');
  const closeBtn = document.querySelector('#addFestivalModal .close');
  const festivalForm = document.getElementById('addFestivalForm');
  const modalTitle = document.querySelector('#addFestivalModal h2');
  const submitBtn = festivalForm.querySelector('button[type="submit"]');
  const festivalIdInput = festivalForm.querySelector('input[name="id"]');
  const festivalNameInput = festivalForm.querySelector('input[name="name"]');
  const festivalContentInput = festivalForm.querySelector('textarea[name="content"]');
  const festivalDateInput = festivalForm.querySelector('input[name="date"]');
  const cancelBtn = document.getElementById('cancelAddFestival');

  const deleteModal = document.getElementById('deleteFestivalModal');
  const deleteCloseBtn = document.querySelector('#deleteFestivalModal .delete-close');
  const deleteFestivalName = document.getElementById('deleteFestivalName');
  const confirmDeleteBtn = document.getElementById('confirmDelete');
  const cancelDeleteBtn = document.getElementById('cancelDelete');

  const searchInput = document.querySelector('.controls input');
  const tbody = document.querySelector('.movie-table tbody');

  if (!modal || !deleteModal || !festivalForm || !tbody) {
    console.error('Thiếu các phần tử DOM cần thiết:', {
      modal: !!modal,
      deleteModal: !!deleteModal,
      festivalForm: !!festivalForm,
      tbody: !!tbody
    });
    return;
  }

  modal.style.display = 'none';
  deleteModal.style.display = 'none';

  const addButton = document.querySelector('.add-button');
  let editIndex = null;
  let deleteIndex = null;
  let imageDataToSave = null;

  const festivalsPerPage = 5;
  let currentPage = 1;

  function filterFestivals() {
    const search = searchInput ? searchInput.value.toLowerCase() : '';
    return festivals.filter(festival => {
      const matchesSearch = search ? 
        (festival.id.toLowerCase().includes(search) || 
         festival.name.toLowerCase().includes(search) || 
         (festival.content || '').toLowerCase().includes(search)) : true;
      return matchesSearch;
    });
  }

  function renderFestivals() {
    const filteredFestivals = filterFestivals();
    const pagination = document.querySelector('.pagination');
    
    if (!tbody || !pagination) {
      console.error('Không tìm thấy tbody hoặc pagination');
      return;
    }

    tbody.innerHTML = '';
    const totalPages = Math.ceil(filteredFestivals.length / festivalsPerPage);
    const startIndex = (currentPage - 1) * festivalsPerPage;
    const endIndex = startIndex + festivalsPerPage;
    const paginatedFestivals = filteredFestivals.slice(startIndex, endIndex);

    paginatedFestivals.forEach((festival, index) => {
      const imageCell = festival.imageData
        ? `<img src="${festival.imageData}" alt="Hình ảnh lễ hội" class="movie-image">`
        : `<span class="no-image">-</span>`;
      const contentCell = festival.content || '-';
      const globalIndex = festivals.indexOf(festival);
      const row = `
        <tr>
          <td>${startIndex + index + 1}</td>
          <td>${festival.id}</td>
          <td>${festival.name || '-'}</td>
          <td>${contentCell}</td>
          <td>${imageCell}</td>
          <td>${festival.date || '-'}</td>
          <td class="actions">
            <img width="14px" src="../assets/icons/edit.png" alt="Sửa" class="edit-btn" data-index="${globalIndex}" onerror="this.src='https://via.placeholder.com/14?text=Edit'">
            <img width="12px" src="../assets/icons/bin.png" alt="Xóa" class="delete-btn" data-index="${globalIndex}" onerror="this.src='https://via.placeholder.com/12?text=Delete'">
          </td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', row);
    });

    console.log('Số lượng edit-btn:', document.querySelectorAll('.edit-btn').length); 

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
      localStorage.setItem('festivals', JSON.stringify(festivals));
    } catch (e) {
      console.error('Lỗi khi lưu vào localStorage:', e);
      alert('Không thể lưu dữ liệu. Vui lòng kiểm tra bộ nhớ trình duyệt.');
    }
  }

  function clearErrors() {
    const idError = document.getElementById('festivalIdError');
    const nameError = document.getElementById('festivalNameError');
    const contentError = document.getElementById('festivalContentError');
    const dateError = document.getElementById('festivalDateError');
    const fileError = document.getElementById('festivalFileError');
    if (idError) idError.textContent = '';
    if (nameError) nameError.textContent = '';
    if (contentError) contentError.textContent = '';
    if (dateError) dateError.textContent = '';
    if (fileError) fileError.textContent = '';
  }

  function validateField(field, errorElement, fieldName) {
    if (!field.value.trim()) {
      errorElement.textContent = `${fieldName} không được để trống`;
      return false;
    }
    return true;
  }

  function handleFileSelect(file, callback) {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        callback(e.target.result);
      };
      reader.onerror = () => {
        const fileError = document.getElementById('festivalFileError');
        if (fileError) fileError.textContent = 'Lỗi khi đọc file';
      };
      reader.readAsDataURL(file);
    } else {
      callback(null);
    }
  }

  addButton.addEventListener('click', () => {
    modal.style.display = 'flex';
    modalTitle.textContent = 'Thêm Lễ Hội Mới';
    submitBtn.textContent = 'Lưu';
    festivalForm.reset();
    festivalIdInput.value = `F${String(festivals.length + 1).padStart(3, '0')}`;
    festivalNameInput.value = '';
    festivalContentInput.value = '';
    festivalDateInput.value = '';
    imageDataToSave = null;
    clearErrors();
    editIndex = null;
  });

  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
    clearErrors();
  });

  cancelBtn.addEventListener('click', () => {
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

  if (deleteCloseBtn) {
    deleteCloseBtn.addEventListener('click', () => {
      deleteModal.style.display = 'none';
    });
  }

  if (cancelDeleteBtn) {
    cancelDeleteBtn.addEventListener('click', () => {
      deleteModal.style.display = 'none';
    });
  }

  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', () => {
      if (deleteIndex !== null && deleteIndex >= 0 && deleteIndex < festivals.length) {
        festivals.splice(deleteIndex, 1);
        const totalPages = Math.ceil(filterFestivals().length / festivalsPerPage);
        if (currentPage > 1 && filterFestivals().length % festivalsPerPage === 0) {
          currentPage--;
        } else if (currentPage > totalPages) {
          currentPage = totalPages || 1;
        }
        renderFestivals();
        deleteModal.style.display = 'none';
        deleteIndex = null;
      }
    });
  }

  const festivalFileInput = festivalForm.querySelector('input[name="image"]');
  festivalFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    const fileError = document.getElementById('festivalFileError');
    if (file && !file.type.startsWith('image/')) {
      if (fileError) fileError.textContent = 'Vui lòng chọn file hình ảnh (.jpg, .jpeg, .png)';
      return;
    }
    handleFileSelect(file, (data) => {
      imageDataToSave = data;
      if (fileError) fileError.textContent = '';
    });
  });

  festivalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const festivalId = festivalForm.querySelector('input[name="id"]');
    const festivalName = festivalForm.querySelector('input[name="name"]');
    const festivalContent = festivalForm.querySelector('textarea[name="content"]');
    const festivalDate = festivalForm.querySelector('input[name="date"]');
    const festivalFile = festivalForm.querySelector('input[name="image"]').files[0];

    let hasError = false;

    if (!validateField(festivalId, document.getElementById('festivalIdError'), 'ID')) {
      hasError = true;
    }
    if (!validateField(festivalName, document.getElementById('festivalNameError'), 'Tên')) {
      hasError = true;
    }
    if (!validateField(festivalContent, document.getElementById('festivalContentError'), 'Nội dung')) {
      hasError = true;
    }
    if (!validateField(festivalDate, document.getElementById('festivalDateError'), 'Ngày')) {
      hasError = true;
    }

    if (hasError) {
      return;
    }

    const festival = {
      id: festivalId.value.trim(),
      name: festivalName.value.trim(),
      content: festivalContent.value.trim(),
      date: festivalDate.value,
      updatedAt: new Date().toISOString(),
      fileName: festivalFile ? festivalFile.name : (editIndex !== null ? festivals[editIndex]?.fileName || '' : ''),
      imageData: imageDataToSave || (editIndex !== null ? festivals[editIndex]?.imageData || '' : '')
    };

    if (editIndex !== null && editIndex >= 0 && editIndex < festivals.length) {
      festivals.splice(editIndex, 1);
      festivals.unshift(festival);
    } else {
      festivals.unshift(festival);
    }

    renderFestivals();
    modal.style.display = 'none';
    festivalForm.reset();
    clearErrors();
    imageDataToSave = null;
    editIndex = null;
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      currentPage = 1;
      renderFestivals();
    });
  }

  function attachEventListeners() {
    tbody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.edit-btn');
      const deleteBtn = e.target.closest('.delete-btn');

      if (editBtn) {
        const index = parseInt(editBtn.dataset.index);
        console.log('Edit button clicked, index:', index); 
        if (index >= 0 && index < festivals.length) {
          editIndex = index;
          const festival = festivals[index];
          festivalForm.querySelector('input[name="id"]').value = festival.id;
          festivalForm.querySelector('input[name="name"]').value = festival.name || '';
          festivalForm.querySelector('textarea[name="content"]').value = festival.content || '';
          festivalForm.querySelector('input[name="date"]').value = festival.date || '';
          imageDataToSave = festival.imageData;
          modal.style.display = 'flex';
          modalTitle.textContent = 'Sửa Lễ Hội';
          submitBtn.textContent = 'Cập nhật';
          clearErrors();
        } else {
          console.error('Invalid edit index:', index);
        }
      }

      if (deleteBtn) {
        deleteIndex = parseInt(deleteBtn.dataset.index);
        if (deleteIndex >= 0 && deleteIndex < festivals.length) {
          deleteFestivalName.textContent = festivals[deleteIndex].name || festivals[deleteIndex].id;
          deleteModal.style.display = 'flex';
        }
      }
    });
  }

  function attachPaginationListeners() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
          currentPage--;
          renderFestivals();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filterFestivals().length / festivalsPerPage);
        if (currentPage < totalPages) {
          currentPage++;
          renderFestivals();
        }
      });
    }

    document.querySelectorAll('.pagination button[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPage = parseInt(btn.dataset.page);
        renderFestivals();
      });
    });
  }

  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    .error-message {
      color: red !important;
      font-size: 12px;
      display: block;
      margin-top: 5px;
    }
    .edit-btn, .delete-btn {
      cursor: pointer !important;
      pointer-events: auto !important;
      z-index: 10 !important;
    }
    .actions {
      position: relative;
    }
  `;
  document.head.appendChild(styleSheet);

  renderFestivals();
});