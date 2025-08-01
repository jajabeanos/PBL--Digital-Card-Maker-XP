document.addEventListener('DOMContentLoaded', () => {
    // Retro taskbar clock
    function updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
        document.querySelector('.time').textContent = timeString;
    }

    setInterval(updateClock, 1000);
    updateClock();

    // Window dragging functionality
    const windows = document.querySelectorAll('.window');
    windows.forEach(window => {
        const titleBar = window.querySelector('.title-bar');
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;

        titleBar.addEventListener('mousedown', (e) => {
            isDragging = true;
            initialX = e.clientX - window.offsetLeft;
            initialY = e.clientY - window.offsetTop;
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                window.style.left = `${currentX}px`;
                window.style.top = `${currentY}px`;
                window.style.position = 'absolute';
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
    });

    // Start menu functionality
    const startButton = document.querySelector('.start-button');
    const startMenu = document.createElement('div');
    startMenu.className = 'start-menu';
    startMenu.style.display = 'none';
    startMenu.innerHTML = `
        <div class="start-menu-item">Programs</div>
        <div class="start-menu-item">Documents</div>
        <div class="start-menu-item">Settings</div>
        <div class="start-menu-separator"></div>
        <div class="start-menu-item">Log Off</div>
    `;
    document.body.appendChild(startMenu);

    startButton.addEventListener('click', () => {
        startMenu.style.display = startMenu.style.display === 'none' ? 'block' : 'none';
    });

    document.addEventListener('click', (e) => {
        if (!startButton.contains(e.target) && !startMenu.contains(e.target)) {
            startMenu.style.display = 'none';
        }
    });
});