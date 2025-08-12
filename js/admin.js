// Import Firebase config
import { db } from './firebase-config.js';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// DOM elements
const addGuestForm = document.getElementById('addGuestForm');
const guestList = document.getElementById('guestList');
const searchInput = document.getElementById('searchGuest');
const totalGuests = document.getElementById('totalGuests');
const attendedGuests = document.getElementById('attendedGuests');
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const cancelDeleteBtn = document.getElementById('cancelDelete');
const editModal = document.getElementById('editModal');
const editGuestForm = document.getElementById('editGuestForm');
const cancelEditBtn = document.getElementById('cancelEdit');

// Global variables
let guests = [];
let guestToDelete = null;
let guestToEdit = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
      // console.log('Admin page loaded');
  listenGuestsRealtime();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  // Add guest form
  addGuestForm.addEventListener('submit', handleAddGuest);
  
  // Search functionality
  searchInput.addEventListener('input', handleSearch);
  
  // Delete modal buttons
  confirmDeleteBtn.addEventListener('click', handleConfirmDelete);
  cancelDeleteBtn.addEventListener('click', hideDeleteModal);
  
  // Edit modal buttons
  editGuestForm.addEventListener('submit', handleEditGuest);
  cancelEditBtn.addEventListener('click', hideEditModal);
  
  // Import from Excel
  const importBtn = document.getElementById('importExcelBtn');
  if (importBtn) importBtn.addEventListener('click', handleImportExcel);
  
  // Delete all guests
  const deleteAllBtn = document.getElementById('deleteAllGuestsBtn');
  if (deleteAllBtn) deleteAllBtn.addEventListener('click', handleDeleteAllGuests);
  
  // Close modals when clicking outside
  deleteModal.addEventListener('click', function(e) {
    if (e.target === deleteModal) {
      hideDeleteModal();
    }
  });
  
  editModal.addEventListener('click', function(e) {
    if (e.target === editModal) {
      hideEditModal();
    }
  });
}

function listenGuestsRealtime() {
  const guestsCol = collection(db, "guests");
  onSnapshot(guestsCol, (querySnapshot) => {
    guests = [];
    querySnapshot.forEach((doc) => {
      guests.push({
        id: doc.id,
        ...doc.data()
      });
    });
    displayGuests(guests);
    updateStats();
  });
}

// Display guests in the list
function displayGuests(guestsToShow) {
  if (guestsToShow.length === 0) {
    guestList.innerHTML = `
      <div class="guest-item" style="text-align: center; color: #718096;">
        <p>Chưa có khách mời nào. Hãy thêm khách mời đầu tiên!</p>
      </div>
    `;
    return;
  }

  // Sắp xếp theo tên (từ cuối cùng trong chuỗi tên)
  const sortedGuests = [...guestsToShow].sort((a, b) => {
    const getLastName = name => {
      if (!name) return '';
      const parts = name.trim().split(/\s+/);
      return parts[parts.length - 1].normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    };
    const nameA = getLastName(a.name);
    const nameB = getLastName(b.name);
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    // Nếu trùng tên, sắp xếp theo tên đầy đủ
    return a.name.localeCompare(b.name, 'vi', { sensitivity: 'base' });
  });

  guestList.innerHTML = sortedGuests.map(guest => {
    const statusClass = getStatusClass(guest.status || 'pending');
    const statusText = getStatusText(guest.status || 'pending');
    
    return `
      <div class="guest-item" data-id="${guest.id}">
        <div class="guest-info">
          <div class="guest-name">${guest.name}</div>
          <div class="guest-details">
            ${guest.phone ? `📞 ${guest.phone}` : ''}
            ${guest.relationship ? ` | 👥 ${guest.relationship}` : ''}
            ${guest.familySide ? ` | 🏠 ${guest.familySide}` : ''}
            ${guest.note ? ` | 📝 ${guest.note}` : ''}
            <span class="guest-status ${statusClass}"> | ${statusText}</span>
          </div>
        </div>
        <div class="guest-actions">
          <button class="btn-view" onclick="viewInvitation('${guest.id}', '${guest.name}')">💌 Xem Thiệp</button>
          <button class="btn-edit" onclick="showEditModal('${guest.id}')">✏️ Sửa</button>
          <button class="btn-delete" onclick="showDeleteModal('${guest.id}')">🗑️ Xóa</button>
        </div>
      </div>
    `;
  }).join('');
}

// Get status class for styling
function getStatusClass(status) {
  switch(status) {
    case 'confirmed': return 'status-attended';
    default: return 'status-pending';
  }
}

// Get status text
function getStatusText(status) {
  switch(status) {
    case 'confirmed': return '🎉 Đã tham dự';
    default: return '⏳ Chưa xác nhận';
  }
}

