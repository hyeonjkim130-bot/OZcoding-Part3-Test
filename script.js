// --- 3️⃣ 가족 상태 데이터 구조 ---
const familyMembers = [
  {
    id: 1,
    name: "나",
    emoji: "🙂",
    energy: 70,
    status: "공부중",
    message: "과제 하는중"
  },
  {
    id: 2,
    name: "남편",
    emoji: "😵",
    energy: 40,
    status: "일하는중",
    message: "집에 가고싶다"
  },
  {
    id: 3,
    name: "첫째",
    emoji: "😆",
    energy: 90,
    status: "학교",
    message: "체육시간"
  },
  {
    id: 4,
    name: "둘째",
    emoji: "🥱",
    energy: 50,
    status: "어린이집",
    message: "졸려"
  }
];

const emojiList = [
  "😀","😃","😄","😁","😆","😅","😂","🤣","😊","🙂",
  "🙃","😉","😍","🥰","😘","😗","😙","😚","😋","😛",
  "😝","😜","🤪","🤨","🧐","🤓","😎","🥸","🤩","🥳",
  "😏","😒","😞","😔","😟","😕","🙁","☹️","😣","😖",
  "😫","😩","🥱","😤","😠","😡","🤬","😶","😐","😑",
  "😯","😦","😧","😮","😲","🥺","😳","🥵","🥶","😱"
];


// --- 4️⃣ 가족 카드 렌더링 함수 ---
function renderFamilyCards(){
  const container = document.getElementById("family-energy-list");
  if (!container) return;
  container.innerHTML = "";

  familyMembers.forEach(member => {
    const card = document.createElement("div");
    card.className = "family-card";
    if (member.id === 1) card.classList.add("family-card--me");
    card.dataset.id = member.id;
    
    // 와이어프레임 핵심: 이모티콘 위치를 위한 CSS 변수 설정
    card.style.setProperty('--energy', member.energy);

    card.innerHTML = `
      <div class="emoji">${member.emoji}</div>
      <div class="energy-bar">
        <div class="energy-fill" style="height:${member.energy}%"></div>
      </div>
      <div class="status">${member.status}</div>
      <div class="name">${member.name}</div>
      <div class="message">"${member.message}"</div>
    `;

    container.appendChild(card);
  });
}

// --- 가족 상태 팝업 토글 ---
function toggleFamilyStatusPopup() {
  const overlay = document.getElementById("family-status-overlay");
  const popup = document.getElementById("family-status-popup");
  
  if (!overlay || !popup) return;
  
  const isActive = popup.classList.contains("family-status-popup--active");
  
  if (isActive) {
    popup.classList.remove("family-status-popup--active");
    overlay.classList.remove("family-status-overlay--active");
  } else {
    renderFamilyCards(); // 팝업 열 때 최신 상태로 렌더링
    popup.classList.add("family-status-popup--active");
    overlay.classList.add("family-status-overlay--active");
  }
}



// --- 5️⃣ 나의 카드 클릭 시 수정 모달 ---
function openStatusModal(id) {
  const member = familyMembers.find(m => m.id === id);
  if (!member) return;

  // 모달 내 데이터 채우기
  const modalStatusText = document.getElementById('modal-status-text');
  const modalMessageInput = document.getElementById('modal-message-input');
  const modalEnergySlider = document.getElementById('modal-energy-slider');
  
  if (modalStatusText) modalStatusText.textContent = member.status;
  if (modalMessageInput) modalMessageInput.value = member.message;
  if (modalEnergySlider) {
    modalEnergySlider.value = member.energy;
    updateModalUI(member.energy);
  }

  const eventBottomSheet = document.getElementById('eventBottomSheet');
  if (eventBottomSheet) {
    eventBottomSheet.classList.add('bottom-sheet--active');
    const bottomSheetOverlay = document.getElementById('bottomSheetOverlay');
    if (bottomSheetOverlay) bottomSheetOverlay.classList.add('bottom-sheet-overlay--active');
  }
}

