/* =====================================================
   ESTANTE — CONTROLE DE LEITURA
   Aplicação web responsiva com login, busca de livros,
   biblioteca vazia inicial e dashboard de métricas.
   ===================================================== */

(() => {
    'use strict';

    const STORAGE_USERS_KEY = 'estante_users_v1';
    const STORAGE_SESSION_KEY = 'estante_session_v1';
    const STORAGE_THEME_KEY = 'estante_theme_v1';
    const STORAGE_DATA_PREFIX = 'estante_data_v1_';

    // App State
    const state = {
        user: null,
        data: {
            books: [],
            goal: 12,
            readingLog: {}, // { 'YYYY-MM-DD': number_of_pages_read }
        },
        view: 'dashboard',
        filter: 'all',
        search: '',
        sort: 'updated',
        editingBookId: null,
        editingRating: 0,
        lastSearchResults: [],
        weeklyChart: null,
        statusChart: null,
    };

    // Helpers
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function normalizeKey(value) {
        return String(value ?? '').trim().toLowerCase();
    }

    function generateId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }
        return 'bk_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
    }

    function getLocalDateKey(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function getBookStatus(book) {
        const current = Math.max(0, Number(book.currentPage) || 0);
        const total = Math.max(1, Number(book.totalPages) || 1);
        if (current >= total) return 'completed';
        if (current > 0) return 'reading';
        return 'want';
    }

    function getStatusLabel(status) {
        if (status === 'completed') return 'Concluído';
        if (status === 'reading') return 'Lendo';
        return 'Quero ler';
    }

    function getBookPercent(book) {
        const current = Math.max(0, Number(book.currentPage) || 0);
        const total = Math.max(1, Number(book.totalPages) || 1);
        return Math.min(100, Math.round((current / total) * 100));
    }

    function secureCoverUrl(url) {
        if (!url) return '';
        const trimmed = String(url).trim();
        if (trimmed.startsWith('http://')) {
            return 'https://' + trimmed.slice(7);
        }
        if (trimmed.startsWith('https://')) {
            return trimmed;
        }
        return '';
    }

    async function hashPassword(password) {
        const salt = 'estante_salt_v1::';
        const input = salt + password;
        if (window.crypto && window.crypto.subtle) {
            const encoder = new TextEncoder();
            const buffer = await window.crypto.subtle.digest('SHA-256', encoder.encode(input));
            return Array.from(new Uint8Array(buffer))
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('');
        }
        // Fallback for non-secure contexts (e.g. file://)
        let hash = 0;
        for (let i = 0; i < input.length; i++) {
            hash = (hash << 5) - hash + input.charCodeAt(i);
            hash |= 0;
        }
        return 'fb_' + Math.abs(hash).toString(16);
    }

    function showToast(message, type = 'info') {
        const container = $('#toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        const icon =
            type === 'success'
                ? 'fa-circle-check'
                : type === 'error'
                ? 'fa-circle-exclamation'
                : 'fa-circle-info';
        toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(message)}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(8px)';
            toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
            setTimeout(() => toast.remove(), 220);
        }, 3200);
    }

    // =====================================================
    // STORAGE (USERS, SESSION, DATA, THEME)
    // =====================================================
    function loadUsers() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || {};
        } catch {
            return {};
        }
    }

    function saveUsers(users) {
        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    }

    function getUserDataKey(emailKey) {
        return STORAGE_DATA_PREFIX + emailKey;
    }

    function loadUserData(emailKey) {
        const fallback = { books: [], goal: 12, readingLog: {} };
        try {
            const raw = localStorage.getItem(getUserDataKey(emailKey));
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return {
                books: Array.isArray(parsed.books) ? parsed.books : [],
                goal: Math.max(1, Number(parsed.goal) || 12),
                readingLog: parsed.readingLog && typeof parsed.readingLog === 'object' ? parsed.readingLog : {},
            };
        } catch {
            return fallback;
        }
    }

    function saveUserData() {
        if (!state.user) return;
        localStorage.setItem(getUserDataKey(state.user.key), JSON.stringify(state.data));
    }

    function saveSession(emailKey, remember) {
        const payload = JSON.stringify({ key: emailKey, remember: Boolean(remember) });
        if (remember) {
            localStorage.setItem(STORAGE_SESSION_KEY, payload);
            sessionStorage.removeItem(STORAGE_SESSION_KEY);
        } else {
            sessionStorage.setItem(STORAGE_SESSION_KEY, payload);
            localStorage.removeItem(STORAGE_SESSION_KEY);
        }
    }

    function clearSession() {
        localStorage.removeItem(STORAGE_SESSION_KEY);
        sessionStorage.removeItem(STORAGE_SESSION_KEY);
    }

    function restoreSession() {
        try {
            const raw = localStorage.getItem(STORAGE_SESSION_KEY) || sessionStorage.getItem(STORAGE_SESSION_KEY);
            if (!raw) return null;
            const session = JSON.parse(raw);
            const users = loadUsers();
            if (session && session.key && users[session.key]) {
                return users[session.key];
            }
        } catch {
            return null;
        }
        return null;
    }

    // Theme
    function applyTheme(theme) {
        const valid = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', valid);
        localStorage.setItem(STORAGE_THEME_KEY, valid);

        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', valid === 'light' ? '#f6f2ec' : '#121110');
        }

        const desktopBtn = $('#theme-toggle-desktop');
        const mobileBtn = $('#theme-toggle-mobile');
        if (desktopBtn) {
            desktopBtn.innerHTML =
                valid === 'dark'
                    ? '<i class="fa-solid fa-sun"></i><span>Tema claro</span>'
                    : '<i class="fa-solid fa-moon"></i><span>Tema escuro</span>';
        }
        if (mobileBtn) {
            mobileBtn.innerHTML =
                valid === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        }

        if (state.user) {
            renderCharts();
        }
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
    }

    // =====================================================
    // AUTHENTICATION FLOW
    // =====================================================
    function switchAuthTab(tabName) {
        $$('.auth-tab').forEach((btn) => {
            const isActive = btn.dataset.authTab === tabName;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', String(isActive));
        });
        $('#login-form').classList.toggle('hidden', tabName !== 'login');
        $('#register-form').classList.toggle('hidden', tabName !== 'register');
        $('#login-error').classList.add('hidden');
        $('#register-error').classList.add('hidden');
    }

    function showAuthScreen() {
        $('#auth-screen').classList.remove('hidden');
        $('#app-shell').classList.add('hidden');
    }

    function enterApp(user) {
        state.user = user;
        state.data = loadUserData(user.key);

        $('#auth-screen').classList.add('hidden');
        $('#app-shell').classList.remove('hidden');

        // Update user display
        const firstName = user.name.trim().split(/\s+/)[0] || user.name;
        $('#greeting-name').textContent = firstName;
        $('#user-name-desktop').textContent = user.name;
        $('#user-email-desktop').textContent = user.email;
        $('#user-avatar-desktop').textContent = firstName.charAt(0).toUpperCase();
        $('#settings-user-label').textContent = `${user.name} (${user.email})`;
        $('#settings-goal-input').value = state.data.goal;

        const now = new Date();
        const formattedDate = now.toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        });
        $('#greeting-date').textContent = formattedDate;
        $('#goal-year').textContent = now.getFullYear();

        switchView('dashboard');
        renderAll();
    }

    async function handleLogin(event) {
        event.preventDefault();
        const emailRaw = $('#login-email').value.trim();
        const emailKey = normalizeKey(emailRaw);
        const password = $('#login-password').value;
        const remember = $('#login-remember').checked;
        const errorEl = $('#login-error');

        errorEl.classList.add('hidden');

        const users = loadUsers();
        const user = users[emailKey];
        if (!user) {
            errorEl.textContent = 'Conta não encontrada. Crie uma conta na aba "Criar conta".';
            errorEl.classList.remove('hidden');
            return;
        }

        const hash = await hashPassword(password);
        if (hash !== user.passwordHash) {
            errorEl.textContent = 'Senha incorreta. Tente novamente.';
            errorEl.classList.remove('hidden');
            return;
        }

        saveSession(emailKey, remember);
        enterApp(user);
        showToast(`Bem-vindo de volta, ${user.name.split(/\s+/)[0]}!`, 'success');
    }

    async function handleRegister(event) {
        event.preventDefault();
        const name = $('#register-name').value.trim();
        const emailRaw = $('#register-email').value.trim();
        const emailKey = normalizeKey(emailRaw);
        const password = $('#register-password').value;
        const confirm = $('#register-confirm').value;
        const errorEl = $('#register-error');

        errorEl.classList.add('hidden');

        if (!name || !emailKey) {
            errorEl.textContent = 'Preencha seu nome e e-mail ou usuário.';
            errorEl.classList.remove('hidden');
            return;
        }

        if (password.length < 4) {
            errorEl.textContent = 'A senha deve ter pelo menos 4 caracteres.';
            errorEl.classList.remove('hidden');
            return;
        }

        if (password !== confirm) {
            errorEl.textContent = 'As senhas não coincidem.';
            errorEl.classList.remove('hidden');
            return;
        }

        const users = loadUsers();
        if (users[emailKey]) {
            errorEl.textContent = 'Já existe uma conta cadastrada com esse e-mail ou usuário.';
            errorEl.classList.remove('hidden');
            return;
        }

        const passwordHash = await hashPassword(password);
        const newUser = {
            key: emailKey,
            name,
            email: emailRaw,
            passwordHash,
            createdAt: new Date().toISOString(),
        };

        users[emailKey] = newUser;
        saveUsers(users);
        saveSession(emailKey, true);

        // Ensure library starts completely empty
        localStorage.setItem(
            getUserDataKey(emailKey),
            JSON.stringify({ books: [], goal: 12, readingLog: {} })
        );

        enterApp(newUser);
        showToast('Conta criada! Sua biblioteca está pronta.', 'success');
    }

    function handleLogout() {
        closeAllModals();
        clearSession();
        state.user = null;
        if (state.weeklyChart) {
            state.weeklyChart.destroy();
            state.weeklyChart = null;
        }
        if (state.statusChart) {
            state.statusChart.destroy();
            state.statusChart = null;
        }
        $('#login-password').value = '';
        showAuthScreen();
        showToast('Você saiu da sua conta.', 'info');
    }

    // =====================================================
    // NAVIGATION & MODALS
    // =====================================================
    function switchView(viewName) {
        state.view = viewName;
        $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewName}`));
        $$('.nav-item, .mobile-nav-item').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.view === viewName);
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (viewName === 'dashboard') {
            renderCharts();
        }
    }

    function openModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('hidden');
        if ($$('.modal:not(.hidden)').length === 0) {
            document.body.style.overflow = '';
        }
    }

    function closeAllModals() {
        $$('.modal').forEach((m) => m.classList.add('hidden'));
        document.body.style.overflow = '';
    }

    function switchAddTab(tabName) {
        $$('.modal-tab').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.addTab === tabName);
        });
        $('#add-tab-search').classList.toggle('hidden', tabName !== 'search');
        $('#manual-book-form').classList.toggle('hidden', tabName !== 'manual');
    }

    // =====================================================
    // COVER COMPONENT
    // =====================================================
    function renderCoverHtml(book, isThumb = false) {
        const cover = secureCoverUrl(book.cover);
        if (cover) {
            return `<img src="${escapeHtml(cover)}" alt="Capa de ${escapeHtml(book.title)}" loading="lazy">`;
        }
        if (isThumb) {
            return `<div class="cover-fallback thumb"><i class="fa-solid fa-book"></i></div>`;
        }
        return `
            <div class="cover-fallback">
                <i class="fa-solid fa-book-open"></i>
                <span>${escapeHtml(book.title)}</span>
            </div>
        `;
    }

    // =====================================================
    // METRICS & DASHBOARD RENDERING
    // =====================================================
    function calculateStreak() {
        const log = state.data.readingLog || {};
        let streak = 0;
        const cursor = new Date();
        cursor.setHours(0, 0, 0, 0);

        const todayKey = getLocalDateKey(cursor);
        // If user hasn't logged today yet, check starting from yesterday so active streak stays visible
        if (!(Number(log[todayKey]) > 0)) {
            cursor.setDate(cursor.getDate() - 1);
        }

        while (true) {
            const key = getLocalDateKey(cursor);
            if (Number(log[key]) > 0) {
                streak += 1;
                cursor.setDate(cursor.getDate() - 1);
            } else {
                break;
            }
        }
        return streak;
    }

    function getLast7DaysData() {
        const log = state.data.readingLog || {};
        const labels = [];
        const values = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const key = getLocalDateKey(d);
            const label = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
            labels.push(label.charAt(0).toUpperCase() + label.slice(1));
            values.push(Math.max(0, Number(log[key]) || 0));
        }

        return { labels, values, total: values.reduce((a, b) => a + b, 0) };
    }

    function renderDashboard() {
        const books = state.data.books;
        const totalBooks = books.length;
        let readingCount = 0;
        let completedCount = 0;
        let wantCount = 0;
        let pagesRead = 0;
        let totalPagesAll = 0;

        books.forEach((book) => {
            const status = getBookStatus(book);
            if (status === 'reading') readingCount++;
            else if (status === 'completed') completedCount++;
            else wantCount++;

            const current = Math.max(0, Number(book.currentPage) || 0);
            const total = Math.max(1, Number(book.totalPages) || 1);
            pagesRead += Math.min(current, total);
            totalPagesAll += total;
        });

        const overallProgress = totalPagesAll > 0 ? Math.round((pagesRead / totalPagesAll) * 100) : 0;
        const streak = calculateStreak();

        $('#kpi-total-books').textContent = totalBooks;
        $('#kpi-reading-books').textContent = readingCount;
        $('#kpi-completed-books').textContent = completedCount;
        $('#kpi-pages-read').textContent = pagesRead.toLocaleString('pt-BR');
        $('#kpi-overall-progress').textContent = `${overallProgress}%`;
        $('#kpi-streak').textContent = `${streak} ${streak === 1 ? 'dia' : 'dias'}`;
        $('#sidebar-book-count').textContent = totalBooks;

        // Annual goal
        const goal = Math.max(1, Number(state.data.goal) || 12);
        const goalPercent = Math.min(100, Math.round((completedCount / goal) * 100));
        const remaining = Math.max(0, goal - completedCount);

        $('#goal-subtitle').textContent = `${completedCount} de ${goal} livros concluídos`;
        $('#goal-progress-bar').style.width = `${goalPercent}%`;
        $('#goal-percent').textContent = `${goalPercent}% da meta atingida`;
        $('#goal-remaining').textContent =
            remaining === 0 ? 'Meta alcançada!' : `Faltam ${remaining} ${remaining === 1 ? 'livro' : 'livros'}`;

        // Continue Reading
        const continueContainer = $('#continue-reading-list');
        const readingBooks = books
            .filter((b) => getBookStatus(b) === 'reading')
            .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
            .slice(0, 4);

        if (readingBooks.length === 0) {
            continueContainer.innerHTML = `
                <div class="continue-empty">
                    ${
                        totalBooks === 0
                            ? 'Nenhum livro em leitura ainda. Clique em <strong>Adicionar livro</strong> para começar sua estante.'
                            : 'Você não tem livros em andamento no momento. Abra um livro na biblioteca e atualize sua página.'
                    }
                </div>
            `;
        } else {
            continueContainer.innerHTML = readingBooks
                .map((book) => {
                    const percent = getBookPercent(book);
                    return `
                        <article class="continue-card" data-open-book="${escapeHtml(book.id)}">
                            <div class="continue-thumb">${renderCoverHtml(book, true)}</div>
                            <div class="continue-info">
                                <h4>${escapeHtml(book.title)}</h4>
                                <p>${escapeHtml(book.author || 'Autor desconhecido')}</p>
                                <div class="progress-track">
                                    <div class="progress-fill" style="width: ${percent}%;"></div>
                                </div>
                                <div class="continue-meta">
                                    <span>${percent}%</span>
                                    <span>pág. ${book.currentPage} / ${book.totalPages}</span>
                                </div>
                            </div>
                        </article>
                    `;
                })
                .join('');
        }

        renderCharts({ readingCount, wantCount, completedCount });
    }

    function renderCharts(counts) {
        if (typeof Chart === 'undefined') return;

        const books = state.data.books;
        const c =
            counts ||
            books.reduce(
                (acc, b) => {
                    const s = getBookStatus(b);
                    if (s === 'reading') acc.readingCount++;
                    else if (s === 'completed') acc.completedCount++;
                    else acc.wantCount++;
                    return acc;
                },
                { readingCount: 0, wantCount: 0, completedCount: 0 }
            );

        const styles = getComputedStyle(document.documentElement);
        const accent = styles.getPropertyValue('--accent').trim() || '#d97736';
        const amber = styles.getPropertyValue('--amber').trim() || '#e2a447';
        const sage = styles.getPropertyValue('--sage').trim() || '#4ea578';
        const slate = styles.getPropertyValue('--slate').trim() || '#6f98c7';
        const gridColor = styles.getPropertyValue('--chart-grid').trim() || 'rgba(255,255,255,0.08)';
        const labelColor = styles.getPropertyValue('--chart-label').trim() || '#9e958a';

        // Weekly Bar Chart
        const weekly = getLast7DaysData();
        $('#weekly-pages-summary').textContent = `${weekly.total.toLocaleString('pt-BR')} ${
            weekly.total === 1 ? 'página' : 'páginas'
        } nos últimos 7 dias`;

        const weeklyCanvas = $('#weekly-chart');
        if (state.weeklyChart) {
            state.weeklyChart.destroy();
        }

        state.weeklyChart = new Chart(weeklyCanvas, {
            type: 'bar',
            data: {
                labels: weekly.labels,
                datasets: [
                    {
                        label: 'Páginas lidas',
                        data: weekly.values,
                        backgroundColor: accent,
                        borderRadius: 8,
                        borderSkipped: false,
                        maxBarThickness: 38,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `${ctx.parsed.y} páginas`,
                        },
                    },
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: labelColor, font: { family: 'Plus Jakarta Sans', size: 12 } },
                    },
                    y: {
                        beginAtZero: true,
                        suggestedMax: 20,
                        grid: { color: gridColor },
                        ticks: {
                            color: labelColor,
                            precision: 0,
                            font: { family: 'Plus Jakarta Sans', size: 11 },
                        },
                    },
                },
            },
        });

        // Status Doughnut Chart
        const total = c.readingCount + c.wantCount + c.completedCount;
        const emptyEl = $('#status-chart-empty');
        const statusCanvas = $('#status-chart');

        if (state.statusChart) {
            state.statusChart.destroy();
            state.statusChart = null;
        }

        if (total === 0) {
            emptyEl.classList.remove('hidden');
            statusCanvas.classList.add('hidden');
            return;
        }

        emptyEl.classList.add('hidden');
        statusCanvas.classList.remove('hidden');

        state.statusChart = new Chart(statusCanvas, {
            type: 'doughnut',
            data: {
                labels: ['Lendo', 'Quero ler', 'Concluídos'],
                datasets: [
                    {
                        data: [c.readingCount, c.wantCount, c.completedCount],
                        backgroundColor: [amber, slate, sage],
                        borderWidth: 0,
                        hoverOffset: 6,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '66%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: labelColor,
                            padding: 16,
                            usePointStyle: true,
                            pointStyle: 'circle',
                            font: { family: 'Plus Jakarta Sans', size: 12 },
                        },
                    },
                },
            },
        });
    }

    // =====================================================
    // LIBRARY RENDERING
    // =====================================================
    function renderLibrary() {
        const books = state.data.books;
        const hasBooks = books.length > 0;

        $('#library-empty').classList.toggle('hidden', hasBooks);
        $('#library-controls').classList.toggle('hidden', !hasBooks);

        if (!hasBooks) {
            $('#library-grid').innerHTML = '';
            $('#library-no-results').classList.add('hidden');
            return;
        }

        const query = normalizeKey(state.search);
        const filtered = books.filter((book) => {
            const status = getBookStatus(book);
            if (state.filter !== 'all' && status !== state.filter) return false;
            if (!query) return true;
            return (
                normalizeKey(book.title).includes(query) ||
                normalizeKey(book.author).includes(query) ||
                normalizeKey(book.category).includes(query)
            );
        });

        filtered.sort((a, b) => {
            switch (state.sort) {
                case 'progress_desc':
                    return getBookPercent(b) - getBookPercent(a);
                case 'progress_asc':
                    return getBookPercent(a) - getBookPercent(b);
                case 'title_asc':
                    return a.title.localeCompare(b.title, 'pt-BR');
                case 'author_asc':
                    return (a.author || '').localeCompare(b.author || '', 'pt-BR');
                default:
                    return new Date(b.updatedAt || b.addedAt || 0) - new Date(a.updatedAt || a.addedAt || 0);
            }
        });

        $('#library-no-results').classList.toggle('hidden', filtered.length > 0);

        $('#library-grid').innerHTML = filtered
            .map((book) => {
                const status = getBookStatus(book);
                const percent = getBookPercent(book);
                const isDone = status === 'completed';

                return `
                    <article class="book-card" data-open-book="${escapeHtml(book.id)}">
                        <div class="book-cover-stage">
                            <span class="status-badge book-cover-badge ${status}">${getStatusLabel(status)}</span>
                            ${renderCoverHtml(book)}
                        </div>
                        <div class="book-card-body">
                            <h3 class="book-card-title">${escapeHtml(book.title)}</h3>
                            <p class="book-card-author">${escapeHtml(book.author || 'Autor desconhecido')}</p>
                            <div class="book-card-progress">
                                <div class="book-card-stats ${isDone ? 'done' : ''}">
                                    <strong>${percent}%</strong>
                                    <span>${book.currentPage} / ${book.totalPages} págs</span>
                                </div>
                                <div class="progress-track">
                                    <div class="progress-fill ${isDone ? 'sage' : ''}" style="width: ${percent}%;"></div>
                                </div>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    function renderAll() {
        renderDashboard();
        renderLibrary();
    }

    // =====================================================
    // BOOK SEARCH (GOOGLE BOOKS + OPEN LIBRARY FALLBACK)
    // =====================================================
    async function searchGoogleBooks(query) {
        const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=12&printType=books`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Google Books error');
        const data = await response.json();
        if (!Array.isArray(data.items)) return [];

        return data.items.map((item) => {
            const info = item.volumeInfo || {};
            const isbns = Array.isArray(info.industryIdentifiers) ? info.industryIdentifiers : [];
            const isbn13 = isbns.find((x) => x.type === 'ISBN_13') || isbns[0];
            const rawCover =
                (info.imageLinks && (info.imageLinks.thumbnail || info.imageLinks.smallThumbnail)) || '';

            return {
                externalId: `gb_${item.id}`,
                title: info.title || 'Sem título',
                author: Array.isArray(info.authors) ? info.authors.join(', ') : 'Autor desconhecido',
                totalPages: Number(info.pageCount) > 0 ? Number(info.pageCount) : 200,
                hasRealPages: Number(info.pageCount) > 0,
                publisher: info.publisher || '',
                year: info.publishedDate ? String(info.publishedDate).slice(0, 4) : '',
                category: Array.isArray(info.categories) ? info.categories[0] : '',
                isbn: isbn13 ? isbn13.identifier : '',
                cover: secureCoverUrl(rawCover),
            };
        });
    }

    async function searchOpenLibrary(query) {
        const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=12`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Open Library error');
        const data = await response.json();
        if (!Array.isArray(data.docs)) return [];

        return data.docs.map((doc) => ({
            externalId: `ol_${doc.key || Math.random().toString(36).slice(2)}`,
            title: doc.title || 'Sem título',
            author: Array.isArray(doc.author_name) ? doc.author_name.join(', ') : 'Autor desconhecido',
            totalPages: Number(doc.number_of_pages_median) > 0 ? Number(doc.number_of_pages_median) : 200,
            hasRealPages: Number(doc.number_of_pages_median) > 0,
            publisher: Array.isArray(doc.publisher) ? doc.publisher[0] : '',
            year: doc.first_publish_year ? String(doc.first_publish_year) : '',
            category: Array.isArray(doc.subject) ? doc.subject[0] : '',
            isbn: Array.isArray(doc.isbn) ? doc.isbn[0] : '',
            cover: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : '',
        }));
    }

    async function handleBookSearch(event) {
        event.preventDefault();
        const query = $('#book-search-input').value.trim();
        if (!query) return;

        const statusEl = $('#book-search-status');
        const resultsEl = $('#book-search-results');
        const searchBtn = $('#book-search-btn');

        statusEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Buscando livros...';
        resultsEl.innerHTML = '';
        searchBtn.disabled = true;

        let results = [];
        try {
            results = await searchGoogleBooks(query);
        } catch {
            results = [];
        }

        if (results.length === 0) {
            try {
                results = await searchOpenLibrary(query);
            } catch {
                results = [];
            }
        }

        searchBtn.disabled = false;
        state.lastSearchResults = results;

        if (results.length === 0) {
            statusEl.innerHTML =
                'Nenhum livro encontrado. Tente outro termo ou use a aba <strong>Cadastro manual</strong>.';
            return;
        }

        statusEl.textContent = `${results.length} resultado(s) encontrado(s). Selecione um livro para adicionar:`;

        resultsEl.innerHTML = results
            .map((book, idx) => {
                const pagesText = book.hasRealPages ? `${book.totalPages} págs` : 'Páginas não informadas';
                return `
                    <div class="search-result-item">
                        <div class="result-cover">${renderCoverHtml(book, true)}</div>
                        <div class="result-info">
                            <h4>${escapeHtml(book.title)}</h4>
                            <p>${escapeHtml(book.author)}</p>
                            <div class="result-meta">
                                <span>${escapeHtml(pagesText)}</span>
                                ${book.year ? `<span>${escapeHtml(book.year)}</span>` : ''}
                                ${book.publisher ? `<span>${escapeHtml(book.publisher)}</span>` : ''}
                            </div>
                        </div>
                        <button type="button" class="btn btn-primary btn-sm" data-select-result="${idx}">
                            <i class="fa-solid fa-plus"></i> Adicionar
                        </button>
                    </div>
                `;
            })
            .join('');
    }

    function addBookToLibrary(bookInput) {
        const now = new Date().toISOString();
        const newBook = {
            id: generateId(),
            externalId: bookInput.externalId || '',
            title: bookInput.title.trim(),
            author: (bookInput.author || 'Autor desconhecido').trim(),
            totalPages: Math.max(1, Number(bookInput.totalPages) || 200),
            currentPage: 0,
            publisher: (bookInput.publisher || '').trim(),
            year: (bookInput.year || '').trim(),
            category: (bookInput.category || '').trim(),
            isbn: (bookInput.isbn || '').trim(),
            cover: secureCoverUrl(bookInput.cover || ''),
            notes: (bookInput.notes || '').trim(),
            rating: 0,
            addedAt: now,
            updatedAt: now,
        };

        state.data.books.unshift(newBook);
        saveUserData();
        renderAll();
        closeModal('add-book-modal');
        showToast(`"${newBook.title}" adicionado à biblioteca!`, 'success');

        // Open details so user can confirm physical page count or start tracking immediately
        switchView('library');
        openBookDetail(newBook.id);
    }

    function handleManualBookSubmit(event) {
        event.preventDefault();
        const title = $('#manual-title').value.trim();
        const author = $('#manual-author').value.trim();
        const totalPages = Number($('#manual-pages').value);

        if (!title || !author || totalPages < 1) {
            showToast('Preencha título, autor e total de páginas.', 'error');
            return;
        }

        addBookToLibrary({
            title,
            author,
            totalPages,
            category: $('#manual-category').value,
            publisher: $('#manual-publisher').value,
            year: $('#manual-year').value,
            isbn: $('#manual-isbn').value,
            cover: $('#manual-cover').value,
            notes: $('#manual-notes').value,
        });

        event.target.reset();
    }

    // =====================================================
    // BOOK DETAILS & PROGRESS TRACKING
    // =====================================================
    function updateStarButtons(rating) {
        $$('#detail-star-rating button').forEach((btn) => {
            btn.classList.toggle('active', Number(btn.dataset.star) <= rating);
        });
    }

    function syncDetailProgressPreview() {
        const totalInput = $('#detail-total-pages');
        const currentInput = $('#detail-current-page');
        const slider = $('#detail-page-slider');

        const total = Math.max(1, Number(totalInput.value) || 1);
        let current = Math.max(0, Number(currentInput.value) || 0);
        if (current > total) {
            current = total;
            currentInput.value = total;
        }

        slider.max = total;
        slider.value = current;

        const percent = Math.min(100, Math.round((current / total) * 100));
        $('#detail-percent').textContent = `${percent}%`;
        $('#detail-pages-label').textContent = `${current} de ${total} páginas`;
        $('#detail-progress-bar').style.width = `${percent}%`;
        $('#detail-progress-bar').classList.toggle('sage', current >= total);

        const status = current >= total ? 'completed' : current > 0 ? 'reading' : 'want';
        const badge = $('#detail-status-badge');
        badge.className = `status-badge ${status}`;
        badge.textContent = getStatusLabel(status);
    }

    function openBookDetail(bookId) {
        const book = state.data.books.find((b) => b.id === bookId);
        if (!book) return;

        state.editingBookId = book.id;
        state.editingRating = Number(book.rating) || 0;

        $('#detail-book-title').textContent = book.title;
        $('#detail-book-author').textContent = book.author || 'Autor desconhecido';
        $('#detail-cover-wrap').innerHTML = renderCoverHtml(book);

        $('#detail-current-page').value = book.currentPage || 0;
        $('#detail-total-pages').value = book.totalPages || 1;
        $('#detail-category').value = book.category || '';
        $('#detail-publisher').value = book.publisher || '';
        $('#detail-year').value = book.year || '';
        $('#detail-isbn').value = book.isbn || '';
        $('#detail-notes').value = book.notes || '';

        updateStarButtons(state.editingRating);
        syncDetailProgressPreview();
        openModal('book-detail-modal');
    }

    function handleSaveBookDetail(event) {
        event.preventDefault();
        const book = state.data.books.find((b) => b.id === state.editingBookId);
        if (!book) return;

        const previousPage = Math.max(0, Number(book.currentPage) || 0);
        const totalPages = Math.max(1, Number($('#detail-total-pages').value) || 1);
        const currentPage = Math.min(totalPages, Math.max(0, Number($('#detail-current-page').value) || 0));

        // Track daily pages read when advancing
        const delta = currentPage - previousPage;
        if (delta > 0) {
            const todayKey = getLocalDateKey();
            state.data.readingLog[todayKey] = (Number(state.data.readingLog[todayKey]) || 0) + delta;
        }

        const wasCompleted = getBookStatus(book) === 'completed';

        book.totalPages = totalPages;
        book.currentPage = currentPage;
        book.category = $('#detail-category').value.trim();
        book.publisher = $('#detail-publisher').value.trim();
        book.year = $('#detail-year').value.trim();
        book.isbn = $('#detail-isbn').value.trim();
        book.notes = $('#detail-notes').value.trim();
        book.rating = state.editingRating;
        book.updatedAt = new Date().toISOString();

        const isNowCompleted = getBookStatus(book) === 'completed';

        saveUserData();
        renderAll();
        closeModal('book-detail-modal');

        if (!wasCompleted && isNowCompleted) {
            showToast(`Parabéns! Você concluiu "${book.title}"!`, 'success');
        } else {
            showToast(`Progresso salvo: ${getBookPercent(book)}%`, 'success');
        }
    }

    function handleDeleteBook() {
        const book = state.data.books.find((b) => b.id === state.editingBookId);
        if (!book) return;

        if (!window.confirm(`Remover "${book.title}" da sua biblioteca?`)) return;

        state.data.books = state.data.books.filter((b) => b.id !== book.id);
        saveUserData();
        renderAll();
        closeModal('book-detail-modal');
        showToast('Livro removido da biblioteca.', 'info');
    }

    // =====================================================
    // SETTINGS & JSON BACKUP
    // =====================================================
    function handleSaveGoal() {
        const value = Math.max(1, Math.min(365, Number($('#settings-goal-input').value) || 12));
        state.data.goal = value;
        saveUserData();
        renderDashboard();
        showToast(`Meta anual atualizada para ${value} livros.`, 'success');
    }

    function handleExportBackup() {
        const payload = {
            app: 'Estante - Controle de Leitura',
            version: 1,
            exportedAt: new Date().toISOString(),
            user: state.user ? state.user.name : '',
            data: state.data,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `estante-backup-${getLocalDateKey()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Backup exportado com sucesso!', 'success');
    }

    function handleImportBackup(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(String(reader.result));
                const imported = parsed.data || parsed;
                if (!Array.isArray(imported.books)) {
                    throw new Error('Formato inválido');
                }
                state.data = {
                    books: imported.books,
                    goal: Math.max(1, Number(imported.goal) || 12),
                    readingLog:
                        imported.readingLog && typeof imported.readingLog === 'object' ? imported.readingLog : {},
                };
                saveUserData();
                $('#settings-goal-input').value = state.data.goal;
                renderAll();
                closeModal('settings-modal');
                showToast(`${state.data.books.length} livro(s) importado(s)!`, 'success');
            } catch {
                showToast('Arquivo de backup inválido.', 'error');
            }
        };
        reader.readAsText(file);
        event.target.value = '';
    }

    // =====================================================
    // EVENT LISTENERS
    // =====================================================
    function bindEvents() {
        // Auth tabs & forms
        $$('.auth-tab').forEach((btn) =>
            btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab))
        );
        $('#login-form').addEventListener('submit', handleLogin);
        $('#register-form').addEventListener('submit', handleRegister);

        // Password toggles
        $$('.password-toggle').forEach((btn) => {
            btn.addEventListener('click', () => {
                const input = document.getElementById(btn.dataset.target);
                if (!input) return;
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                btn.innerHTML = isPassword
                    ? '<i class="fa-regular fa-eye-slash"></i>'
                    : '<i class="fa-regular fa-eye"></i>';
            });
        });

        // Navigation
        $$('.nav-item, .mobile-nav-item').forEach((btn) => {
            btn.addEventListener('click', () => switchView(btn.dataset.view));
        });
        $$('[data-goto-view]').forEach((btn) => {
            btn.addEventListener('click', () => switchView(btn.dataset.gotoView));
        });

        // Theme toggles
        $('#theme-toggle-desktop').addEventListener('click', toggleTheme);
        $('#theme-toggle-mobile').addEventListener('click', toggleTheme);

        // Logout
        $('#logout-btn-desktop').addEventListener('click', handleLogout);
        $('#logout-btn-modal').addEventListener('click', handleLogout);

        // Open Add Book Modal
        $$('[data-open-add-modal]').forEach((btn) => {
            btn.addEventListener('click', () => {
                switchAddTab('search');
                openModal('add-book-modal');
                setTimeout(() => $('#book-search-input').focus(), 120);
            });
        });

        // Open Settings Modal
        $$('[data-open-settings-modal]').forEach((btn) => {
            btn.addEventListener('click', () => {
                $('#settings-goal-input').value = state.data.goal;
                openModal('settings-modal');
            });
        });
        $('#edit-goal-btn').addEventListener('click', () => {
            $('#settings-goal-input').value = state.data.goal;
            openModal('settings-modal');
        });

        // Close Modals
        $$('[data-close-modal]').forEach((el) => {
            el.addEventListener('click', () => closeModal(el.dataset.closeModal));
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeAllModals();
        });

        // Add Book Tabs & Forms
        $$('.modal-tab').forEach((btn) => {
            btn.addEventListener('click', () => switchAddTab(btn.dataset.addTab));
        });
        $('#book-search-form').addEventListener('submit', handleBookSearch);
        $('#manual-book-form').addEventListener('submit', handleManualBookSubmit);

        // Select search result
        $('#book-search-results').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-select-result]');
            if (!btn) return;
            const index = Number(btn.dataset.selectResult);
            const selected = state.lastSearchResults[index];
            if (selected) addBookToLibrary(selected);
        });

        // Library filter / search / sort
        $('#library-search').addEventListener('input', (e) => {
            state.search = e.target.value;
            renderLibrary();
        });
        $$('.pill').forEach((pill) => {
            pill.addEventListener('click', () => {
                state.filter = pill.dataset.filter;
                $$('.pill').forEach((p) => p.classList.toggle('active', p === pill));
                renderLibrary();
            });
        });
        $('#library-sort').addEventListener('change', (e) => {
            state.sort = e.target.value;
            renderLibrary();
        });

        // Open book detail card (delegated)
        document.addEventListener('click', (e) => {
            const card = e.target.closest('[data-open-book]');
            if (!card) return;
            openBookDetail(card.dataset.openBook);
        });

        // Book Detail Progress Controls
        $('#detail-current-page').addEventListener('input', syncDetailProgressPreview);
        $('#detail-total-pages').addEventListener('input', syncDetailProgressPreview);
        $('#detail-page-slider').addEventListener('input', (e) => {
            $('#detail-current-page').value = e.target.value;
            syncDetailProgressPreview();
        });

        $$('[data-add-pages]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const add = Number(btn.dataset.addPages) || 0;
                const total = Math.max(1, Number($('#detail-total-pages').value) || 1);
                const current = Math.max(0, Number($('#detail-current-page').value) || 0);
                $('#detail-current-page').value = Math.min(total, current + add);
                syncDetailProgressPreview();
            });
        });

        $('#mark-completed-btn').addEventListener('click', () => {
            $('#detail-current-page').value = Math.max(1, Number($('#detail-total-pages').value) || 1);
            syncDetailProgressPreview();
        });

        $$('#detail-star-rating button').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.editingRating = Number(btn.dataset.star) || 0;
                updateStarButtons(state.editingRating);
            });
        });

        $('#book-detail-form').addEventListener('submit', handleSaveBookDetail);
        $('#delete-book-btn').addEventListener('click', handleDeleteBook);

        // Settings & Backup
        $('#save-goal-btn').addEventListener('click', handleSaveGoal);
        $('#export-data-btn').addEventListener('click', handleExportBackup);
        $('#import-data-input').addEventListener('change', handleImportBackup);
    }

    // =====================================================
    // BOOTSTRAP
    // =====================================================
    function init() {
        const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || 'dark';
        applyTheme(savedTheme);
        bindEvents();

        const existingUser = restoreSession();
        if (existingUser) {
            enterApp(existingUser);
        } else {
            showAuthScreen();
        }
    }

    init();
})();
