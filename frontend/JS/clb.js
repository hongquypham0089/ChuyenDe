const API_BASE = 'http://localhost:5000/api';
let currentUser = null;
let clubsData = [];
let userMemberships = [];

// ================= CLUB DATA =================
const demoClubs = [
    {
        id: 1,
        name: "CLB Tin học",
        category: "Công nghệ",
        description: "Nơi hội tụ những đam mê công nghệ thông tin, lập trình, AI và các xu hướng công nghệ mới. CLB tổ chức các buổi workshop, hội thảo và dự án thực tế.",
        fullDescription: "CLB Tin học được thành lập năm 2015, là một trong những câu lạc bộ lâu đời nhất trường. Với hơn 200 thành viên, CLB đã tổ chức nhiều sự kiện lớn như Hackathon, Tech Talk, và các khóa đào tạo lập trình miễn phí. Mục tiêu của CLB là tạo ra môi trường học tập và nghiên cứu công nghệ hiệu quả cho sinh viên.",
        memberCount: 234,
        avatar: "IT",
        coverIcon: "fa-laptop-code",
        events: 45,
        achievements: "Đạt giải Nhất cuộc thi Olympic Tin học 2024",
        leaders: [
            { name: "Nguyễn Văn A", role: "Chủ nhiệm", avatar: "NA" },
            { name: "Trần Thị B", role: "Phó chủ nhiệm", avatar: "TB" }
        ]
    },
    {
        id: 2,
        name: "CLB Âm nhạc",
        category: "Nghệ thuật",
        description: "Nơi đam mê âm nhạc được thăng hoa. CLB tổ chức các đêm nhạc, dạy nhạc cụ và tạo sân chơi cho các tài năng âm nhạc.",
        fullDescription: "CLB Âm nhạc là điểm hẹn của những tâm hồn yêu âm nhạc. Với các hoạt động như dạy guitar, piano, tổ chức đêm nhạc GACOUSTIC, CLB đã trở thành nơi ươm mầm nhiều tài năng âm nhạc trẻ.",
        memberCount: 156,
        avatar: "AN",
        coverIcon: "fa-music",
        events: 28,
        achievements: "Tổ chức thành công 5 mùa GACOUSTIC",
        leaders: [
            { name: "Lê Văn C", role: "Chủ nhiệm", avatar: "LC" },
            { name: "Phạm Thị D", role: "Phó chủ nhiệm", avatar: "PD" }
        ]
    },
    {
        id: 3,
        name: "CLB Tình nguyện",
        category: "Tình nguyện",
        description: "Chung tay vì cộng đồng, tổ chức các chiến dịch tình nguyện, hiến máu nhân đạo và hỗ trợ trẻ em vùng cao.",
        fullDescription: "Với phương châm 'Sống là cho', CLB Tình nguyện đã thực hiện nhiều chương trình ý nghĩa như Mùa hè xanh, Xuân tình nguyện, hiến máu cứu người. CLB luôn chào đón những trái tim nhiệt huyết.",
        memberCount: 312,
        avatar: "TN",
        coverIcon: "fa-hand-holding-heart",
        events: 52,
        achievements: "Được tặng bằng khen của Thành đoàn Hà Nội",
        leaders: [
            { name: "Hoàng Văn E", role: "Chủ nhiệm", avatar: "HE" },
            { name: "Ngô Thị F", role: "Phó chủ nhiệm", avatar: "NF" }
        ]
    },
    {
        id: 4,
        name: "CLB Thể thao",
        category: "Thể thao",
        description: "Nơi rèn luyện sức khỏe và giao lưu thể thao với các bộ môn: bóng đá, bóng rổ, cầu lông, bơi lội.",
        fullDescription: "CLB Thể thao là sân chơi lành mạnh cho những người yêu vận động. CLB tổ chức các giải đấu nội bộ, tham gia giải thể thao sinh viên và thường xuyên có các buổi tập luyện.",
        memberCount: 189,
        avatar: "TT",
        coverIcon: "fa-futbol",
        events: 35,
        achievements: "Vô địch giải bóng đá sinh viên 2025",
        leaders: [
            { name: "Đỗ Văn G", role: "Chủ nhiệm", avatar: "DG" },
            { name: "Vũ Thị H", role: "Phó chủ nhiệm", avatar: "VH" }
        ]
    },
    {
        id: 5,
        name: "CLB Tiếng Anh",
        category: "Học thuật",
        description: "Nâng cao kỹ năng tiếng Anh qua các buổi speaking club, debate và giao lưu với giáo viên nước ngoài.",
        fullDescription: "CLB Tiếng Anh (E4E) là nơi giúp sinh viên tự tin sử dụng tiếng Anh. Với các hoạt động đa dạng như English Speaking Club, Debate Contest, và các buổi giao lưu với giáo viên bản xứ.",
        memberCount: 278,
        avatar: "TA",
        coverIcon: "fa-language",
        events: 40,
        achievements: "Tổ chức thành công cuộc thi hùng biện tiếng Anh",
        leaders: [
            { name: "Nguyễn Thị I", role: "Chủ nhiệm", avatar: "NI" },
            { name: "Trần Văn K", role: "Phó chủ nhiệm", avatar: "TK" }
        ]
    },
    {
        id: 6,
        name: "CLB Robot",
        category: "Công nghệ",
        description: "Nghiên cứu và chế tạo robot, tham gia các cuộc thi robot trong và ngoài nước.",
        fullDescription: "CLB Robot là nơi các kỹ sư tương lai thỏa sức sáng tạo với robot. CLB tham gia các cuộc thi Robocon, tổ chức các buổi training về Arduino, Raspberry Pi và IoT.",
        memberCount: 98,
        avatar: "RB",
        coverIcon: "fa-robot",
        events: 22,
        achievements: "Giải Ba Robocon 2025",
        leaders: [
            { name: "Phạm Văn L", role: "Chủ nhiệm", avatar: "PL" },
            { name: "Lý Thị M", role: "Phó chủ nhiệm", avatar: "LM" }
        ]
    }
];

