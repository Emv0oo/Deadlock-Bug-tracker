// ========== ИНИЦИАЛИЗАЦИЯ ==========
const canvas = document.getElementById('mapCanvas');
const ctx = canvas.getContext('2d');
const modal = document.getElementById('uploadModal');
const infoModal = document.getElementById('infoModal');
const closeBtn = document.querySelector('.close');
const coordDisplay = document.getElementById('coordDisplay');
const hoverCoords = document.getElementById('hoverCoords');

let selectedTile = { x: 0, y: 0 };
let tiles = [];
let currentFilter = 'all';
let currentUser = null;
let mapImage = null; // Сохраняем карту в переменной

const GRID_SIZE = 40;
const ADMIN_PASSWORD = '321admin123';
const MAP_SIZE = 800;

canvas.width = MAP_SIZE;
canvas.height = MAP_SIZE;

// ========== ЗАГРУЗКА КАРТЫ ==========
function loadMap() {
    mapImage = new Image();
    mapImage.src = 'map.jpg';
    
    mapImage.onload = function() {
        console.log('✅ Карта загружена');
        drawMap();
    };
    
    mapImage.onerror = function() {
        console.log('❌ Карта не найдена, создаем тестовую');
        mapImage = null; // Сбрасываем, чтобы использовать тестовую
        drawTestMap();
    };
}

// Отрисовка карты
function drawMap() {
    if (mapImage && mapImage.complete && mapImage.naturalHeight > 0) {
        ctx.drawImage(mapImage, 0, 0, MAP_SIZE, MAP_SIZE);
    } else {
        drawTestMap();
    }
    drawGrid();
    drawAllBugs();
}

// Тестовая карта (если нет map.jpg)
function drawTestMap() {
    // Градиентный фон
    const gradient = ctx.createLinearGradient(0, 0, MAP_SIZE, MAP_SIZE);
    gradient.addColorStop(0, '#1a4d4d');
    gradient.addColorStop(1, '#0a3d3d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, MAP_SIZE, MAP_SIZE);
    
    // Рисуем линии как на миникарте
    ctx.strokeStyle = '#2a9d9d';
    ctx.lineWidth = 3;
    for(let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 200, 0);
        ctx.lineTo(i * 200, MAP_SIZE);
        ctx.strokeStyle = '#2a9d9d';
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * 200);
        ctx.lineTo(MAP_SIZE, i * 200);
        ctx.stroke();
    }
    
    // Текст-подсказка
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🗺️ Положите map.jpg в папку', MAP_SIZE/2, MAP_SIZE/2);
}

// ========== ЗАГРУЗКА ДАННЫХ ==========
function loadBugs() {
    const saved = localStorage.getItem('deadlockBugs');
    if (saved) {
        try {
            tiles = JSON.parse(saved);
        } catch (e) {
            tiles = [];
        }
    }
}

function saveBugs() {
    localStorage.setItem('deadlockBugs', JSON.stringify(tiles));
}

function loadUser() {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
        try {
            currentUser = JSON.parse(saved);
        } catch (e) {
            currentUser = null;
        }
    }
    updateUI();
}

function saveUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    currentUser = user;
    updateUI();
}

function updateUI() {
    const userInfo = document.getElementById('userInfo');
    const loginForm = document.getElementById('loginForm');
    const userNameDisplay = document.getElementById('userNameDisplay');
    
    if (currentUser) {
        userInfo.style.display = 'block';
        loginForm.style.display = 'none';
        userNameDisplay.innerHTML = `👤 ${currentUser.name} ${currentUser.isAdmin ? '<span class="admin-badge">ADMIN</span>' : ''}`;
    } else {
        userInfo.style.display = 'none';
        loginForm.style.display = 'flex';
    }
}

// ========== АВТОРИЗАЦИЯ ==========
document.getElementById('loginBtn').addEventListener('click', () => {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    if (!username) {
        alert('Введите имя');
        return;
    }
    
    const isAdmin = (username.toLowerCase() === 'admin' && password === ADMIN_PASSWORD);
    
    if (username.toLowerCase() === 'admin' && password !== ADMIN_PASSWORD) {
        alert('Неверный пароль администратора');
        return;
    }
    
    const user = {
        name: username,
        isAdmin: isAdmin
    };
    
    saveUser(user);
    
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    
    alert(`Добро пожаловать, ${username}!`);
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('currentUser');
    currentUser = null;
    updateUI();
});