// View invitation for specific guest
function viewInvitation(guestId, guestName) {
  try {
            // console.log('Opening invitation for guest ID:', guestId);
        // console.log('Guest name:', guestName);
    
    // Create URL with guest ID
    const invitationUrl = `/${guestId}`;
    
            // console.log('Guest ID:', guestId);
        // console.log('Invitation URL:', invitationUrl);
    
    // Open in new tab
    window.open(invitationUrl, '_blank');
    
  } catch (error) {
    console.error('Error opening invitation:', error);
    showNotification('Lỗi khi mở thiệp cưới', 'error');
  }
}

// Show edit modal
function showEditModal(guestId) {
  const guest = guests.find(g => g.id === guestId);
  if (guest) {
    guestToEdit = guest;
    
    // Fill form with guest data
    document.getElementById('editGuestName').value = guest.name;
    document.getElementById('editGuestPhone').value = guest.phone || '';
    document.getElementById('editGuestNote').value = guest.note || '';
    document.getElementById('editGuestRelationship').value = guest.relationship || '';
    document.getElementById('editGuestFamilySide').value = guest.familySide || '';
    document.getElementById('editGuestStatus').value = guest.status || 'pending';
    
    editModal.classList.add('show');
  }
}

// Hide edit modal
function hideEditModal() {
  editModal.classList.remove('show');
  guestToEdit = null;
  editGuestForm.reset();
}

// Handle edit guest form submission
async function handleEditGuest(e) {
  e.preventDefault();
  
  if (!guestToEdit) return;
  
  const formData = new FormData(editGuestForm);
  const updatedData = {
    name: formData.get('editGuestName') || document.getElementById('editGuestName').value,
    phone: formData.get('editGuestPhone') || document.getElementById('editGuestPhone').value,
    note: formData.get('editGuestNote') || document.getElementById('editGuestNote').value,
    relationship: formData.get('editGuestRelationship') || document.getElementById('editGuestRelationship').value,
    familySide: formData.get('editGuestFamilySide') || document.getElementById('editGuestFamilySide').value,
    status: formData.get('editGuestStatus') || document.getElementById('editGuestStatus').value,
    updatedAt: new Date().toISOString()
  };
  
  // Validate required fields
  if (!updatedData.name.trim()) {
    showNotification('Vui lòng nhập tên khách mời', 'error');
    return;
  }
  
  try {
    // Update in Firebase
    await updateDoc(doc(db, "guests", guestToEdit.id), updatedData);
            // console.log('Guest updated:', guestToEdit.id);
    
    // Update local array
    const index = guests.findIndex(g => g.id === guestToEdit.id);
    if (index !== -1) {
      guests[index] = { ...guests[index], ...updatedData };
    }
    
    // Update display
    displayGuests(guests);
    updateStats();
    
    hideEditModal();
    if (searchInput.value.trim()) {
      handleSearch({ target: searchInput });
    } else {
      displayGuests(guests);
    }
    showNotification('Cập nhật khách mời thành công!', 'success');
    
  } catch (error) {
    console.error('Error updating guest:', error);
    showNotification('Lỗi khi cập nhật khách mời', 'error');
  }
}