// ================= AUTH UI =================
function renderAuthSection() {
    const authSection = document.getElementById('authSection');
    if (currentUser) {
        authSection.innerHTML = `
            <div class="user-info" id="userInfo">
                <span>Xin chào, <strong>${currentUser.full_name}</strong></span>
                <div class="user-avatar">${currentUser.full_name.charAt(0).toUpperCase()}</div>
                <div class="user-dropdown" id="userDropdown">
                    <div class="dropdown-item" id="viewProfile"><i class="fas fa-user-circle"></i> Thông tin cá nhân</div>
                    <div class="dropdown-divider"></div>
                    <div class="dropdown-item" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Đăng xuất</div>
                </div>
            </div>
        `;
        setupUserDropdown();
    } else {
        authSection.innerHTML = `
            <div class="auth-buttons">
                <a href="/login" class="btn-login"><i class="fas fa-sign-in-alt"></i> Đăng nhập</a>
                <a href="/login?tab=register" class="btn-register"><i class="fas fa-user-plus"></i> Đăng ký</a>
            </div>
        `;
    }
}

function setupUserDropdown() {
    const userInfo = document.getElementById('userInfo');
    const dropdown = document.getElementById('userDropdown');
    if (userInfo) {
        userInfo.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('show');
        });
    }
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    document.getElementById('viewProfile')?.addEventListener('click', () => {
        alert('Thông tin cá nhân:\n' + JSON.stringify(currentUser, null, 2));
    });
    document.addEventListener('click', () => dropdown?.classList.remove('show'));
}

function checkAuth() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
        try {
            currentUser = JSON.parse(userStr);
            loadUserMemberships();
        } catch(e) { currentUser = null; }
    }
    renderAuthSection();
}

async function logout() {
    localStorage.removeItem('user');
    currentUser = null;
    renderAuthSection();
    renderClubs();
    showMessage('Đã đăng xuất!', 'success');
}

function loadUserMemberships() {
    // Load from localStorage or API
    const saved = localStorage.getItem('user_memberships');
    if (saved) {
        userMemberships = JSON.parse(saved);
    }
}

function saveMembership(clubId) {
    if (!userMemberships.includes(clubId)) {
        userMemberships.push(clubId);
        localStorage.setItem('user_memberships', JSON.stringify(userMemberships));
    }
}

function isMember(clubId) {
    return userMemberships.includes(clubId);
}