// ========== РИСОВАНИЕ СЕТКИ ==========
function drawGrid() {
    const cellSize = MAP_SIZE / GRID_SIZE;
    
    ctx.strokeStyle = 'rgba(255, 107, 107, 0.4)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= GRID_SIZE; i++) {
        const pos = i * cellSize;
        
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, MAP_SIZE);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(MAP_SIZE, pos);
        ctx.stroke();
    }
}

// ========== РИСОВАНИЕ ВСЕХ БАГОВ ==========
function drawAllBugs() {
    const cellSize = MAP_SIZE / GRID_SIZE;
    
    const bugsByCell = {};
    tiles.forEach(bug => {
        const key = `${bug.x},${bug.y}`;
        if (!bugsByCell[key]) {
            bugsByCell[key] = [];
        }
        bugsByCell[key].push(bug);
    });
    
    Object.keys(bugsByCell).forEach(key => {
        const [x, y] = key.split(',').map(Number);
        const cellBugs = bugsByCell[key];
        const cellX = x * cellSize;
        const cellY = y * cellSize;
        
        cellBugs.forEach((bug, index) => {
            const offsetX = (index % 3) * (cellSize / 3) + cellSize / 6;
            const offsetY = Math.floor(index / 3) * (cellSize / 3) + cellSize / 6;
            
            const centerX = cellX + offsetX;
            const centerY = cellY + offsetY;
            
            let color;
            switch(bug.severity) {
                case 'critical': color = '#f44336'; break;
                case 'high': color = '#ff9800'; break;
                case 'medium': color = '#FFC107'; break;
                case 'low': color = '#4CAF50'; break;
                default: color = '#ff6b6b';
            }
            
            ctx.beginPath();
            ctx.arc(centerX, centerY, 6, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
            
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            ctx.fillStyle = 'white';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🐛', centerX, centerY);
        });
        
        if (cellBugs.length > 1) {
            ctx.fillStyle = 'white';
            ctx.font = 'bold 10px Arial';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 3;
            ctx.fillText(`${cellBugs.length}`, cellX + cellSize - 12, cellY + 15);
            ctx.shadowBlur = 0;
        }
    });
    
    updateStats();
}

// ========== ОБНОВЛЕНИЕ СТАТИСТИКИ ==========
function updateStats() {
    document.getElementById('totalMarks').textContent = tiles.length;
    const critical = tiles.filter(t => t.severity === 'critical').length;
    document.getElementById('activeMarks').textContent = critical;
}

// ========== ОБРАБОТЧИК ДВИЖЕНИЯ МЫШИ ==========
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = MAP_SIZE / rect.width;
    const scaleY = MAP_SIZE / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    const cellSize = MAP_SIZE / GRID_SIZE;
    const gridX = Math.floor(x / cellSize);
    const gridY = Math.floor(y / cellSize);
    
    if (gridX >= 0 && gridX < GRID_SIZE && gridY >= 0 && gridY < GRID_SIZE) {
        hoverCoords.textContent = `${gridX}, ${gridY}`;
        
        // Просто перерисовываем с подсветкой, используя сохраненную карту
        drawMap();
        
        // Подсветка клетки
        ctx.fillStyle = 'rgba(255, 107, 107, 0.2)';
        ctx.fillRect(gridX * cellSize, gridY * cellSize, cellSize, cellSize);
        
        // Показываем количество багов
        const bugsInCell = tiles.filter(t => t.x === gridX && t.y === gridY);
        if (bugsInCell.length > 0) {
            ctx.fillStyle = 'white';
            ctx.font = 'bold 14px Arial';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 4;
            ctx.fillText(`${bugsInCell.length} 🐛`, gridX * cellSize + 5, gridY * cellSize + 25);
            ctx.shadowBlur = 0;
        }
    }
});