// Handle add guest form submission
async function handleAddGuest(e) {
  e.preventDefault();
  
  const formData = new FormData(addGuestForm);
  const guestData = {
    name: formData.get('guestName') || document.getElementById('guestName').value,
    phone: formData.get('guestPhone') || document.getElementById('guestPhone').value,
    note: formData.get('guestNote') || document.getElementById('guestNote').value,
    relationship: formData.get('guestRelationship') || document.getElementById('guestRelationship').value,
    familySide: formData.get('guestFamilySide') || document.getElementById('guestFamilySide').value,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  // Validate required fields
  if (!guestData.name.trim()) {
    showNotification('Vui lòng nhập tên khách mời', 'error');
    return;
  }
  
  try {
    // Add to Firebase
    const docRef = await addDoc(collection(db, "guests"), guestData);
            // console.log('Guest added with ID:', docRef.id);

    // Reset form
    addGuestForm.reset();

    showNotification('Thêm khách mời thành công!', 'success');
    
  } catch (error) {
    console.error('Error adding guest:', error);
    showNotification('Lỗi khi thêm khách mời', 'error');
  }
}

// Handle search
function handleSearch(e) {
  const searchTerm = e.target.value.toLowerCase();
  const filteredGuests = guests.filter(guest => 
    guest.name.toLowerCase().includes(searchTerm) ||
    (guest.phone && guest.phone.includes(searchTerm)) ||
    (guest.note && guest.note.toLowerCase().includes(searchTerm)) ||
    (guest.relationship && guest.relationship.toLowerCase().includes(searchTerm)) ||
    (guest.familySide && guest.familySide.toLowerCase().includes(searchTerm))
  );
  
  displayGuests(filteredGuests);
}

// Show delete confirmation modal
function showDeleteModal(guestId) {
  guestToDelete = guestId;
  deleteModal.classList.add('show');
}

// Hide delete modal
function hideDeleteModal() {
  deleteModal.classList.remove('show');
  guestToDelete = null;
}

// Handle confirm delete
async function handleConfirmDelete() {
  if (!guestToDelete) return;
  
  try {
    // Delete from Firebase
    await deleteDoc(doc(db, "guests", guestToDelete));
            // console.log('Guest deleted:', guestToEdit.id);
    
    // Remove from local array
    guests = guests.filter(guest => guest.id !== guestToDelete);
    
    // Update display
    displayGuests(guests);
    updateStats();
    
    hideDeleteModal();
    showNotification('Xóa khách mời thành công!', 'success');
    
  } catch (error) {
    console.error('Error deleting guest:', error);
    showNotification('Lỗi khi xóa khách mời', 'error');
  }
}

// Update statistics
function updateStats() {
  const total = guests.length;
  const attended = guests.filter(guest => guest.status === 'confirmed').length;
  const noi = guests.filter(guest => guest.familySide === 'nội').length;
  const ngoai = guests.filter(guest => guest.familySide === 'ngoại').length;
  
  totalGuests.textContent = total;
  attendedGuests.textContent = attended;
  
  // Update family side stats if elements exist
  const noiEl = document.getElementById('nộiGuests');
  const ngoaiEl = document.getElementById('ngoạiGuests');
  if (noiEl) noiEl.textContent = noi;
  if (ngoaiEl) ngoaiEl.textContent = ngoai;
}

// Parse and import Excel file
async function handleImportExcel() {
  try {
    const fileInput = document.getElementById('excelFile');
    const resultBox = document.getElementById('importResult');
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
      showNotification('Vui lòng chọn file Excel (.xlsx, .xls, .csv)', 'error');
      return;
    }
    const file = fileInput.files[0];

    // Read file with SheetJS
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
    if (!rows || rows.length === 0) {
      showNotification('File trống hoặc không hợp lệ', 'error');
      return;
    }

    // Expect headers like: [STT?, Họ tên, Số điện thoại, Ghi chú, Quan hệ, Gia đình bên]
    const header = rows[0].map(h => String(h).trim().toLowerCase());
            // console.log('Excel headers found:', header);
    
    // Try to locate columns flexibly
    const nameIdx = header.findIndex(h => h.includes('họ') || h.includes('ho') || h.includes('ten') || h.includes('tên') || h.includes('ho ten') || h.includes('tên khách') || h.includes('ten khach') || h.includes('họ tên') || h.includes('ho ten'));
    const phoneIdx = header.findIndex(h => h.includes('điện thoại') || h.includes('dien thoai') || h.includes('phone') || h.includes('số điện thoại') || h.includes('so dien thoai') || h.includes('sdt') || h.includes('điện thoại') || h.includes('dien thoai'));
    const noteIdx = header.findIndex(h => h.includes('ghi chú') || h.includes('ghi chu') || h.includes('note') || h.includes('chú thích') || h.includes('chu thich') || h.includes('ghi chu') || h.includes('chú thích') || h.includes('chu thich'));
    const relationshipIdx = header.findIndex(h => h.includes('quan hệ') || h.includes('quan he') || h.includes('relationship') || h.includes('xưng hô') || h.includes('xung ho') || h.includes('quanhe') || h.includes('xungho') || h.includes('quan hệ') || h.includes('quan he') || h.includes('xưng hô') || h.includes('xung ho'));
    const familySideIdx = header.findIndex(h => h.includes('gia đình bên') || h.includes('gia dinh ben') || h.includes('family side') || h.includes('bên') || h.includes('ben') || h.includes('gia dinh') || h.includes('gia đình') || h.includes('gia đình bên') || h.includes('gia dinh ben') || h.includes('bên') || h.includes('ben'));
    
            // console.log('Column indices found:');
        // console.log('- Name:', nameIdx, header[nameIdx]);
        // console.log('- Phone:', phoneIdx, header[phoneIdx]);
        // console.log('- Note:', noteIdx, header[noteIdx]);
        // console.log('- Relationship:', relationshipIdx, header[relationshipIdx]);
        // console.log('- Family Side:', familySideIdx, header[familySideIdx]);

    if (nameIdx === -1) {
      showNotification('Không tìm thấy cột Họ tên trong file', 'error');
      return;
    }
    
    // Cảnh báo nếu không tìm thấy cột quan hệ hoặc gia đình bên
    let warningMessage = '';
    if (relationshipIdx === -1) {
      warningMessage += 'Không tìm thấy cột Quan hệ. ';
    }
    if (familySideIdx === -1) {
      warningMessage += 'Không tìm thấy cột Gia đình bên. ';
    }
    if (warningMessage) {
      showNotification(warningMessage + 'Các trường này sẽ để trống.', 'warning');
    }

    const toImport = [];
    for (let i = 1; i < rows.length; i += 1) {
      const row = rows[i];
      if (!row) continue;
      const name = String(row[nameIdx] || '').trim();
      if (!name) continue; // skip empty name rows
      const phone = phoneIdx !== -1 ? String(row[phoneIdx] || '').trim() : '';
      const note = noteIdx !== -1 ? String(row[noteIdx] || '').trim() : '';
      const relationship = relationshipIdx !== -1 ? String(row[relationshipIdx] || '').trim() : '';
      const familySide = familySideIdx !== -1 ? String(row[familySideIdx] || '').trim() : '';
      
                  // console.log(`Row ${i}:`, { name, phone, note, relationship, familySide });
      
      toImport.push({ name, phone, note, relationship, familySide, status: 'pending', createdAt: new Date().toISOString() });
    }

    if (toImport.length === 0) {
      showNotification('Không có dòng hợp lệ để nhập', 'error');
      return;
    }

    // Batch write (<=500 per batch)
    const BATCH_LIMIT = 500;
    let successCount = 0;
    let failCount = 0;
    for (let i = 0; i < toImport.length; i += BATCH_LIMIT) {
      const chunk = toImport.slice(i, i + BATCH_LIMIT);
      // Use addDoc sequentially to keep compatibility with web build
      for (const guest of chunk) {
        try {
          await addDoc(collection(db, 'guests'), guest);
          successCount += 1;
        } catch (err) {
          console.error('Import addDoc error:', err);
          failCount += 1;
        }
      }
    }

    // Tạo thông báo chi tiết về các cột được nhận diện
    let resultMessage = `Đã nhập: ${successCount} dòng`;
    if (relationshipIdx !== -1) resultMessage += ` | Quan hệ: ✓`;
    if (familySideIdx !== -1) resultMessage += ` | Gia đình bên: ✓`;
    if (phoneIdx !== -1) resultMessage += ` | SĐT: ✓`;
    if (noteIdx !== -1) resultMessage += ` | Ghi chú: ✓`;
    
    showNotification(`Nhập thành công ${successCount} dòng${failCount ? `, lỗi ${failCount}` : ''}`, failCount ? 'error' : 'success');
    if (resultBox) resultBox.textContent = resultMessage;

    // Clear file input
    fileInput.value = '';
  } catch (error) {
    console.error('Lỗi nhập Excel:', error);
    showNotification('Có lỗi khi xử lý file Excel', 'error');
  }
}

