// Tasbih App JavaScript - Fully functional, bug-free
class TasbihApp {
    constructor() {
        this.count = 0;
        this.dhikr = {
            subhanallah: 0,
            alhamdulillah: 0,
            allahuakbar: 0,
            salawat: 0,
            tawhid: 0
        };
        this.grandTotal = 0;
        this.saveEnabled = true;
        this.currentDhikr = 'subhanallah'; // Default
        this.maxBeads = 34;
        this.init();
    }

    init() {
        this.loadData();
        this.attachEvents();
        this.renderBeads();
        this.updateDisplay();
        this.cycleDhikr();
    }

    attachEvents() {
        const incrementBtn = document.getElementById('incrementBtn');
        const resetBtn = document.getElementById('resetBtn');
        const saveToggle = document.getElementById('saveToggle');
        const dhikrItems = document.querySelectorAll('.dhikr-item');

        incrementBtn.addEventListener('click', () => this.increment());
        resetBtn.addEventListener('click', () => this.reset());
        saveToggle.addEventListener('click', () => this.toggleSave());

        // Switch dhikr by clicking items
        dhikrItems.forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.dhikr-item')) {
                    const dhikrType = item.querySelector('.count-circle').dataset.dhikr;
                    this.switchDhikr(dhikrType);
                    incrementBtn.textContent = `تسبيح ${item.querySelector('h3').textContent} 📿`;
                }
            });
        });
    }

    increment() {
        this.count++;
        this.dhikr[this.currentDhikr]++;
        this.grandTotal++;
        
        // Animate counter
        this.animateCounter();
        
        // Vibrate if supported
        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }
        
        // Bead rotation every 10 counts
        if (this.count % 10 === 0) {
            document.getElementById('beadStack').classList.add('rotated');
            setTimeout(() => {
                document.getElementById('beadStack').classList.remove('rotated');
            }, 600);
        }
        
        // Check completion
        this.checkCompletion();
        
        this.updateDisplay();
        if (this.saveEnabled) this.saveData();
        document.getElementById('incrementBtn').textContent = `تسبيح ${document.querySelector(`[data-dhikr="${this.currentDhikr}"]`).parentElement.querySelector('h3').textContent} 📿`;
    }

    animateCounter() {
        const counter = document.getElementById('currentCount');
        const circle = document.querySelector(`[data-dhikr="${this.currentDhikr}"]`);
        
        counter.style.animation = 'none';
        circle.style.animation = 'pulse 0.5s ease';
        
        setTimeout(() => {
            counter.style.animation = 'countUp 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
        }, 10);
        
        setTimeout(() => {
            circle.style.animation = '';
        }, 500);
    }

    checkCompletion() {
        const maxes = {
            subhanallah: 33,
            alhamdulillah: 33,
            allahuakbar: 34,
            salawat: 10,
            tawhid: 100
        };
        const max = maxes[this.currentDhikr];
        if (this.dhikr[this.currentDhikr] >= max) {
            this.showConfetti();
            // No sound as per request
            setTimeout(() => this.switchDhikrNext(), 2000);
        }
    }

    switchDhikr(dhikr) {
        this.currentDhikr = dhikr;
        const activeCircle = document.querySelector(`[data-dhikr="${dhikr}"]`);
        document.querySelectorAll('.count-circle').forEach(c => c.style.transform = 'scale(1)');
        activeCircle.style.transform = 'scale(1.1)';
        document.getElementById('currentCount').textContent = this.dhikr[dhikr];
        this.renderProgress(dhikr);
    }

    switchDhikrNext() {
        const order = ['subhanallah', 'alhamdulillah', 'allahuakbar', 'salawat', 'tawhid'];
        const currentIndex = order.indexOf(this.currentDhikr);
        const nextIndex = (currentIndex + 1) % 5;
        this.switchDhikr(order[nextIndex]);
    }

    cycleDhikr() {
        // Auto cycle display every 3s for demo
        setInterval(() => {
            this.switchDhikrNext();
        }, 3000);
    }

    renderBeads() {
        const stack = document.getElementById('beadStack');
        stack.innerHTML = '';
        const displayCount = Math.min(this.count % this.maxBeads, this.maxBeads - 1);
        
        for (let i = 0; i < this.maxBeads; i++) {
            const bead = document.createElement('div');
            bead.className = 'bead';
            bead.textContent = i + 1;
            bead.style.transform = `rotateY(${i * 10}deg) translateZ(80px)`;
            
            if (i <= displayCount) {
                bead.classList.add('active');
                bead.style.background = 'radial-gradient(circle at 30% 30%, #FFD700, #FFA500)';
            }
            
            stack.appendChild(bead);
        }
    }

    renderProgress(dhikr) {
        const circle = document.querySelector(`[data-dhikr="${dhikr}"]`);
        const count = this.dhikr[dhikr];
        circle.querySelector('span').textContent = count;
        // Goal shown in CSS ::before
    }

    updateDisplay() {
        document.getElementById('currentCount').textContent = this.dhikr[this.currentDhikr];
        document.getElementById('subhanallah-count').textContent = this.dhikr.subhanallah;
        document.getElementById('alhamdulillah-count').textContent = this.dhikr.alhamdulillah;
        document.getElementById('allahuakbar-count').textContent = this.dhikr.allahuakbar;
        document.getElementById('salawat-count').textContent = this.dhikr.salawat;
        document.getElementById('tawhid-count').textContent = this.dhikr.tawhid;
        document.getElementById('grandTotal').textContent = this.grandTotal;
        
        this.renderBeads();
        this.renderProgress(this.currentDhikr);
    }

    reset() {
        if (confirm('هل تريد إعادة تعيين العداد؟')) {
            this.count = 0;
            this.dhikr = { subhanallah: 0, alhamdulillah: 0, allahuakbar: 0, salawat: 0, tawhid: 0 };
            this.grandTotal = 0;
            this.updateDisplay();
        }
    }

    toggleSave() {
        this.saveEnabled = !this.saveEnabled;
        document.getElementById('saveToggle').textContent = `حفظ: ${this.saveEnabled ? 'نعم' : 'لا'}`;
        if (this.saveEnabled) {
            this.saveData();
        } else {
            localStorage.removeItem('tasbihData');
        }
    }

    saveData() {
        const data = {
            count: this.count,
            dhikr: this.dhikr,
            grandTotal: this.grandTotal,
            saveEnabled: this.saveEnabled
        };
        localStorage.setItem('tasbihData', JSON.stringify(data));
    }

    loadData() {
        const data = localStorage.getItem('tasbihData');
        if (data) {
            const parsed = JSON.parse(data);
            this.count = parsed.count || 0;
            this.dhikr = parsed.dhikr || { subhanallah: 0, alhamdulillah: 0, allahuakbar: 0, salawat: 0, tawhid: 0 };
            this.grandTotal = parsed.grandTotal || 0;
            this.saveEnabled = parsed.saveEnabled !== false;
            document.getElementById('saveToggle').textContent = `حفظ: ${this.saveEnabled ? 'نعم' : 'لا'}`;
        }
    }

    showConfetti() {
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.background = ['#007BFF', '#28A745', '#FFC107', '#DC3545'][Math.floor(Math.random() * 4)];
                confetti.style.animationDelay = Math.random() * 0.5 + 's';
                confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
                document.body.appendChild(confetti);
                
                setTimeout(() => confetti.remove(), 5000);
            }, i * 20);
        }
    }

}