// ================= RENDER CLUBS =================
function renderClubs() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const activeCategory = document.querySelector('.category-chip.active')?.dataset.category || 'all';
    
    let filtered = demoClubs.filter(club => {
        const matchSearch = club.name.toLowerCase().includes(searchTerm) || 
                            club.description.toLowerCase().includes(searchTerm);
        const matchCategory = activeCategory === 'all' || club.category === activeCategory;
        return matchSearch && matchCategory;
    });

    const grid = document.getElementById('clubsGrid');
    
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>Không tìm thấy câu lạc bộ</h3>
                <p>Thử tìm kiếm với từ khóa khác nhé!</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(club => `
        <div class="club-card" onclick="showClubDetail(${club.id})">
            <div class="club-cover">
                <i class="fas ${club.coverIcon}"></i>
                <div class="club-badge">${club.category}</div>
            </div>
            <div class="club-info">
                <h3 class="club-name">${club.name}</h3>
                <div class="club-stats">
                    <span><i class="fas fa-users"></i> ${club.memberCount} thành viên</span>
                    <span><i class="fas fa-calendar-alt"></i> ${club.events} sự kiện</span>
                </div>
                <p class="club-description">${club.description}</p>
                <div class="club-footer">
                    <span class="club-members"><i class="fas fa-crown"></i> ${club.leaders[0]?.name || 'Đang cập nhật'}</span>
                    <button class="btn-join ${isMember(club.id) ? 'btn-joined' : ''}" onclick="event.stopPropagation(); joinClub(${club.id})">
                        ${isMember(club.id) ? '<i class="fas fa-check"></i> Đã tham gia' : '<i class="fas fa-plus"></i> Tham gia'}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ================= CLUB DETAIL =================
let currentClub = null;

function showClubDetail(clubId) {
    currentClub = demoClubs.find(c => c.id === clubId);
    if (!currentClub) return;

    document.getElementById('modalClubName').textContent = currentClub.name;
    document.getElementById('modalClubCategory').innerHTML = `<i class="fas fa-tag"></i> ${currentClub.category}`;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div class="club-detail-stats">
            <div class="detail-stat">
                <i class="fas fa-users"></i>
                <span class="stat-number">${currentClub.memberCount}</span>
                <span class="stat-label">Thành viên</span>
            </div>
            <div class="detail-stat">
                <i class="fas fa-calendar-alt"></i>
                <span class="stat-number">${currentClub.events}</span>
                <span class="stat-label">Sự kiện</span>
            </div>
            <div class="detail-stat">
                <i class="fas fa-trophy"></i>
                <span class="stat-number">${currentClub.achievements.split(' ')[0] || 'Nhiều'}</span>
                <span class="stat-label">Thành tựu</span>
            </div>
        </div>
        
        <div class="club-description-full">
            <h4><i class="fas fa-info-circle"></i> Giới thiệu</h4>
            <p>${currentClub.fullDescription}</p>
        </div>
        
        <div class="club-members-list">
            <h4><i class="fas fa-crown"></i> Ban chủ nhiệm</h4>
            <div class="members-grid">
                ${currentClub.leaders.map(leader => `
                    <div class="member-item">
                        <div class="member-avatar">${leader.avatar}</div>
                        <div class="member-info">
                            <div class="member-name">${leader.name}</div>
                            <div class="member-role">${leader.role}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="club-members-list">
            <h4><i class="fas fa-award"></i> Thành tựu nổi bật</h4>
            <p style="color:#4a5568; margin-top:10px;">🏆 ${currentClub.achievements}</p>
        </div>
    `;
    
    const joinBtn = document.getElementById('modalJoinBtn');
    if (isMember(currentClub.id)) {
        joinBtn.textContent = '✓ Đã tham gia';
        joinBtn.classList.add('btn-joined');
        joinBtn.disabled = true;
    } else {
        joinBtn.textContent = 'Tham gia CLB';
        joinBtn.classList.remove('btn-joined');
        joinBtn.disabled = false;
    }
    
    document.getElementById('clubModal').classList.add('active');
}

function closeModal() {
    document.getElementById('clubModal').classList.remove('active');
    currentClub = null;
}

function joinClub(clubId) {
    if (!currentUser) {
        showMessage('Vui lòng đăng nhập để tham gia CLB!', 'warning');
        window.location.href = '/login';
        return;
    }
    
    const club = demoClubs.find(c => c.id === clubId);
    if (isMember(clubId)) {
        showMessage(`Bạn đã là thành viên của ${club.name} rồi!`, 'info');
        return;
    }
    
    saveMembership(clubId);
    renderClubs();
    if (currentClub && currentClub.id === clubId) {
        const joinBtn = document.getElementById('modalJoinBtn');
        joinBtn.textContent = '✓ Đã tham gia';
        joinBtn.classList.add('btn-joined');
        joinBtn.disabled = true;
    }
    showMessage(`Đã gửi yêu cầu tham gia ${club.name}!`, 'success');
}

function joinClubFromModal() {
    if (currentClub) {
        joinClub(currentClub.id);
    }
}

function showMessage(message, type) {
    const msgDiv = document.createElement('div');
    msgDiv.textContent = message;
    msgDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(msgDiv);
    setTimeout(() => msgDiv.remove(), 3000);
}

function navigateTo(path) {
    window.location.href = path;
}

// ================= INIT =================
function init() {
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric' });
    
    checkAuth();
    renderClubs();
    
    document.getElementById('searchInput').addEventListener('input', renderClubs);
    document.querySelectorAll('.category-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            renderClubs();
        });
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

init();