// Show notification
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 10px;
    color: white;
    font-weight: 600;
    z-index: 10000;
    animation: slideIn 0.3s ease;
    background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : '#4299e1'};
  `;
  
  // Add to page
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Handle delete all guests
async function handleDeleteAllGuests() {
  if (!confirm('⚠️ Bạn có chắc chắn muốn xóa TẤT CẢ khách mời?\n\nHành động này không thể hoàn tác!')) {
    return;
  }
  
  if (!confirm('🔴 XÁC NHẬN LẦN CUỐI:\n\nBạn có chắc chắn muốn xóa TẤT CẢ khách mời?')) {
    return;
  }
  
  try {
    const deleteAllBtn = document.getElementById('deleteAllGuestsBtn');
    if (deleteAllBtn) {
      deleteAllBtn.disabled = true;
      deleteAllBtn.textContent = '🗑️ Đang xóa...';
    }
    
    // Delete all guests from Firebase
    const deletePromises = guests.map(guest => 
      deleteDoc(doc(db, "guests", guest.id))
    );
    
    await Promise.all(deletePromises);
    
    // Clear local array
    guests = [];
    
    // Update display
    displayGuests(guests);
    updateStats();
    
    showNotification('Đã xóa tất cả khách mời thành công!', 'success');
    
  } catch (error) {
    console.error('Error deleting all guests:', error);
    showNotification('Lỗi khi xóa tất cả khách mời', 'error');
  } finally {
    const deleteAllBtn = document.getElementById('deleteAllGuestsBtn');
    if (deleteAllBtn) {
      deleteAllBtn.disabled = false;
      deleteAllBtn.textContent = '🗑️ Xóa Tất Cả Khách Mời';
    }
  }
}

// Make functions globally available for onclick handlers
window.showEditModal = showEditModal;
window.showDeleteModal = showDeleteModal;
window.viewInvitation = viewInvitation; 