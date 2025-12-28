// ========================================
// 수강생 이름 관리
// ========================================
// students.txt 파일에서 이름을 읽어옵니다.
// 파일이 없거나 로컬 실행 시에는 아래 배열을 fallback으로 사용합니다.
const fallbackStudentNames = [
    "홍길동",
    "백경만",
    "김철수",
    "이영희",
    "박민수",
];

let studentNames = [...fallbackStudentNames];

// ========================================
// Load Student Names from File
// ========================================
async function loadStudentNamesFromFile() {
    try {
        const response = await fetch('students.txt');
        if (!response.ok) throw new Error('파일을 찾을 수 없습니다');

        const text = await response.text();
        const names = text.split('\n')
            .map(name => name.trim())
            .filter(name => name.length > 0);

        if (names.length > 0) {
            studentNames = names;
            console.log(`students.txt에서 ${names.length}명의 이름을 로드했습니다.`);
        }
    } catch (error) {
        console.log('students.txt 파일을 읽을 수 없습니다. fallback 배열을 사용합니다.');
        // fallback 배열 사용 (이미 설정됨)
    }
}

// ========================================
// Particle System
// ========================================
class Particle {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'firework', 'star', 'heart'
        this.velocity = {
            x: (Math.random() - 0.5) * 4,
            y: (Math.random() - 0.5) * 4 - 2
        };
        this.life = 100;
        this.maxLife = 100;
        this.size = Math.random() * 5 + 3;
        this.color = this.getColor();
    }

    getColor() {
        if (this.type === 'firework') {
            return `hsl(${Math.random() * 60 + 20}, 100%, ${50 + Math.random() * 20}%)`; // 황금/주황
        } else if (this.type === 'star') {
            return `hsl(${Math.random() * 30 + 45}, 100%, ${60 + Math.random() * 20}%)`; // 노란색
        } else {
            return `hsl(${Math.random() * 60 + 220}, 70%, ${50 + Math.random() * 20}%)`; // 파란/보라
        }
    }

    update() {
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.velocity.y += 0.1; // 중력
        this.life -= 2;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.fillStyle = this.color;

        if (this.type === 'heart') {
            this.drawHeart(ctx);
        } else if (this.type === 'star') {
            this.drawStar(ctx);
        } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    drawHeart(ctx) {
        const size = this.size;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + size / 4);
        ctx.bezierCurveTo(this.x, this.y, this.x - size / 2, this.y - size / 2, this.x, this.y - size);
        ctx.bezierCurveTo(this.x + size / 2, this.y - size / 2, this.x, this.y, this.x, this.y + size / 4);
        ctx.fill();
    }

    drawStar(ctx) {
        const size = this.size;
        const spikes = 5;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const angle = (i * Math.PI) / spikes;
            const radius = i % 2 === 0 ? size : size / 2;
            const x = this.x + Math.cos(angle) * radius;
            const y = this.y + Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    addParticles(x, y, count, type) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, type));
        }
    }

    update() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles = this.particles.filter(particle => {
            particle.update();
            particle.draw(this.ctx);
            return !particle.isDead();
        });

        if (this.particles.length > 0) {
            this.animationId = requestAnimationFrame(() => this.update());
        }
    }

    start() {
        if (!this.animationId) {
            this.update();
        }
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.particles = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

// ========================================
// Unicode-based Synergy Calculation
// ========================================
function getUnicodeSum(name) {
    return name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function getWeightedSum(name) {
    return name.split('').reduce((sum, char, index) => {
        const weight = [3, 2, 1][index] || 1;
        return sum + (char.charCodeAt(0) * weight);
    }, 0);
}

function getCrossProduct(name1, name2) {
    let product = 0;
    const minLength = Math.min(name1.length, name2.length);
    for (let i = 0; i < minLength; i++) {
        product += name1.charCodeAt(i) * name2.charCodeAt(name2.length - 1 - i);
    }
    return product;
}

function calculateSynergy(name1, name2) {
    const sum1 = getUnicodeSum(name1);
    const sum2 = getUnicodeSum(name2);
    const weighted1 = getWeightedSum(name1);
    const weighted2 = getWeightedSum(name2);
    const cross = getCrossProduct(name1, name2);

    // 복잡한 조합 (특정 소수: 997 사용)
    const baseScore = ((sum1 * sum2) % 997 + (weighted1 + weighted2) % 997 + cross % 997) / 3;
    const normalized = Math.floor(baseScore % 101); // 0-100 범위

    return normalized;
}

function getScoreComment(score) {
    if (score >= 95) {
        return "🔥 환상의 팀워크! 프로젝트 대박 예감!";
    } else if (score >= 80) {
        return "💪 훌륭한 협업 파트너십!";
    } else if (score >= 60) {
        return "👍 서로 보완하며 성장할 듯!";
    } else if (score >= 40) {
        return "🤝 노력하면 좋은 팀이 될 거예요!";
    } else {
        return "⚡ 정반대 매력! 오히려 시너지 폭발?!";
    }
}

function getParticleType(score) {
    if (score >= 80) {
        return 'firework';
    } else if (score >= 60) {
        return 'star';
    } else {
        return 'heart';
    }
}

// ========================================
// Session Storage - History Management
// ========================================
function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0]; // YYYY-MM-DD
}

function getCurrentTime() {
    const now = new Date();
    return now.toTimeString().slice(0, 5); // HH:MM
}

function loadRecords() {
    const data = sessionStorage.getItem('synergyHistory');
    if (!data) return [];
    return JSON.parse(data) || [];
}