// ========== ОБРАБОТЧИК КЛИКА ==========
canvas.addEventListener('click', (e) => {
    if (!currentUser) {
        alert('Пожалуйста, войдите в систему');
        return;
    }
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = MAP_SIZE / rect.width;
    const scaleY = MAP_SIZE / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    const cellSize = MAP_SIZE / GRID_SIZE;
    const gridX = Math.floor(x / cellSize);
    const gridY = Math.floor(y / cellSize);
    
    if (gridX >= 0 && gridX < GRID_SIZE && gridY >= 0 && gridY < GRID_SIZE) {
        selectedTile = { x: gridX, y: gridY };
        
        const bugsInCell = tiles.filter(t => t.x === gridX && t.y === gridY);
        
        if (bugsInCell.length > 0) {
            if (bugsInCell.length > 1) {
                showBugsList(bugsInCell, gridX, gridY);
            } else {
                showBugInfo(bugsInCell[0]);
            }
        } else {
            openNewBugModal(gridX, gridY);
        }
    }
});

// ========== ФУНКЦИИ ДЛЯ РАБОТЫ С БАГАМИ ==========
function openNewBugModal(x, y) {
    coordDisplay.textContent = `${x}, ${y}`;
    document.getElementById('tileX').value = x;
    document.getElementById('tileY').value = y;
    document.getElementById('uploadedBy').value = currentUser.name;
    modal.style.display = 'block';
}

function showBugInfo(bug) {
    const content = document.getElementById('infoModalContent');
    
    const severityColor = 
        bug.severity === 'critical' ? '#f44336' :
        bug.severity === 'high' ? '#ff9800' :
        bug.severity === 'medium' ? '#FFC107' : '#4CAF50';
    
    const canDelete = currentUser && (currentUser.isAdmin || bug.uploadedBy === currentUser.name);
    
    content.innerHTML = `
        <div class="modal-header">
            <h2>🐛 Баг в квадрате [${bug.x}, ${bug.y}]</h2>
            <span class="close" onclick="document.getElementById('infoModal').style.display='none'">&times;</span>
        </div>
        <div style="text-align: center; margin: 20px 0;">
            <img src="${bug.image}" style="max-width: 100%; max-height: 300px; border-radius: 10px; border: 3px solid #ff6b6b;" onerror="this.src='https://via.placeholder.com/300x200/333/ff6b6b?text=🐛'">
        </div>
        <div style="background: #333; padding: 20px; border-radius: 10px; margin: 20px 0;">
            <p><strong>👤 Автор:</strong> ${bug.uploadedBy}</p>
            <p><strong>🐛 Тип:</strong> ${bug.bugType}</p>
            <p><strong>⚠️ Серьезность:</strong> <span style="color: ${severityColor}">${bug.severity}</span></p>
            <p><strong>📝 Описание:</strong> ${bug.description}</p>
            <p><strong>📅 Дата:</strong> ${bug.date}</p>
        </div>
        <div style="display: flex; gap: 10px;">
            <button onclick="document.getElementById('infoModal').style.display='none'; openNewBugModal(${bug.x}, ${bug.y})" 
                style="flex: 1; padding: 12px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">
                ✏️ Добавить еще
            </button>
            ${canDelete ? `
                <button onclick="deleteBug('${bug.id}')" 
                    style="flex: 1; padding: 12px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    🗑️ Удалить
                </button>
            ` : ''}
        </div>
    `;
    
    infoModal.style.display = 'block';
}

function showBugsList(bugs, x, y) {
    const content = document.getElementById('infoModalContent');
    
    let bugsHtml = '';
    bugs.forEach(bug => {
        const severityColor = 
            bug.severity === 'critical' ? '#f44336' :
            bug.severity === 'high' ? '#ff9800' :
            bug.severity === 'medium' ? '#FFC107' : '#4CAF50';
        
        bugsHtml += `
            <div style="background: #333; padding: 15px; margin-bottom: 10px; border-radius: 8px; border-left: 4px solid ${severityColor}; cursor: pointer;" onclick="showBugInfo(${JSON.stringify(bug).replace(/"/g, '&quot;')})">
                <div><strong>${bug.uploadedBy}</strong> - ${bug.description.substring(0, 50)}...</div>
                <div style="color: #888; font-size: 12px;">${bug.date}</div>
            </div>
        `;
    });
    
    content.innerHTML = `
        <div class="modal-header">
            <h2>🐛 Баги в квадрате [${x}, ${y}] (${bugs.length})</h2>
            <span class="close" onclick="document.getElementById('infoModal').style.display='none'">&times;</span>
        </div>
        <div style="max-height: 400px; overflow-y: auto; margin: 20px 0;">
            ${bugsHtml}
        </div>
        <button onclick="document.getElementById('infoModal').style.display='none'; openNewBugModal(${x}, ${y})" 
            style="width: 100%; padding: 12px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">
            ✏️ Добавить еще
        </button>
    `;
    
    infoModal.style.display = 'block';
}