// --- 모달 UI 실시간 업데이트 함수 ---
function updateModalUI(value, isDragging = false){
  const fill = document.getElementById("modal-energy-fill");
  const emoji = document.getElementById("modal-energy-emoji");
  
  if (fill) {
    // 드래그 중에는 즉각적으로 반응하도록 transition 제거
    fill.style.transition = isDragging ? "none" : "height 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)";
    fill.style.height = value + "%";
  }
  
  if (emoji) {
    // 드래그 중에는 즉각적으로 반응하도록 transition 제거
    emoji.style.transition = isDragging ? "none" : "bottom 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), transform 0.2s ease";
    emoji.style.bottom = `calc(${value} * 1.8px)`;
  }
}


// --- 에너지 슬라이더 드래그 인터랙션 ---
function initEnergyDragInteraction() {
  const container = document.querySelector(".large-energy-container");
  const emoji = document.getElementById("modal-energy-emoji");
  const slider = document.getElementById("modal-energy-slider");
  
  if (!container || !emoji) return;

  let isDragging = false;

  const updateFromY = (clientY) => {
    const rect = container.getBoundingClientRect();
    const height = rect.height;
    const relativeY = clientY - rect.top;
    
    let value = 100 - (relativeY / height * 100);
    value = Math.max(0, Math.min(100, value));
    
    updateEnergy(1, Math.round(value));
    updateModalUI(value, true);
    
    if (slider) slider.value = value;
  };

  const onStart = (e) => {
    isDragging = true;
    const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;
    updateFromY(clientY);
    emoji.classList.add("is-dragging");
  };

  const onMove = (e) => {
    if (!isDragging) return;
    const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;
    updateFromY(clientY);
    if (e.cancelable) e.preventDefault();
  };

  const onEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    emoji.classList.remove("is-dragging");
    // 드래그 종료 후 부드럽게 위치 고정
    const currentValue = slider ? slider.value : 70;
    updateModalUI(currentValue, false);
  };

  container.addEventListener("mousedown", onStart);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onEnd);

  container.addEventListener("touchstart", onStart, { passive: false });
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("touchend", onEnd);
}


// --- 이모지 피커 생성 ---
function renderEmojiPicker(){
  const picker = document.getElementById("emoji-picker");
  if (!picker) return;
  picker.innerHTML = "";
  emojiList.forEach(emoji => {
    const btn = document.createElement("button");
    btn.className = "emoji-item";
    btn.textContent = emoji;
    btn.onclick = () => selectEmoji(emoji);
    picker.appendChild(btn);
  });
}

// --- 이모지 피커 열기 / 닫기 ---
function toggleEmojiPicker(){
  const picker = document.getElementById("emoji-picker");
  if (!picker) return;
  if(picker.style.display === "none"){
    picker.style.display = "grid";
  }else{
    picker.style.display = "none";
  }
}

// --- 이모지 선택 ---
function selectEmoji(emoji){
  const avatar = document.getElementById("modal-profile-avatar");
  const energyEmoji = document.getElementById("modal-energy-emoji");
  if (avatar) avatar.textContent = emoji;
  if (energyEmoji) energyEmoji.textContent = emoji;

  const member = familyMembers.find(m => m.id === 1);
  if (member) {
    member.emoji = emoji;
  }
  renderFamilyCards();
  
  // 선택 후 피커 닫기 (사용자 요청엔 없지만 일반적인 UX)
  toggleEmojiPicker();
}


// --- 7️⃣ 에너지 수정 기능 ---
function updateEnergy(memberId, newEnergy){
  const member = familyMembers.find(m => m.id === memberId);
  if(member){
    member.energy = Math.max(0, Math.min(100, newEnergy));
  }
  renderFamilyCards();
}


