// ===============================================
// 1. การจัดการข้อมูลเริ่มต้นและ Local Storage
// ===============================================

// โหลดข้อมูลแฟลชการ์ดจาก Local Storage, ถ้าไม่มีให้เริ่มจาก Array ว่าง
let flashcards = JSON.parse(localStorage.getItem('flashcards')) || [];
// กำหนด ID ถัดไปสำหรับการ์ดใหม่
let nextId = localStorage.getItem('nextId') ? parseInt(localStorage.getItem('nextId')) : 1;
// ตัวแปรสำหรับเก็บ ID ของการ์ดที่กำลังแก้ไข (ถ้ามี)
let editingCardId = null;

// ฟังก์ชันสำหรับบันทึกข้อมูลทั้งหมดลง Local Storage
function saveFlashcards() {
    localStorage.setItem('flashcards', JSON.stringify(flashcards));
    localStorage.setItem('nextId', nextId);
}

// ===============================================
// 2. การจัดการ DOM Elements และ Event Listeners
// ===============================================

const addCardContainer = document.getElementById('add-card-container');
const showAddCardBtn = document.getElementById('show-add-card');
const hideAddCardBtn = document.getElementById('hide-add-card');
const saveCardBtn = document.getElementById('save-card');
const cardFrontInput = document.getElementById('card-front');
const cardBackInput = document.getElementById('card-back');
const cardCategoriesInput = document.getElementById('card-categories');
const flashcardList = document.getElementById('flashcard-list');
const categoryFilter = document.getElementById('category-filter');

// แสดงฟอร์มสร้างการ์ด
showAddCardBtn.addEventListener('click', () => {
    addCardContainer.classList.remove('hidden');
    showAddCardBtn.classList.add('hidden'); 
    cardFrontInput.focus();
    resetForm(); // ตรวจสอบให้แน่ใจว่าฟอร์มว่างเมื่อเปิด
});

// ซ่อนฟอร์มสร้างการ์ด
hideAddCardBtn.addEventListener('click', () => {
    addCardContainer.classList.add('hidden');
    showAddCardBtn.classList.remove('hidden');
    resetForm();
});

// บันทึก/แก้ไขการ์ด (เรียกใช้ฟังก์ชันจัดการหลัก)
saveCardBtn.addEventListener('click', handleSaveCard);

// ตัวกรองหมวดหมู่
categoryFilter.addEventListener('change', () => {
    renderFlashcards(categoryFilter.value);
});

// ===============================================
// 3. ฟังก์ชันหลัก: CRUD และ Utility Functions
// ===============================================

// 3.1 จัดการการบันทึก/แก้ไขการ์ด
function handleSaveCard() {
    const front = cardFrontInput.value.trim();
    const back = cardBackInput.value.trim();
    const categoryInput = cardCategoriesInput.value.trim();

    if (!front || !back) {
        alert('กรุณากรอกข้อมูลด้านหน้าและด้านหลังของการ์ด');
        return;
    }

    // แปลงข้อความหมวดหมู่เป็น Array (รองรับหลายหมวดหมู่ในการ์ดเดียว)
    const categories = categoryInput 
        ? categoryInput.split(',').map(cat => cat.trim()).filter(cat => cat.length > 0) 
        : [];

    if (editingCardId !== null) {
        // โหมดแก้ไข
        const cardIndex = flashcards.findIndex(card => card.id === editingCardId);
        if (cardIndex !== -1) {
            flashcards[cardIndex].front = front;
            flashcards[cardIndex].back = back;
            flashcards[cardIndex].categories = categories;
        }
    } else {
        // โหมดสร้างใหม่
        const newCard = {
            id: nextId++,
            front: front,
            back: back,
            categories: categories
        };
        flashcards.push(newCard);
    }
    
    saveFlashcards();
    resetForm();
    addCardContainer.classList.add('hidden');
    showAddCardBtn.classList.remove('hidden');
    
    // อัปเดตการแสดงผลทั้งหมด
    renderFlashcards(categoryFilter.value); 
    updateCategoryFilter();
}

// 3.2 ล้างฟอร์มและรีเซ็ตสถานะการแก้ไข
function resetForm() {
    cardFrontInput.value = '';
    cardBackInput.value = '';
    cardCategoriesInput.value = '';
    saveCardBtn.textContent = 'บันทึกการ์ด';
    editingCardId = null;
}

