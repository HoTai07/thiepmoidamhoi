// Import Firebase config
import { db, analytics } from './firebase-config.js';
import { doc, getDoc, collection, getDocs, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Thêm biến toàn cục để lưu guestId hiện tại
let currentGuestId = null;

async function loadInvitation() {
  try {
    // console.log("Bắt đầu load dữ liệu...");
    
    // Thêm class loading cho animation (an toàn nếu thiếu phần tử)
    const brideEl = document.getElementById("brideGroom");
    const guestEl = document.getElementById("guestName");
    if (brideEl) brideEl.classList.add("loading");
    if (guestEl) guestEl.classList.add("loading");
    
    // Lấy thông tin cô dâu chú rể từ wedding/info
    const infoRef = doc(db, "wedding", "info");
    const infoSnap = await getDoc(infoRef);

    if (infoSnap.exists()) {
      const data = infoSnap.data();
              // console.log("Dữ liệu wedding info:", data);
      if (brideEl) brideEl.innerText = `${data.groom} ❤️ ${data.bride}`;
    } else {
              // console.log("Không tìm thấy dữ liệu wedding info");
      if (brideEl) brideEl.innerText = "Chưa có thông tin cô dâu chú rể";
    }

    // Lấy thông tin khách mời từ URL path
    const path = window.location.pathname;
    
    // console.log("Path:", path);

    // Kiểm tra nếu đang ở trang admin hoặc dashboard thì không xử lý
    if (path === "/admin" || path === "/admin.html" || path === "/dashboard" || path === "/dashboard.html") {
              // console.log("Đang ở trang admin/dashboard, không xử lý thiệp cưới");
      return;
    }

    // Ẩn nút xác nhận mặc định
    const btnConfirm = document.getElementById('btnConfirmAttend');
    const confirmMsg = document.getElementById('confirmMessage');
    if (btnConfirm) btnConfirm.style.display = 'none';
    if (confirmMsg) confirmMsg.style.display = 'none';
    currentGuestId = null;

    if (path !== "/" && path !== "/index.html") {
      // Tìm khách mời theo ID từ URL path
      try {
        const guestId = path.substring(1); // Bỏ dấu / đầu tiên
        // console.log("Tìm khách mời theo ID:", guestId);
        
        // Lấy thông tin khách mời theo ID
        const guestRef = doc(db, "guests", guestId);
        const guestSnap = await getDoc(guestRef);
        
        if (guestSnap.exists()) {
          const foundGuest = { id: guestSnap.id, ...guestSnap.data() };
                      // console.log("Tìm thấy khách mời:", foundGuest);
          
          // Hiển thị quan hệ và tên riêng biệt
          const relationshipEl = document.getElementById("guestRelationship");
          if (relationshipEl) {
            if (foundGuest.relationship) {
              relationshipEl.innerText = `Kính gửi ${foundGuest.relationship}`;
            } else {
              relationshipEl.innerText = "Kính gửi";
            }
          }
          
          if (guestEl) {
            guestEl.innerText = foundGuest.name;
            // Thêm class để styling khác nhau cho các loại xưng hô
            guestEl.className = guestEl.className.replace('font-serif-bs', 'font-serif');
          }
          
          currentGuestId = foundGuest.id;
          // Hiện nút xác nhận nếu chưa xác nhận
          if (btnConfirm && (foundGuest.status !== 'confirmed')) {
            btnConfirm.style.display = 'inline-block';
            btnConfirm.disabled = false;
            confirmMsg.style.display = 'none';
          } else if (btnConfirm && foundGuest.status === 'confirmed') {
            btnConfirm.style.display = 'none';
            confirmMsg.style.display = 'block';
            confirmMsg.innerText = 'Bạn đã xác nhận tham dự!';
          }
        } else {
          // console.log("Không tìm thấy khách mời với ID:", guestId);
          const relationshipEl = document.getElementById("guestRelationship");
          if (relationshipEl) {
            relationshipEl.innerText = "Kính gửi";
          }
          
          if (guestEl) {
            guestEl.innerText = "Khách mời không tồn tại";
            guestEl.className = guestEl.className.replace('font-serif-bs', 'font-serif');
          }
        }
      } catch (error) {
        console.error("Lỗi khi tìm guest theo ID:", error);
        const relationshipEl = document.getElementById("guestRelationship");
        if (relationshipEl) {
          relationshipEl.innerText = "Kính gửi";
        }
        
        if (guestEl) {
          guestEl.innerText = "Lỗi khi tải thông tin khách mời";
          guestEl.className = guestEl.className.replace('font-serif-bs', 'font-serif');
        }
      }
    } else {
      // Nếu không có thông tin khách mời, hiển thị thông báo mặc định
      const relationshipEl = document.getElementById("guestRelationship");
      if (relationshipEl) {
        relationshipEl.innerText = "Kính gửi";
      }
      
      if (guestEl) {
        guestEl.innerText = "Quý khách";
        guestEl.className = guestEl.className.replace('font-serif-bs', 'font-serif');
      }
              // console.log("Không có thông tin khách mời, hiển thị mặc định");
    }
    
    // Xóa class loading sau khi load xong
    if (brideEl) brideEl.classList.remove("loading");
    if (guestEl) guestEl.classList.remove("loading");
    
  } catch (error) {
    console.error("Lỗi khi load dữ liệu:", error);
    const brideEl = document.getElementById("brideGroom");
    const guestEl = document.getElementById("guestName");
    const relationshipEl = document.getElementById("guestRelationship");
    
    if (brideEl) brideEl.innerText = "Lỗi khi tải dữ liệu";
    if (relationshipEl) relationshipEl.innerText = "Kính gửi";
    if (guestEl) guestEl.innerText = "Lỗi khi tải dữ liệu";
    
    // Xóa class loading khi có lỗi
    if (brideEl) brideEl.classList.remove("loading");
    if (guestEl) guestEl.classList.remove("loading");
  }
}

// Xử lý xác nhận tham dự
async function confirmAttendance() {
  const btnConfirm = document.getElementById('btnConfirmAttend');
  const confirmMsg = document.getElementById('confirmMessage');
  if (!currentGuestId) return;
  btnConfirm.disabled = true;
  try {
    await updateDoc(doc(db, 'guests', currentGuestId), { status: 'confirmed' });
    btnConfirm.style.display = 'none';
    confirmMsg.style.display = 'block';
    confirmMsg.innerText = 'Xác nhận tham dự thành công!';
  } catch (error) {
    btnConfirm.disabled = false;
    confirmMsg.style.display = 'block';
    confirmMsg.style.color = '#e53e3e';
    confirmMsg.innerText = 'Có lỗi xảy ra, vui lòng thử lại.';
  }
}

document.addEventListener('DOMContentLoaded', function() {
      // console.log("DOM đã load, bắt đầu load invitation...");
  loadInvitation();
  // Gắn sự kiện cho nút xác nhận
  const btnConfirm = document.getElementById('btnConfirmAttend');
  if (btnConfirm) {
    btnConfirm.addEventListener('click', confirmAttendance);
  }
  // Khởi động đếm ngược tới 12/10/2025 (dd/mm/yyyy)
  startCountdown('2025-10-12T00:00:00+07:00');
});

// Đếm ngược tới target ISO string
function startCountdown(targetIsoString) {
  const daysEl = document.getElementById('countdownDays');
  const hoursEl = document.getElementById('countdownHours');
  const minutesEl = document.getElementById('countdownMinutes');
  const secondsEl = document.getElementById('countdownSeconds');
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const target = new Date(targetIsoString).getTime();
  function update() {
    const now = Date.now();
    let diff = Math.max(0, target - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);
    const minutes = Math.floor(diff / (1000 * 60));
    diff -= minutes * (1000 * 60);
    const seconds = Math.floor(diff / 1000);

    daysEl.textContent = String(days);
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }
  update();
  setInterval(update, 1000);
}

// Hàm tạo xưng hô theo quan hệ
function getGreetingByRelationship(relationship, name) {
  if (!name) {
    return "Quý khách";
  }
  
  if (!relationship) {
    return name;
  }
  
  const relationshipMap = {
    'cô': 'Kính gửi Cô',
    'dì': 'Kính gửi Dì', 
    'chú': 'Kính gửi Chú',
    'bác': 'Kính gửi Bác',
    'bạn': 'Kính gửi Bạn',
    'anh': 'Kính gửi Anh',
    'chị': 'Kính gửi Chị',
    'em': 'Kính gửi Em',
    'ông': 'Kính gửi Ông',
    'bà': 'Kính gửi Bà',
    'cậu': 'Kính gửi Cậu',
    'mợ': 'Kính gửi Mợ',
    'thím': 'Kính gửi Thím',
    'cô giáo': 'Kính gửi Cô giáo',
    'thầy': 'Kính gửi Thầy',
    'đồng nghiệp': 'Kính gửi Đồng nghiệp'
  };
  
  const lowerRelationship = relationship.toLowerCase().trim();
  const greeting = relationshipMap[lowerRelationship];
  
  if (greeting) {
    return `${greeting} ${name}`;
  }
  
  // Nếu không tìm thấy trong map, sử dụng quan hệ + tên
  return `Kính gửi ${relationship} ${name}`;
}