// --- 8️⃣ 상태 수정 기능 ---
function updateStatus(memberId, newStatus){
  const member = familyMembers.find(m => m.id === memberId);
  if(member){
    member.status = newStatus;
    // 모달이 열려있다면 모달 텍스트도 업데이트
    const modalStatusText = document.getElementById('modal-status-text');
    if (memberId === 1 && modalStatusText) {
      modalStatusText.textContent = newStatus;
    }
  }
  renderFamilyCards();
}

// --- 9️⃣ 메시지 수정 기능 ---
function updateMessage(memberId, newMessage){
  const member = familyMembers.find(m => m.id === memberId);
  if(member){
    member.message = newMessage;
    // 모달 입력창 값 동기화 (JS 호출 시)
    const modalMessageInput = document.getElementById('modal-message-input');
    if (memberId === 1 && modalMessageInput && modalMessageInput.value !== newMessage) {
      modalMessageInput.value = newMessage;
    }
  }
  renderFamilyCards();
}

document.addEventListener('DOMContentLoaded', () => {
  // 초기 렌더링
  renderFamilyCards();

  // --- 6️⃣ 이모티콘 클릭 시 변경 ---
  document.addEventListener("click", function(e){
    // 이모지 피커가 오픈된 상태에서 외부 클릭 시 닫기 (선택 사항)
    // 여기서는 사용자가 제공한 toggleEmojiPicker를 존중함
    
    const card = e.target.closest(".family-card");
    if(!card) return;
    const id = parseInt(card.dataset.id);
    if(id === 1){
      openStatusModal(id);
    }
  });

  // 이모지 피커 초기화
  renderEmojiPicker();

  // 에너지 드래그 인터랙션 초기화
  initEnergyDragInteraction();



  // Bottom Sheet 토글 요소 가져오기
  const addEventBtn = document.getElementById('addEventBtn');
  const eventBottomSheet = document.getElementById('eventBottomSheet');
  const bottomSheetOverlay = document.getElementById('bottomSheetOverlay');
  const closeSheetBtn = document.getElementById('closeSheetBtn');

  // 바텀 시트 열기
  const openSheet = () => {
    eventBottomSheet.classList.add('bottom-sheet--active');
    bottomSheetOverlay.classList.add('bottom-sheet-overlay--active');
  };

  // 바텀 시트 닫기
  const closeSheet = () => {
    eventBottomSheet.classList.remove('bottom-sheet--active');
    bottomSheetOverlay.classList.remove('bottom-sheet-overlay--active');
  };

  // 이벤트 리스너 등록
  if (addEventBtn) addEventBtn.addEventListener('click', openSheet);
  if (closeSheetBtn) closeSheetBtn.addEventListener('click', closeSheet);
  if (bottomSheetOverlay) bottomSheetOverlay.addEventListener('click', closeSheet);

  // 공유 대상 칩 클릭 모션 처리 (간단한 토글 예시)
  const shareChips = document.querySelectorAll('.share-chip');
  shareChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('share-chip--active');
    });
  });

  // === 2. 하단 네비게이션 페이지 전환 애니메이션 (50ms 투명도 조절) ===
  
  // 1) 페이지 진입 시 페이드 인
  const appContainer = document.querySelector('.app-container');
  if (appContainer) {
    appContainer.classList.add('page-fade');
    requestAnimationFrame(() => {
      appContainer.classList.add('page-fade-in');
    });
  }

  // 2) 네비게이션 탭 클릭 시 50ms 딜레이 후 이동
  const navLinks = document.querySelectorAll('.bottom-nav__link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      const targetUrl = link.getAttribute('href');
      
      if (!targetUrl || targetUrl === '#' || targetUrl === window.location.pathname.split('/').pop()) {
        window.location.href = targetUrl;
        return;
      }
      
      if (appContainer) {
        // 기존 진입 클래스를 지우지 않고, 투명도만 낮추는 나가는 클래스 추가
        appContainer.classList.add('page-fade-out');
      }

      // 매우 짧은 호흡(50ms) 대기 후 이동
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 50);
    });
  });


  // --- 캘린더 필터 멀티 선택 로직 ---
  const filterChips = document.querySelectorAll('.filter-chip');
  const calendarEl = document.querySelector('.calendar');
  
  function updateCalendarOverlap() {
    const activePersons = Array.from(filterChips)
      .filter(chip => chip.classList.contains('filter-chip--active'))
      .map(chip => chip.dataset.person);
    
    // 인물 키워드와 마커 클래스 매핑
    const markerMapping = {
      "me": ".calendar__marker--1",
      "husband": ".calendar__marker--2",
      "son": ".calendar__marker--3",
      "daughter": ".calendar__marker--4"
    };

    const calendarDates = document.querySelectorAll('.calendar__date:not(.calendar__date--empty)');
    calendarDates.forEach(dateEl => {
      let activeMarkerCount = 0;
      activePersons.forEach(person => {
        const markerSelector = markerMapping[person];
        if (markerSelector && dateEl.querySelector(markerSelector)) {
          activeMarkerCount++;
        }
      });

      // 선택된 인물들 중 2명 이상이 겹칠 때만 회색 표시
      if (activeMarkerCount >= 2) {
        dateEl.classList.add('calendar__date--overlap');
      } else {
        dateEl.classList.remove('calendar__date--overlap');
      }
    });
  }

  function updateDailyList() {
    const activePersons = Array.from(filterChips)
      .filter(chip => chip.classList.contains('filter-chip--active'))
      .map(chip => chip.dataset.person);
    
    const dailyPersonCards = document.querySelectorAll('.daily-person-card');
    dailyPersonCards.forEach(card => {
      const person = card.dataset.person;
      if (activePersons.includes(person)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });

    // 겹침 하이라이트도 항상 함께 업데이트
    updateCalendarOverlap();
  }


  if (filterChips.length > 0 && calendarEl) {
    filterChips.forEach(chip => {
      const person = chip.dataset.person;
      if (chip.classList.contains('filter-chip--active')) {
        calendarEl.classList.add(`filter-${person}`);
      }
      
      chip.addEventListener('click', () => {
        const person = chip.dataset.person;
        chip.classList.toggle('filter-chip--active');
        
        if (chip.classList.contains('filter-chip--active')) {
          calendarEl.classList.add(`filter-${person}`);
        } else {
          calendarEl.classList.remove(`filter-${person}`);
        }
        updateDailyList();
      });
    });
  }

  // --- 캘린더 날짜 클릭 및 일정 연동 로직 ---
  const calendarDates = document.querySelectorAll('.calendar__date:not(.calendar__date--empty)');
  const dailyDetailTitle = document.querySelector('.daily-detail__title');
  const dailyDetailList = document.getElementById('daily-detail-list');

  // 가상의 일정 데이터 (날짜별)
  const familyScheduleData = {
    "2": [
      { person: "me", time: "10:00", title: "건강검진", status: "완료" },
      { person: "son", time: "15:00", title: "방과후 코딩", status: "완료" }
    ],
    "6": [
      { person: "husband", time: "19:00", title: "퇴근후 외식", status: "완료" },
      { person: "son", time: "16:00", title: "피아노 학원", status: "완료" }
    ],
    "17": [
      { person: "son", time: "10:00", title: "체험학습", status: "완료" }
    ],
    "19": [
      { person: "me", time: "10:00", title: "전시회 관람", status: "완료" },
      { person: "me", time: "14:30", title: "헬스장", status: "완료" },
      { person: "husband", time: "09:00", title: "오전 회의", status: "완료" },
      { person: "son", time: "17:00", title: "축구 교실", status: "진행중 ⚽" },
      { person: "daughter", time: "15:00", title: "영어 학원", status: "완료" }
    ]
  };

  const personInfo = {
    "me": { name: "나", color: "#B8E986" },
    "husband": { name: "남편", color: "#FFB6C8" },
    "son": { name: "아들", color: "#FFE58F" },
    "daughter": { name: "딸", color: "#AEE3FF" }
  };

  function renderSchedulesForDate(day) {
    if (!dailyDetailList) return;
    dailyDetailList.innerHTML = "";
    
    const daySchedules = familyScheduleData[day] || [];
    
    if (daySchedules.length === 0) {
      dailyDetailList.innerHTML = `<div style="text-align:center; padding: 40px; color: #8E8E93;">일정이 없습니다.</div>`;
      return;
    }

    const grouped = daySchedules.reduce((acc, curr) => {
      if (!acc[curr.person]) acc[curr.person] = [];
      acc[curr.person].push(curr);
      return acc;
    }, {});

    Object.keys(grouped).forEach(personKey => {
      const info = personInfo[personKey];
      const items = grouped[personKey];
      
      const card = document.createElement("div");
      card.className = "daily-person-card";
      card.dataset.person = personKey;
      card.style.cssText = "background: white; border-radius: 20px; padding: 16px; margin-bottom: 12px; box-shadow: var(--shadow-sm); transition: transform 0.2s ease;";
      
      let itemsHtml = items.map(item => `
        <li style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #F2F2F7;">
          <div style="display: flex; gap: 12px; align-items: center;">
            <span style="color: #8E8E93; font-size: 13px;">${item.time}</span>
            <span style="font-weight: 600; font-size: 14px;">${item.title}</span>
          </div>
          <div style="font-size: 13px; font-weight: 500; color: #444;">${item.status}</div>
        </li>
      `).join('');

      card.innerHTML = `
        <div style="font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; gap: 8px;">
          <span style="width: 12px; height: 12px; background: ${info.color}; border-radius: 50%; display: inline-block;"></span>
          ${info.name}
        </div>
        <ul style="list-style: none;">
          ${itemsHtml}
        </ul>
      `;
      dailyDetailList.appendChild(card);
    });

    // 필터 재생용 (새로 생성된 카드들에 필터 적용)
    updateDailyList();
  }

  calendarDates.forEach(dateEl => {
    dateEl.addEventListener('click', () => {
      calendarDates.forEach(el => el.classList.remove('calendar__date--active'));
      dateEl.classList.add('calendar__date--active');
      
      const dayText = dateEl.querySelector('.calendar__date-text') 
                    ? dateEl.querySelector('.calendar__date-text').textContent 
                    : dateEl.firstChild.textContent.replace(/[^\d]/g, '').trim();
      
      if (dailyDetailTitle) {
        dailyDetailTitle.textContent = `8월 ${dayText}일`;
      }
      
      renderSchedulesForDate(dayText);
    });
  });

  // 초기 로드 시 선택된 날짜 로드
  const activeDate = document.querySelector('.calendar__date--active');
  if (activeDate) {
    const dayText = activeDate.querySelector('.calendar__date-text') 
                    ? activeDate.querySelector('.calendar__date-text').textContent 
                    : activeDate.textContent.replace(/[^\d]/g, '').trim();
    renderSchedulesForDate(dayText);
  }

  // 본인 외 일정 수정 제한 로직
  document.addEventListener('click', (e) => {
    const dailyCard = e.target.closest('.daily-person-card');
    if (dailyCard) {
      const person = dailyCard.dataset.person;
      if (person !== 'me') {
        alert('본인 일정만 수정 가능합니다. 다른 가족의 일정은 확인만 할 수 있습니다.');
        e.stopPropagation();
        e.preventDefault();
      }
    }
  });

  // --- 🔟 일정 추가 및 참가자 관리 로직 ---

  let selectedParticipants = [];
  const calendars = {
    "나": [],
    "남편": [],
    "첫째": [],
    "둘째": []
  };

  // 매핑 정보 (이름 -> 시스템 ID)
  const nameToIdMap = {
    "나": "me",
    "남편": "husband",
    "첫째": "son",
    "둘째": "daughter"
  };

  const familyChips = document.querySelectorAll('.family-chip');
  const addParticipantBtn = document.getElementById('add-participant-btn');
  const customParticipantInput = document.getElementById('custom-participant');
  const selectedParticipantsContainer = document.getElementById('selected-participants');
  const saveEventBtn = document.getElementById('saveEventBtn');

  // 참가자 칩 렌더링 함수
  function renderParticipantChips() {
    if (!selectedParticipantsContainer) return;
    selectedParticipantsContainer.innerHTML = "";
    selectedParticipants.forEach((name, index) => {
      const chip = document.createElement('div');
      chip.className = 'participant-chip';
      chip.innerHTML = `${name} <span class="remove-participant" style="cursor:pointer; margin-left:4px; opacity:0.5;">&times;</span>`;
      
      // 삭제 기능
      chip.querySelector('.remove-participant').onclick = () => {
        selectedParticipants.splice(index, 1);
        renderParticipantChips();
      };
      
      selectedParticipantsContainer.appendChild(chip);
    });
  }

  // 가족 칩 클릭 이벤트
  familyChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const name = chip.dataset.name;
      selectedParticipants.push(name); // 중복 허용이므로 바로 추가
      renderParticipantChips();
      
      // 피드백을 위해 잠깐 클래스 토글 (선택 시각화)
      chip.classList.add('family-chip--active');
      setTimeout(() => chip.classList.remove('family-chip--active'), 200);
    });
  });

  // 외부인 추가 버튼
  if (addParticipantBtn) {
    addParticipantBtn.addEventListener('click', () => {
      const name = customParticipantInput.value.trim();
      if (name) {
        selectedParticipants.push(name);
        customParticipantInput.value = "";
        renderParticipantChips();
      }
    });
  }

  // 저장 버튼
  if (saveEventBtn) {
    saveEventBtn.addEventListener('click', () => {
      const title = document.getElementById('event-title').value;
      const time = document.getElementById('event-time').value;
      const location = document.getElementById('event-location').value;

      if (!title) {
        alert("일정 제목을 입력해주세요.");
        return;
      }

      // 7️⃣ 일정 데이터 구조 생성
      const newEvent = {
        title,
        time: time || "시간 미지정",
        location: location || "장소 미지정",
        participants: ["나", ...selectedParticipants] // 기본으로 "나" 포함
      };

      // 8️⃣ 가족 캘린더 자동 반영 로직
      newEvent.participants.forEach(person => {
        // calendars 객체에 존재하는 사람(가족)인 경우 해당 배열에 추가
        if (calendars[person]) {
          calendars[person].push(newEvent);
        }

        // 실제 화면상 보여지는 familyScheduleData(가상의 데이터 구조)에도 반영 (동적 연동)
        const sysId = nameToIdMap[person];
        if (sysId) {
          const activeDate = document.querySelector('.calendar__date--active');
          const day = activeDate ? (activeDate.querySelector('.calendar__date-text') ? activeDate.querySelector('.calendar__date-text').textContent : activeDate.textContent.replace(/[^\d]/g, '').trim()) : "19";
          
          if (!familyScheduleData[day]) familyScheduleData[day] = [];
          familyScheduleData[day].push({
            person: sysId,
            time: newEvent.time,
            title: newEvent.title,
            status: "방금 추가됨"
          });
        }
      });

      console.log("일정 저장 완료:", newEvent);
      console.log("전체 캘린더 상태:", calendars);

      // UI 피드백 및 닫기
      alert("일정이 저장되었습니다.");
      
      // 현재 날짜 리스트 새로고침
      const activeDate = document.querySelector('.calendar__date--active');
      if (activeDate) {
        const day = activeDate.querySelector('.calendar__date-text') ? activeDate.querySelector('.calendar__date-text').textContent : activeDate.textContent.replace(/[^\d]/g, '').trim();
        renderSchedulesForDate(day);
      }

      closeSheet(); // 바텀 시트 닫기
      
      // 입력 폼 초기화
      document.getElementById('event-title').value = "";
      document.getElementById('event-time').value = "";
      document.getElementById('event-location').value = "";
      selectedParticipants = [];
      renderParticipantChips();
    });
  }
});