// 3.3 เริ่มโหมดแก้ไข
window.startEdit = function(cardId) { // ประกาศเป็น Global เพื่อให้เรียกใช้จาก onclick ได้
    const cardToEdit = flashcards.find(card => card.id === cardId);
    if (!cardToEdit) return;

    // เติมข้อมูลลงในฟอร์ม
    cardFrontInput.value = cardToEdit.front;
    cardBackInput.value = cardToEdit.back;
    cardCategoriesInput.value = cardToEdit.categories.join(', '); // แปลง Array กลับเป็น String

    // ตั้งค่าสถานะ
    editingCardId = cardId;
    saveCardBtn.textContent = 'บันทึกการแก้ไข';
    addCardContainer.classList.remove('hidden');
    showAddCardBtn.classList.add('hidden');
    cardFrontInput.focus();
}

// 3.4 ลบการ์ด
window.deleteCard = function(cardId) { // ประกาศเป็น Global เพื่อให้เรียกใช้จาก onclick ได้
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบการ์ดนี้?')) {
        flashcards = flashcards.filter(card => card.id !== cardId);
        saveFlashcards();
        renderFlashcards(categoryFilter.value);
        updateCategoryFilter();
    }
}

// 3.5 อัปเดต Dropdown ตัวกรองหมวดหมู่
function updateCategoryFilter() {
    const existingValue = categoryFilter.value;
    categoryFilter.innerHTML = '<option value="">-- แสดงทั้งหมด --</option>'; 

    const allCategories = new Set();
    flashcards.forEach(card => {
        card.categories.forEach(cat => allCategories.add(cat));
    });

    // เรียงตามภาษาไทยและสร้างตัวเลือก
    Array.from(allCategories).sort((a, b) => a.localeCompare(b, 'th', { sensitivity: 'base' })).forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });
    
    categoryFilter.value = existingValue;
}

// 3.6 แสดงผลแฟลชการ์ด (พร้อมระบบค้นหาตามหมวดหมู่)
function renderFlashcards(filterCategory = '') {
    flashcardList.innerHTML = ''; 
    
    // กรองการ์ดตามหมวดหมู่ที่เลือก
    const cardsToShow = filterCategory 
        ? flashcards.filter(card => card.categories.includes(filterCategory))
        : flashcards;

    if (cardsToShow.length === 0) {
        flashcardList.innerHTML = `<p style="text-align: center; color: #666; margin-top: 20px;">
                                   ไม่พบแฟลชการ์ด ${filterCategory ? `ในหมวดหมู่ "${filterCategory}"` : ''}
                                   </p>`;
        return;
    }

    cardsToShow.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'flashcard';
        cardElement.dataset.id = card.id;

        // ฟังก์ชันพลิกการ์ดเมื่อคลิก
        cardElement.addEventListener('click', (e) => {
            // ป้องกันการพลิกเมื่อคลิกปุ่มด้านใน
            if (e.target.tagName !== 'BUTTON') {
                cardElement.classList.toggle('flipped');
            }
        });

        // สร้างเนื้อหาการ์ดตามโครงสร้าง HTML/CSS ที่กำหนดไว้
        cardElement.innerHTML = `
            <div class="flashcard-inner flashcard-front">
                <div class="flashcard-content">${card.front}</div>
                <div class="flashcard-categories">
                    ${card.categories.map(cat => `<span>#${cat}</span>`).join('')}
                </div>
            </div>
            <div class="flashcard-inner flashcard-back">
                <div class="flashcard-content">${card.back}</div>
                <div class="flashcard-actions">
                    <button class="edit-card" onclick="window.startEdit(${card.id})">แก้ไข</button>
                    <button class="delete-card" onclick="window.deleteCard(${card.id})">ลบ</button>
                </div>
            </div>
        `;

        flashcardList.appendChild(cardElement);
    });
}

// ===============================================
// 4. เริ่มต้นแอปพลิเคชัน
// ===============================================
document.addEventListener('DOMContentLoaded', () => {
    // โหลดการ์ดและอัปเดตตัวกรองทันทีที่โหลดหน้า
    updateCategoryFilter();
    renderFlashcards();
});