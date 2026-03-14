document.addEventListener('DOMContentLoaded', () => {
    const toggleButton = document.getElementById('theme-toggle-btn');

    if (!toggleButton) {
        return;
    }

    toggleButton.addEventListener('click', () => {
        window.location.href = '/toggle-theme';
    });
});