// ========== УДАЛЕНИЕ БАГА ==========
window.deleteBug = function(id) {
    const bug = tiles.find(t => t.id == id);
    
    if (!currentUser) {
        alert('Войдите в систему');
        return;
    }
    
    if (!currentUser.isAdmin && bug.uploadedBy !== currentUser.name) {
        alert('Вы можете удалять только свои баги');
        return;
    }
    
    if (confirm('Удалить этот баг?')) {
        tiles = tiles.filter(t => t.id != id);
        saveBugs();
        
        drawMap();
        updateTilesList();
        infoModal.style.display = 'none';
    }
};

// ========== ПРЕДПРОСМОТР ИЗОБРАЖЕНИЯ ==========
document.getElementById('image').addEventListener('change', function(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" style="max-width: 100%; max-height: 150px; border-radius: 5px;">`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = 'Нажмите для выбора файла';
    }
});

// ========== ОТПРАВКА ФОРМЫ ==========
document.getElementById('uploadForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const fileInput = document.getElementById('image');
    let imageUrl = 'https://via.placeholder.com/80x80/333/ff6b6b?text=🐛';
    
    if (fileInput.files[0]) {
        imageUrl = URL.createObjectURL(fileInput.files[0]);
    }
    
    const bug = {
        id: Date.now(),
        x: parseInt(document.getElementById('tileX').value),
        y: parseInt(document.getElementById('tileY').value),
        uploadedBy: document.getElementById('uploadedBy').value,
        bugType: document.getElementById('bugType').value,
        description: document.getElementById('description').value,
        severity: document.querySelector('input[name="severity"]:checked').value,
        date: new Date().toLocaleString(),
        image: imageUrl
    };
    
    tiles.push(bug);
    saveBugs();
    
    drawMap();
    updateTilesList();
    
    modal.style.display = 'none';
    e.target.reset();
    document.getElementById('imagePreview').innerHTML = 'Нажмите для выбора файла';
    
    alert('✅ Баг отмечен!');
});

// ========== ЗАКРЫТИЕ МОДАЛЬНЫХ ОКОН ==========
closeBtn.onclick = () => {
    modal.style.display = 'none';
};

window.onclick = (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
    if (e.target === infoModal) {
        infoModal.style.display = 'none';
    }
};

// ========== ФИЛЬТРАЦИЯ ==========
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        updateTilesList();
    });
});

// ========== ОБНОВЛЕНИЕ СПИСКА БАГОВ ==========
function updateTilesList() {
    const container = document.getElementById('tilesList');
    container.innerHTML = '';
    
    let filteredTiles = tiles;
    if (currentFilter !== 'all') {
        filteredTiles = tiles.filter(t => t.severity === currentFilter);
    }
    
    if (filteredTiles.length === 0) {
        container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #888; padding: 40px;">🐛 Нет багов в этой категории</div>';
        return;
    }
    
    filteredTiles.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    filteredTiles.forEach(bug => {
        const severityClass = `severity-${bug.severity}`;
        
        const canDelete = currentUser && (currentUser.isAdmin || bug.uploadedBy === currentUser.name);
        
        const div = document.createElement('div');
        div.className = 'tile-item';
        div.onclick = () => showBugInfo(bug);
        
        div.innerHTML = `
            <img src="${bug.image}" onerror="this.src='https://via.placeholder.com/80x80/333/ff6b6b?text=🐛'">
            <div class="tile-info">
                <div class="tile-coords">[${bug.x}, ${bug.y}]</div>
                <div>${bug.description.substring(0, 50)}${bug.description.length > 50 ? '...' : ''}</div>
                <div class="tile-author">👤 ${bug.uploadedBy}</div>
                <div class="tile-date">📅 ${bug.date}</div>
                <span class="tile-severity ${severityClass}">${bug.severity}</span>
            </div>
            ${canDelete ? '<button class="delete-btn" onclick="event.stopPropagation(); deleteBug(' + bug.id + ')">✖</button>' : ''}
        `;
        
        container.appendChild(div);
    });
}

// ========== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ ==========
loadMap();
loadBugs();
loadUser();
updateTilesList();