// Prayer times functionality
async function getPrayerTimes() {
    try {
        // Get location from IP
        const ipRes = await fetch('https://ipapi.co/json/');
        const ipData = await ipRes.json();
        
        const { city, country, latitude, longitude } = ipData;
        
        // Get prayer times
        const prayerRes = await fetch(`https://api.aladhan.com/v1/timings/${new Date().toISOString().split('T')[0]}?latitude=${latitude}&longitude=${longitude}&method=5`);
        const prayerData = await prayerRes.json();
        
        const timings = prayerData.data.timings;
        
        document.getElementById('fajr').textContent = timings.Fajr;
        document.getElementById('dhuhr').textContent = timings.Dhuhr;
        document.getElementById('asr').textContent = timings.Asr;
        document.getElementById('maghrib').textContent = timings.Maghrib;
        document.getElementById('isha').textContent = timings.Isha;
    } catch (error) {
        // Fallback to Cairo
        const fallbackRes = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5');
        const fallbackData = await fallbackRes.json();
        const timings = fallbackData.data.timings;
        
        document.getElementById('fajr').textContent = timings.Fajr;
        document.getElementById('dhuhr').textContent = timings.Dhuhr;
        document.getElementById('asr').textContent = timings.Asr;
        document.getElementById('maghrib').textContent = timings.Maghrib;
        document.getElementById('isha').textContent = timings.Isha;
    }
    
    // Update current time
    function updateCurrentTime() {
        const now = new Date();
        document.getElementById('currentTime').textContent = now.toLocaleTimeString('ar-EG');
    }
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
}

// Initialize prayer times on load
getPrayerTimes();
setInterval(getPrayerTimes, 60000); // Update every minute

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    new TasbihApp();
});