function saveRecord(name1, name2, score) {
    const time = getCurrentTime();

    const records = loadRecords();
    records.unshift({ name1, name2, score, time }); // 최신 순

    // 최대 10개만 유지
    if (records.length > 10) {
        records.pop();
    }

    sessionStorage.setItem('synergyHistory', JSON.stringify(records));
}

function displayRecords() {
    const records = loadRecords();
    const historyList = document.getElementById('historyList');

    if (records.length === 0) {
        historyList.innerHTML = '<p class="history-empty">아직 측정 기록이 없습니다</p>';
        return;
    }

    historyList.innerHTML = records.map(record => `
        <div class="history-item" data-name1="${record.name1}" data-name2="${record.name2}">
            <div class="history-item-header">
                <span class="history-names">${record.name1} & ${record.name2}</span>
                <span class="history-score">${record.score}%</span>
            </div>
            <div class="history-time">${record.time}</div>
        </div>
    `).join('');

    // 기록 클릭 시 이름 자동 입력
    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            document.getElementById('name1').value = item.dataset.name1;
            document.getElementById('name2').value = item.dataset.name2;
        });
    });
}

function clearHistory() {
    sessionStorage.removeItem('synergyHistory');
    displayRecords();
    showToast('기록이 삭제되었습니다');
}

// ========================================
// Toast Notification
// ========================================
function showToast(message) {
    // 기존 토스트 제거
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    // 애니메이션 시작
    setTimeout(() => toast.classList.add('show'), 10);

    // 2초 후 제거
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// ========================================
// Random Name Selection
// ========================================
function selectRandomNames() {
    if (studentNames.length < 2) {
        alert('studentNames 배열에 최소 2명 이상의 이름을 추가해주세요.\n(script.js 파일 수정)');
        return;
    }

    // 중복 없이 2명 선정
    const shuffled = [...studentNames].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 2);

    // 입력 필드에 자동 입력
    const name1Input = document.getElementById('name1');
    const name2Input = document.getElementById('name2');

    name1Input.value = selected[0];
    name2Input.value = selected[1];

    // 깜빡임 효과
    animateRandomSelection();
}

function animateRandomSelection() {
    const inputs = [document.getElementById('name1'), document.getElementById('name2')];

    inputs.forEach(input => {
        input.style.animation = 'none';
        setTimeout(() => {
            input.style.animation = 'pulse 0.5s ease-in-out 2';
        }, 10);
    });
}

// ========================================
// Counting Animation
// ========================================
function animateCount(targetScore, duration = 2000) {
    const scoreElement = document.getElementById('scoreNumber');
    const startTime = Date.now();

    function update() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function (easeOutCubic)
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentScore = Math.floor(easeProgress * targetScore);

        scoreElement.textContent = currentScore;

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            scoreElement.textContent = targetScore;
        }
    }

    update();
}

// ========================================
// Main Application Logic
// ========================================
let particleSystem;

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize particle system
    const canvas = document.getElementById('particleCanvas');
    particleSystem = new ParticleSystem(canvas);

    // Load student names from file
    await loadStudentNamesFromFile();

    // Load and display history
    displayRecords();

    // Clear history button
    document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);

    // Random button
    document.getElementById('randomBtn').addEventListener('click', selectRandomNames);

    // Calculate button
    document.getElementById('calculateBtn').addEventListener('click', () => {
        const name1 = document.getElementById('name1').value.trim();
        const name2 = document.getElementById('name2').value.trim();

        // Validation
        if (!name1 || !name2) {
            alert('두 개의 이름을 모두 입력해주세요!');
            return;
        }

        // Show result section
        const resultSection = document.getElementById('resultSection');
        const loadingAnimation = document.getElementById('loadingAnimation');
        const resultDisplay = document.getElementById('resultDisplay');
        const resetBtn = document.getElementById('resetBtn');

        resultSection.classList.remove('hidden');
        loadingAnimation.style.display = 'block';
        resultDisplay.classList.add('hidden');
        resetBtn.classList.add('hidden');

        // Disable only calculate button during calculation
        document.getElementById('calculateBtn').disabled = true;

        // Calculate synergy after 3 seconds
        setTimeout(() => {
            const score = calculateSynergy(name1, name2);
            const comment = getScoreComment(score);
            const particleType = getParticleType(score);

            // Hide loading, show result
            loadingAnimation.style.display = 'none';
            resultDisplay.classList.remove('hidden');
            resetBtn.classList.remove('hidden');

            // Animate score counting
            animateCount(score, 2000);

            // Show comment
            document.getElementById('scoreComment').textContent = comment;

            // Trigger particles after counting animation
            setTimeout(() => {
                particleSystem.stop();
                const centerX = window.innerWidth / 2;
                const centerY = window.innerHeight / 3;
                particleSystem.addParticles(centerX, centerY, 40, particleType);
                particleSystem.start();

                // Stop particles after 3 seconds
                setTimeout(() => {
                    particleSystem.stop();
                }, 3000);
            }, 2000);

            // Save to history
            saveRecord(name1, name2, score);
            displayRecords();

            // Re-enable calculate button
            document.getElementById('calculateBtn').disabled = false;

        }, 3000);
    });

    // Reset button
    document.getElementById('resetBtn').addEventListener('click', () => {
        // Hide result section
        document.getElementById('resultSection').classList.add('hidden');
        document.getElementById('resetBtn').classList.add('hidden');

        // Reset inputs
        document.getElementById('name1').value = '';
        document.getElementById('name2').value = '';
        document.getElementById('name1').disabled = false;
        document.getElementById('name2').disabled = false;
        document.getElementById('calculateBtn').disabled = false;
        document.getElementById('randomBtn').disabled = false;

        // Stop particles
        particleSystem.stop();
    });
});
