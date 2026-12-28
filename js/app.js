/* =====================================================
   ESTANTE — CONTROLE DE LEITURA
   Blog público com rankings, login/cadastro, dashboard
   com métricas e sugestões personalizadas, biblioteca e
   busca aprimorada para títulos brasileiros.
   ===================================================== */

(() => {
    'use strict';

    // Supabase Cloud Configuration (Publishable Key — safe for browser with RLS enabled)
    const SUPABASE_URL = 'https://qxdnfyfncwmfangofplf.supabase.co';
    const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_xCGopAvJT4nfYE1zOQHikw_s8WwURIU';
    const STORAGE_THEME_KEY = 'estante_theme_v1';

    const sb =
        window.supabase && typeof window.supabase.createClient === 'function'
            ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
                  auth: {
                      persistSession: true,
                      autoRefreshToken: true,
                      detectSessionInUrl: true,
                  },
              })
            : null;

    // Curated catalog of popular & acclaimed books in Brazil
    // Used for Blog Rankings, personalized Dashboard Suggestions, and instant Portuguese search matches
    const CURATED_BOOKS = [
        {
            externalId: 'br_cristianismo_puro',
            title: 'Cristianismo Puro e Simples',
            author: 'C.S. Lewis',
            totalPages: 288,
            publisher: 'Thomas Nelson Brasil',
            year: '2017',
            category: 'Cristianismo',
            tags: ['teologia', 'espiritualidade', 'filosofia', 'fe', 'devocional', 'classico'],
            isbn: '9788578609771',
            ratingAvg: 4.9,
            mostReadRank: 1,
            topRatedRank: 1,
            readersLabel: 'Clássico essencial',
            color: 'linear-gradient(145deg, #2d3e52, #18222e)',
            blurb: 'Uma das exposições mais claras e instigantes sobre a fé cristã, escrita com lógica afiada e humor britânico.',
        },
        {
            externalId: 'br_habitos_atomicos',
            title: 'Hábitos Atômicos',
            author: 'James Clear',
            totalPages: 320,
            publisher: 'Alta Books',
            year: '2019',
            category: 'Desenvolvimento Pessoal',
            tags: ['produtividade', 'habitos', 'psicologia', 'foco'],
            isbn: '9788550807560',
            ratingAvg: 4.9,
            mostReadRank: 2,
            topRatedRank: 3,
            readersLabel: 'Mais vendido',
            color: 'linear-gradient(145deg, #b86228, #6b3413)',
            blurb: 'Um método prático para construir bons hábitos e eliminar os ruins através de pequenas mudanças diárias.',
        },
        {
            externalId: 'br_dom_casmurro',
            title: 'Dom Casmurro',
            author: 'Machado de Assis',
            totalPages: 256,
            publisher: 'Principis',
            year: '1899',
            category: 'Literatura Brasileira',
            tags: ['classico', 'ficcao', 'romance', 'brasil'],
            isbn: '9788594318602',
            ratingAvg: 4.8,
            mostReadRank: 3,
            topRatedRank: 4,
            readersLabel: 'Clássico nacional',
            color: 'linear-gradient(145deg, #4b312a, #241612)',
            blurb: 'A narrativa envolvente e ambígua de Bentinho e Capitu — um dos maiores romances da língua portuguesa.',
        },
        {
            externalId: 'br_o_pequeno_principe',
            title: 'O Pequeno Príncipe',
            author: 'Antoine de Saint-Exupéry',
            totalPages: 96,
            publisher: 'HarperCollins Brasil',
            year: '2018',
            category: 'Ficção',
            tags: ['classico', 'fabula', 'filosofia'],
            isbn: '9788595081512',
            ratingAvg: 4.9,
            mostReadRank: 4,
            topRatedRank: 2,
            readersLabel: 'Atemporal',
            color: 'linear-gradient(145deg, #2b5f70, #16333d)',
            blurb: 'Uma fábula poética sobre amizade, sentido da vida e aquilo que só se vê bem com o coração.',
        },
        {
            externalId: 'br_torto_arado',
            title: 'Torto Arado',
            author: 'Itamar Vieira Junior',
            totalPages: 264,
            publisher: 'Todavia',
            year: '2019',
            category: 'Literatura Brasileira',
            tags: ['romance', 'ficcao', 'brasil', 'contemporaneo'],
            isbn: '9786580309313',
            ratingAvg: 4.8,
            mostReadRank: 5,
            topRatedRank: 5,
            readersLabel: 'Fenômeno recente',
            color: 'linear-gradient(145deg, #7d3f2b, #3d1d13)',
            blurb: 'A história intensa de duas irmãs no sertão baiano, marcada por memória, terra e resistência.',
        },
        {
            externalId: 'br_psicologia_financeira',
            title: 'A Psicologia Financeira',
            author: 'Morgan Housel',
            totalPages: 304,
            publisher: 'HarperCollins Brasil',
            year: '2021',
            category: 'Finanças',
            tags: ['dinheiro', 'psicologia', 'desenvolvimento pessoal', 'negocios'],
            isbn: '9786555111101',
            ratingAvg: 4.8,
            mostReadRank: 6,
            topRatedRank: 6,
            readersLabel: 'Destaque finanças',
            color: 'linear-gradient(145deg, #2f694b, #173827)',
            blurb: 'Lições atemporais sobre riqueza, comportamento e como tomar decisões financeiras mais tranquilas.',
        },
        {
            externalId: 'br_cartas_diabo',
            title: 'Cartas de um Diabo a seu Aprendiz',
            author: 'C.S. Lewis',
            totalPages: 208,
            publisher: 'Thomas Nelson Brasil',
            year: '2017',
            category: 'Cristianismo',
            tags: ['teologia', 'espiritualidade', 'ficcao', 'fe', 'classico'],
            isbn: '9788578601843',
            ratingAvg: 4.8,
            readersLabel: 'Recomendação Lewis',
            color: 'linear-gradient(145deg, #5f2424, #2b0f0f)',
            blurb: 'Uma sátira brilhante em forma de cartas sobre tentações cotidianas, orgulho e fé.',
        },
        {
            externalId: 'br_os_quatro_amores',
            title: 'Os Quatro Amores',
            author: 'C.S. Lewis',
            totalPages: 224,
            publisher: 'Thomas Nelson Brasil',
            year: '2017',
            category: 'Cristianismo',
            tags: ['teologia', 'filosofia', 'relacionamentos', 'espiritualidade'],
            isbn: '9788578601799',
            ratingAvg: 4.8,
            readersLabel: 'Recomendação Lewis',
            color: 'linear-gradient(145deg, #694b34, #332316)',
            blurb: 'Reflexões profundas sobre afeição, amizade, eros e caridade na experiência humana.',
        },
        {
            externalId: 'br_cronicas_narnia',
            title: 'As Crônicas de Nárnia',
            author: 'C.S. Lewis',
            totalPages: 752,
            publisher: 'WMF Martins Fontes',
            year: '2009',
            category: 'Fantasia',
            tags: ['ficcao', 'classico', 'aventura', 'cristianismo'],
            isbn: '9788578270698',
            ratingAvg: 4.9,
            readersLabel: 'Volume único',
            color: 'linear-gradient(145deg, #3a4f3b, #1d291e)',
            blurb: 'Os sete livros clássicos de Nárnia reunidos em uma jornada inesquecível de coragem e maravilha.',
        },
        {
            externalId: 'br_o_problema_da_dor',
            title: 'O Problema da Dor',
            author: 'C.S. Lewis',
            totalPages: 192,
            publisher: 'Thomas Nelson Brasil',
            year: '2021',
            category: 'Cristianismo',
            tags: ['teologia', 'filosofia', 'espiritualidade', 'fe'],
            isbn: '9786556891439',
            ratingAvg: 4.7,
            readersLabel: 'Teologia prática',
            color: 'linear-gradient(145deg, #3d485c, #1f2530)',
            blurb: 'Uma investigação honesta e reconfortante sobre o sofrimento humano à luz da fé.',
        },
        {
            externalId: 'br_vidas_secas',
            title: 'Vidas Secas',
            author: 'Graciliano Ramos',
            totalPages: 176,
            publisher: 'Record',
            year: '1938',
            category: 'Literatura Brasileira',
            tags: ['classico', 'brasil', 'romance', 'ficcao'],
            isbn: '9788501012074',
            ratingAvg: 4.7,
            readersLabel: 'Clássico nacional',
            color: 'linear-gradient(145deg, #8c5a2b, #452a12)',
            blurb: 'A saga comovente de Fabiano, Sinhá Vitória e Baleia na luta pela sobrevivência no sertão.',
        },
        {
            externalId: 'br_capitaes_areia',
            title: 'Capitães da Areia',
            author: 'Jorge Amado',
            totalPages: 280,
            publisher: 'Companhia das Letras',
            year: '2008',
            category: 'Literatura Brasileira',
            tags: ['classico', 'brasil', 'romance', 'ficcao'],
            isbn: '9788535914061',
            ratingAvg: 4.7,
            readersLabel: 'Clássico nacional',
            color: 'linear-gradient(145deg, #274c5e, #12252e)',
            blurb: 'A vida intensa de um grupo de meninos pelas ruas de Salvador em um clássico inesquecível.',
        },
        {
            externalId: 'br_o_alquimista',
            title: 'O Alquimista',
            author: 'Paulo Coelho',
            totalPages: 208,
            publisher: 'Paralela',
            year: '2017',
            category: 'Ficção',
            tags: ['brasil', 'aventura', 'espiritualidade', 'fabula'],
            isbn: '9788584390670',
            ratingAvg: 4.5,
            readersLabel: 'Sucesso mundial',
            color: 'linear-gradient(145deg, #a66f28, #4f330f)',
            blurb: 'A viagem de Santiago pelo deserto em busca do seu tesouro e da sua Lenda Pessoal.',
        },
        {
            externalId: 'br_sapiens',
            title: 'Sapiens: Uma Breve História da Humanidade',
            author: 'Yuval Noah Harari',
            totalPages: 464,
            publisher: 'Companhia das Letras',
            year: '2020',
            category: 'História',
            tags: ['ciencia', 'filosofia', 'sociedade', 'nao ficcao'],
            isbn: '9788535933925',
            ratingAvg: 4.8,
            readersLabel: 'Não ficção',
            color: 'linear-gradient(145deg, #5e3824, #2e1a10)',
            blurb: 'Um panorama provocativo de como o Homo sapiens conquistou o planeta e criou culturas complexas.',
        },
        {
            externalId: 'br_o_hobbit',
            title: 'O Hobbit',
            author: 'J.R.R. Tolkien',
            totalPages: 336,
            publisher: 'HarperCollins Brasil',
            year: '2019',
            category: 'Fantasia',
            tags: ['ficcao', 'aventura', 'classico'],
            isbn: '9788595084742',
            ratingAvg: 4.9,
            readersLabel: 'Clássico fantasia',
            color: 'linear-gradient(145deg, #3b593f, #1d2e20)',
            blurb: 'A aventura inesperada de Bilbo Bolseiro com anões e um dragão pela Terra-média.',
        },
        {
            externalId: 'br_1984',
            title: '1984',
            author: 'George Orwell',
            totalPages: 416,
            publisher: 'Companhia das Letras',
            year: '2009',
            category: 'Ficção',
            tags: ['distopia', 'classico', 'politica', 'filosofia'],
            isbn: '9788535914849',
            ratingAvg: 4.8,
            readersLabel: 'Distopia clássica',
            color: 'linear-gradient(145deg, #3c3c42, #1c1c21)',
            blurb: 'A história sombria de Winston Smith sob a vigilância constante do Grande Irmão.',
        },
        {
            externalId: 'br_essencialismo',
            title: 'Essencialismo',
            author: 'Greg McKeown',
            totalPages: 272,
            publisher: 'Sextante',
            year: '2015',
            category: 'Desenvolvimento Pessoal',
            tags: ['produtividade', 'foco', 'habitos', 'negocios'],
            isbn: '9788543102146',
            ratingAvg: 4.7,
            readersLabel: 'Produtividade',
            color: 'linear-gradient(145deg, #2d3036, #16181c)',
            blurb: 'A disciplinada busca por menos para dedicar energia apenas ao que realmente importa.',
        },
        {
            externalId: 'br_o_homem_em_busca_sentido',
            title: 'Em Busca de Sentido',
            author: 'Viktor E. Frankl',
            totalPages: 184,
            publisher: 'Vozes',
            year: '2017',
            category: 'Psicologia',
            tags: ['biografia', 'filosofia', 'desenvolvimento pessoal', 'nao ficcao'],
            isbn: '9788532606266',
            ratingAvg: 4.9,
            readersLabel: 'Impactante',
            color: 'linear-gradient(145deg, #3e5266, #1d2733)',
            blurb: 'Um relato marcante sobre resiliência, propósito e liberdade interior mesmo na adversidade.',
        },
        {
            externalId: 'br_duna',
            title: 'Duna',
            author: 'Frank Herbert',
            totalPages: 680,
            publisher: 'Aleph',
            year: '2017',
            category: 'Ficção Científica',
            tags: ['ficcao', 'aventura', 'classico', 'fantasia'],
            isbn: '9788576573135',
            ratingAvg: 4.8,
            readersLabel: 'Sci-fi épico',
            color: 'linear-gradient(145deg, #995c26, #4a2a0e)',
            blurb: 'Intrigas políticas, ecologia e destino em Arrakis, o planeta desértico mais disputado do universo.',
        },
        {
            externalId: 'br_o_codigo_limpo',
            title: 'Código Limpo',
            author: 'Robert C. Martin',
            totalPages: 425,
            publisher: 'Alta Books',
            year: '2009',
            category: 'Tecnologia',
            tags: ['programacao', 'engenharia', 'carreira', 'software'],
            isbn: '9788576082675',
            ratingAvg: 4.7,
            readersLabel: 'Leitura tech',
            color: 'linear-gradient(145deg, #275866, #112a32)',
            blurb: 'Boas práticas essenciais para escrever software legível, sustentável e bem estruturado.',
        },
        {
            externalId: 'br_cafe_com_deus_pai',
            title: 'Café com Deus Pai',
            author: 'Junior Rostirola',
            totalPages: 424,
            publisher: 'Editora Vida',
            year: '2024',
            category: 'Cristianismo',
            tags: ['devocional', 'espiritualidade', 'fe'],
            isbn: '9786555844788',
            ratingAvg: 4.8,
            readersLabel: 'Mais vendido BR',
            color: 'linear-gradient(145deg, #5c3c28, #2b1a10)',
            blurb: 'Porções diárias de paz e reflexão para começar cada manhã com propósito e gratidão.',
        },
        {
            externalId: 'br_deus_em_minha_vida',
            title: 'Deus em Minha Vida (Cristianismo)',
            author: 'Timothy Keller',
            totalPages: 256,
            publisher: 'Vida Nova',
            year: '2016',
            category: 'Cristianismo',
            tags: ['teologia', 'espiritualidade', 'fe', 'filosofia'],
            isbn: '9788527506786',
            ratingAvg: 4.8,
            readersLabel: 'Apologética',
            color: 'linear-gradient(145deg, #324a5e, #182530)',
            blurb: 'Como a fé conversa com dúvidas contemporâneas, trabalho, razão e sentido de vida.',
        },
    ];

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
        suggestionOffset: 0,
        lastSuggestions: [],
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
        return String(value ?? '')
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function tokenize(value) {
        return normalizeKey(value)
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((t) => t.length >= 2);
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

    function renderHardcoverHtml(book) {
        const bg = book.color || 'linear-gradient(145deg, #3a2d25, #1e1713)';
        return `
            <div class="hardcover" style="background: ${escapeHtml(bg)};">
                <span class="hardcover-cat">${escapeHtml(book.category || 'Livro')}</span>
                <span class="hardcover-title">${escapeHtml(book.title)}</span>
                <span class="hardcover-author">${escapeHtml(book.author || '')}</span>
            </div>
        `;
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
    // SUPABASE DATA LAYER (CLOUD SYNC)
    // =====================================================
    function mapDbBookToClient(row) {
        return {
            id: row.id,
            externalId: row.external_id || '',
            title: row.title || 'Sem título',
            author: row.author || 'Autor desconhecido',
            totalPages: Math.max(1, Number(row.total_pages) || 200),
            currentPage: Math.max(0, Number(row.current_page) || 0),
            publisher: row.publisher || '',
            year: row.year || '',
            category: row.category || '',
            isbn: row.isbn || '',
            cover: secureCoverUrl(row.cover || ''),
            color: row.color || '',
            notes: row.notes || '',
            rating: Math.max(0, Math.min(5, Number(row.rating) || 0)),
            addedAt: row.added_at || new Date().toISOString(),
            updatedAt: row.updated_at || row.added_at || new Date().toISOString(),
        };
    }

    function mapClientBookToDb(book, userId) {
        return {
            user_id: userId,
            external_id: book.externalId || '',
            title: String(book.title || '').trim(),
            author: String(book.author || 'Autor desconhecido').trim(),
            total_pages: Math.max(1, Number(book.totalPages) || 200),
            current_page: Math.max(0, Math.min(Math.max(1, Number(book.totalPages) || 200), Number(book.currentPage) || 0)),
            publisher: String(book.publisher || '').trim(),
            year: String(book.year || '').trim(),
            category: String(book.category || '').trim(),
            isbn: String(book.isbn || '').trim(),
            cover: secureCoverUrl(book.cover || ''),
            color: String(book.color || ''),
            notes: String(book.notes || '').trim(),
            rating: Math.max(0, Math.min(5, Number(book.rating) || 0)),
            updated_at: new Date().toISOString(),
        };
    }

    async function loadUserDataFromCloud(userId, fallbackName = '') {
        const empty = { books: [], goal: 12, readingLog: {} };
        if (!sb || !userId) return empty;

        const [profileRes, booksRes, logsRes] = await Promise.all([
            sb.from('profiles').select('display_name, annual_goal').eq('user_id', userId).maybeSingle(),
            sb.from('books').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
            sb.from('reading_logs').select('log_date, pages_read').eq('user_id', userId),
        ]);

        let goal = 12;
        let displayName = fallbackName;

        if (profileRes.data) {
            goal = Math.max(1, Number(profileRes.data.annual_goal) || 12);
            if (profileRes.data.display_name) displayName = profileRes.data.display_name;
        } else {
            // Create initial profile row if missing
            await sb.from('profiles').upsert({
                user_id: userId,
                display_name: fallbackName || '',
                annual_goal: 12,
                updated_at: new Date().toISOString(),
            });
        }

        const books = Array.isArray(booksRes.data) ? booksRes.data.map(mapDbBookToClient) : [];
        const readingLog = {};
        if (Array.isArray(logsRes.data)) {
            logsRes.data.forEach((row) => {
                if (row.log_date) {
                    readingLog[row.log_date] = Math.max(0, Number(row.pages_read) || 0);
                }
            });
        }

        return { books, goal, readingLog, displayName };
    }

    function translateAuthError(message = '') {
        const msg = message.toLowerCase();
        if (msg.includes('invalid login credentials')) {
            return 'E-mail ou senha incorretos. Confira seus dados e tente novamente.';
        }
        if (msg.includes('email not confirmed')) {
            return 'Confirme seu e-mail antes de entrar (verifique sua caixa de entrada e spam).';
        }
        if (msg.includes('user already registered')) {
            return 'Este e-mail já está cadastrado. Vá para a aba "Entrar".';
        }
        if (msg.includes('password should be at least')) {
            return 'A senha deve ter pelo menos 6 caracteres.';
        }
        if (msg.includes('rate limit') || msg.includes('too many requests')) {
            return 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.';
        }
        return message || 'Não foi possível concluir a operação. Tente novamente.';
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

        const iconHtml =
            valid === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';

        const desktopBtn = $('#theme-toggle-desktop');
        const mobileBtn = $('#theme-toggle-mobile');
        const blogBtn = $('#theme-toggle-blog');
        if (desktopBtn) {
            desktopBtn.innerHTML =
                valid === 'dark'
                    ? '<i class="fa-solid fa-sun"></i><span>Tema claro</span>'
                    : '<i class="fa-solid fa-moon"></i><span>Tema escuro</span>';
        }
        if (mobileBtn) mobileBtn.innerHTML = iconHtml;
        if (blogBtn) blogBtn.innerHTML = iconHtml;

        if (state.user) {
            renderCharts();
        }
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
    }

    // =====================================================
    // PUBLIC BLOG RANKINGS (BEFORE LOGIN)
    // =====================================================
    function renderBlog() {
        const mostRead = CURATED_BOOKS.filter((b) => b.mostReadRank).sort(
            (a, b) => a.mostReadRank - b.mostReadRank
        );
        const topRated = CURATED_BOOKS.filter((b) => b.topRatedRank).sort(
            (a, b) => a.topRatedRank - b.topRatedRank
        );

        $('#blog-most-read-grid').innerHTML = mostRead
            .map(
                (book) => `
                <article class="ranking-card">
                    <div class="rank-number">#${book.mostReadRank}</div>
                    <div class="ranking-cover-wrap">${renderHardcoverHtml(book)}</div>
                    <div class="ranking-info">
                        <div class="ranking-meta-top">
                            <span class="ranking-chip warm">${escapeHtml(book.readersLabel)}</span>
                            <span class="ranking-chip">${escapeHtml(book.category)}</span>
                        </div>
                        <h3>${escapeHtml(book.title)}</h3>
                        <p class="ranking-author">${escapeHtml(book.author)}</p>
                        <p class="ranking-blurb">${escapeHtml(book.blurb)}</p>
                        <div class="ranking-stats">
                            <span><i class="fa-solid fa-star"></i>${book.ratingAvg.toFixed(1)}</span>
                            <span><i class="fa-regular fa-file-lines"></i>${book.totalPages} págs</span>
                            <span>${escapeHtml(book.publisher)}</span>
                        </div>
                    </div>
                </article>
            `
            )
            .join('');

        $('#blog-top-rated-grid').innerHTML = topRated
            .map(
                (book) => `
                <article class="rated-card">
                    <div class="rated-top">
                        <div class="rated-cover-wrap">${renderHardcoverHtml(book)}</div>
                        <div class="rated-head">
                            <span class="rated-score"><i class="fa-solid fa-star"></i> ${book.ratingAvg.toFixed(1)} / 5</span>
                            <h3>${escapeHtml(book.title)}</h3>
                            <p>${escapeHtml(book.author)}</p>
                        </div>
                    </div>
                    <p class="rated-blurb">${escapeHtml(book.blurb)}</p>
                    <div class="rated-footer">
                        <span>${escapeHtml(book.category)}</span>
                        <span>${book.totalPages} páginas</span>
                    </div>
                </article>
            `
            )
            .join('');
    }

    // =====================================================
    // SCREEN SWITCHING (BLOG <-> AUTH <-> APP)
    // =====================================================
    function showBlogScreen() {
        $('#blog-screen').classList.remove('hidden');
        $('#auth-screen').classList.add('hidden');
        $('#app-shell').classList.add('hidden');
        renderBlog();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function showAuthScreen(tab = 'login') {
        $('#blog-screen').classList.add('hidden');
        $('#auth-screen').classList.remove('hidden');
        $('#app-shell').classList.add('hidden');
        switchAuthTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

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

    async function enterApp(authUser) {
        const email = authUser.email || '';
        const metaName = (authUser.user_metadata && authUser.user_metadata.name) || email.split('@')[0] || 'Leitor';

        state.user = {
            id: authUser.id,
            key: authUser.id,
            email,
            name: metaName,
        };

        $('#blog-screen').classList.add('hidden');
        $('#auth-screen').classList.add('hidden');
        $('#app-shell').classList.remove('hidden');

        // Load synced data from Supabase
        try {
            const cloud = await loadUserDataFromCloud(authUser.id, metaName);
            state.data = {
                books: cloud.books,
                goal: cloud.goal,
                readingLog: cloud.readingLog,
            };
            if (cloud.displayName) {
                state.user.name = cloud.displayName;
            }
        } catch (err) {
            console.error('Erro ao carregar dados do Supabase:', err);
            showToast('Não foi possível sincronizar seus dados agora.', 'error');
        }

        const firstName = state.user.name.trim().split(/\s+/)[0] || state.user.name;
        $('#greeting-name').textContent = firstName;
        $('#user-name-desktop').textContent = state.user.name;
        $('#user-email-desktop').textContent = state.user.email;
        $('#user-avatar-desktop').textContent = firstName.charAt(0).toUpperCase();
        $('#settings-user-label').textContent = `${state.user.name} (${state.user.email})`;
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
        const email = $('#login-email').value.trim().toLowerCase();
        const password = $('#login-password').value;
        const errorEl = $('#login-error');
        const submitBtn = event.target.querySelector('button[type="submit"]');

        errorEl.classList.add('hidden');

        if (!sb) {
            errorEl.textContent = 'Erro ao conectar com o servidor. Recarregue a página.';
            errorEl.classList.remove('hidden');
            return;
        }

        if (submitBtn) submitBtn.disabled = true;
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (submitBtn) submitBtn.disabled = false;

        if (error || !data || !data.user) {
            errorEl.textContent = translateAuthError(error ? error.message : '');
            errorEl.classList.remove('hidden');
            return;
        }

        await enterApp(data.user);
        showToast(`Bem-vindo de volta, ${state.user.name.split(/\s+/)[0]}!`, 'success');
    }

    async function handleRegister(event) {
        event.preventDefault();
        const name = $('#register-name').value.trim();
        const email = $('#register-email').value.trim().toLowerCase();
        const password = $('#register-password').value;
        const confirm = $('#register-confirm').value;
        const errorEl = $('#register-error');
        const submitBtn = event.target.querySelector('button[type="submit"]');

        errorEl.classList.add('hidden');

        if (!name || !email) {
            errorEl.textContent = 'Preencha seu nome e e-mail.';
            errorEl.classList.remove('hidden');
            return;
        }

        if (password.length < 6) {
            errorEl.textContent = 'A senha deve ter pelo menos 6 caracteres.';
            errorEl.classList.remove('hidden');
            return;
        }

        if (password !== confirm) {
            errorEl.textContent = 'As senhas não coincidem.';
            errorEl.classList.remove('hidden');
            return;
        }

        if (!sb) {
            errorEl.textContent = 'Erro ao conectar com o servidor. Recarregue a página.';
            errorEl.classList.remove('hidden');
            return;
        }

        if (submitBtn) submitBtn.disabled = true;
        const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
                data: { name },
                emailRedirectTo: window.location.origin + window.location.pathname,
            },
        });
        if (submitBtn) submitBtn.disabled = false;

        if (error) {
            errorEl.textContent = translateAuthError(error.message);
            errorEl.classList.remove('hidden');
            return;
        }

        if (data && data.session && data.user) {
            await sb.from('profiles').upsert({
                user_id: data.user.id,
                display_name: name,
                annual_goal: 12,
                updated_at: new Date().toISOString(),
            });
            await enterApp(data.user);
            showToast('Conta criada na nuvem! Sua biblioteca está pronta.', 'success');
        } else {
            // Email confirmation required by Supabase Auth
            showToast('Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login.', 'info');
            switchAuthTab('login');
            $('#login-email').value = email;
            $('#login-error').textContent =
                'Quase lá! Enviamos um link de confirmação para o seu e-mail. Confirme e faça login.';
            $('#login-error').classList.remove('hidden');
        }
    }

    async function handleLogout() {
        closeAllModals();
        if (sb) {
            await sb.auth.signOut();
        }
        state.user = null;
        state.data = { books: [], goal: 12, readingLog: {} };
        if (state.weeklyChart) {
            state.weeklyChart.destroy();
            state.weeklyChart = null;
        }
        if (state.statusChart) {
            state.statusChart.destroy();
            state.statusChart = null;
        }
        $('#login-password').value = '';
        showBlogScreen();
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
        if (book.color && !isThumb) {
            return renderHardcoverHtml(book);
        }
        if (isThumb) {
            if (book.color) {
                return `<div class="cover-fallback thumb" style="background:${escapeHtml(book.color)};"><i class="fa-solid fa-book" style="color:#fffaf2;"></i></div>`;
            }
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
    // METRICS, SUGGESTIONS & DASHBOARD RENDERING
    // =====================================================
    function calculateStreak() {
        const log = state.data.readingLog || {};
        let streak = 0;
        const cursor = new Date();
        cursor.setHours(0, 0, 0, 0);

        const todayKey = getLocalDateKey(cursor);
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

    function buildSuggestions() {
        const userBooks = state.data.books;
        const ownedTitles = new Set(userBooks.map((b) => normalizeKey(b.title)));
        const candidates = CURATED_BOOKS.filter((c) => !ownedTitles.has(normalizeKey(c.title)));

        if (userBooks.length === 0) {
            return {
                subtitle: 'Sugestões iniciais populares no Brasil — personalize adicionando seus livros.',
                items: candidates.map((book) => ({
                    book,
                    reason: book.readersLabel || 'Sugestão da estante',
                })),
            };
        }

        // Compute affinity weights from user library (author, category, tags)
        const authorWeights = {};
        const catWeights = {};

        userBooks.forEach((b) => {
            const status = getBookStatus(b);
            const ratingBoost = Number(b.rating) >= 4 ? 2 : Number(b.rating) === 3 ? 1 : 0;
            const statusBoost = status === 'completed' ? 2 : status === 'reading' ? 2 : 1;
            const weight = statusBoost + ratingBoost;

            const authorNorm = normalizeKey(b.author);
            if (authorNorm) authorWeights[authorNorm] = (authorWeights[authorNorm] || 0) + weight;

            const catNorm = normalizeKey(b.category);
            if (catNorm) catWeights[catNorm] = (catWeights[catNorm] || 0) + weight;

            // Also match curated tags if the user's title matches one
            const match = CURATED_BOOKS.find((c) => normalizeKey(c.title) === normalizeKey(b.title));
            if (match && Array.isArray(match.tags)) {
                match.tags.forEach((t) => {
                    catWeights[t] = (catWeights[t] || 0) + weight * 0.6;
                });
            }
        });

        const scored = candidates.map((c) => {
            let score = 0;
            let reason = 'Alta avaliação no blog';

            const cAuthor = normalizeKey(c.author);
            const cCat = normalizeKey(c.category);

            if (authorWeights[cAuthor]) {
                score += authorWeights[cAuthor] * 3.5;
                reason = `Mesmo autor: ${c.author}`;
            } else if (catWeights[cCat]) {
                score += catWeights[cCat] * 2;
                reason = `Porque você lê ${c.category}`;
            } else if (Array.isArray(c.tags)) {
                const tagHit = c.tags.find((t) => catWeights[t]);
                if (tagHit) {
                    score += catWeights[tagHit] * 1.4;
                    reason = `Combina com suas leituras`;
                }
            }

            // Slight boost for rating average
            score += (c.ratingAvg || 4.5) * 0.3;

            return { book: c, score, reason };
        });

        scored.sort((a, b) => b.score - a.score);

        return {
            subtitle: 'Recomendações escolhidas com base nos gêneros, autores e avaliações da sua estante.',
            items: scored,
        };
    }

    function renderSuggestions() {
        const container = $('#dashboard-suggestions-list');
        if (!container) return;

        const { subtitle, items } = buildSuggestions();
        $('#suggestions-subtitle').textContent = subtitle;

        if (items.length === 0) {
            state.lastSuggestions = [];
            container.innerHTML = `
                <div class="continue-empty">
                    Você já adicionou todas as nossas sugestões atuais! Continue usando a busca para encontrar novos livros.
                </div>
            `;
            return;
        }

        const pageSize = 4;
        const start = state.suggestionOffset % items.length;
        const slice = [];
        for (let i = 0; i < Math.min(pageSize, items.length); i++) {
            slice.push(items[(start + i) % items.length]);
        }
        state.lastSuggestions = slice.map((x) => x.book);

        container.innerHTML = slice
            .map(
                ({ book, reason }, idx) => `
                <article class="suggestion-card">
                    <div class="suggestion-top">
                        <div class="suggestion-cover-wrap">${renderHardcoverHtml(book)}</div>
                        <div class="suggestion-info">
                            <span class="suggestion-reason">${escapeHtml(reason)}</span>
                            <h4>${escapeHtml(book.title)}</h4>
                            <p>${escapeHtml(book.author)}</p>
                            <span class="suggestion-pages">${book.totalPages} págs • ★ ${book.ratingAvg.toFixed(1)}</span>
                        </div>
                    </div>
                    <p class="suggestion-blurb">${escapeHtml(book.blurb)}</p>
                    <button type="button" class="btn btn-secondary btn-sm btn-full" data-add-suggestion="${idx}">
                        <i class="fa-solid fa-plus"></i> Adicionar à biblioteca
                    </button>
                </article>
            `
            )
            .join('');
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
        renderSuggestions();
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
    // IMPROVED BRAZILIAN-FRIENDLY BOOK SEARCH
    // =====================================================
    const BR_PUBLISHERS = [
        'thomas nelson',
        'companhia das letras',
        'sextante',
        'intrinseca',
        'harpercollins',
        'record',
        'rocco',
        'planeta',
        'principis',
        'todavia',
        'aleph',
        'alta books',
        'martins fontes',
        'vida nova',
        'editora vida',
        'vozes',
        'l&pm',
        'paralela',
        'darkside',
        'arqueiro',
        'globo livros',
    ];

    function scoreSearchResult(book, queryNorm, queryTokens) {
        let score = 0;
        const titleNorm = normalizeKey(book.title);
        const authorNorm = normalizeKey(book.author);
        const pubNorm = normalizeKey(book.publisher);
        const combined = `${titleNorm} ${authorNorm} ${normalizeKey(book.category)}`;

        if (titleNorm === queryNorm) score += 120;
        else if (titleNorm.includes(queryNorm)) score += 60;

        queryTokens.forEach((tok) => {
            if (titleNorm.includes(tok)) score += 18;
            else if (authorNorm.includes(tok)) score += 12;
            else if (combined.includes(tok)) score += 6;
        });

        if (book.isPtBr) score += 26;
        if (book.isCurated) score += 22;
        if (BR_PUBLISHERS.some((p) => pubNorm.includes(p))) score += 20;
        if (book.cover) score += 8;
        if (book.hasRealPages) score += 6;

        return score;
    }

    function searchCuratedBooks(query) {
        const queryNorm = normalizeKey(query);
        const tokens = tokenize(query);
        if (tokens.length === 0) return [];

        return CURATED_BOOKS.filter((book) => {
            const hay = normalizeKey(
                `${book.title} ${book.author} ${book.category} ${book.publisher} ${(book.tags || []).join(' ')}`
            );
            if (hay.includes(queryNorm)) return true;
            const matchedCount = tokens.filter((t) => hay.includes(t)).length;
            return matchedCount >= Math.max(1, Math.ceil(tokens.length * 0.6));
        }).map((book) => ({
            ...book,
            hasRealPages: true,
            isPtBr: true,
            isCurated: true,
            cover: '',
        }));
    }

    async function searchGoogleBooks(query, langRestrict = '') {
        const langParam = langRestrict ? `&langRestrict=${langRestrict}` : '';
        const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=12&printType=books${langParam}`;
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
            const pubNorm = normalizeKey(info.publisher || '');
            const isPtBr =
                info.language === 'pt' ||
                info.language === 'pt-BR' ||
                BR_PUBLISHERS.some((p) => pubNorm.includes(p));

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
                isPtBr,
            };
        });
    }

    async function searchOpenLibrary(query) {
        const fields =
            'key,title,author_name,number_of_pages_median,publisher,first_publish_year,subject,isbn,cover_i,language';
        const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=14&fields=${fields}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Open Library error');
        const data = await response.json();
        if (!Array.isArray(data.docs)) return [];

        return data.docs.map((doc) => {
            const langs = Array.isArray(doc.language) ? doc.language : [];
            const pub = Array.isArray(doc.publisher) ? doc.publisher[0] : '';
            const isPtBr =
                langs.includes('por') ||
                BR_PUBLISHERS.some((p) => normalizeKey(pub).includes(p));

            return {
                externalId: `ol_${doc.key || Math.random().toString(36).slice(2)}`,
                title: doc.title || 'Sem título',
                author: Array.isArray(doc.author_name) ? doc.author_name.join(', ') : 'Autor desconhecido',
                totalPages: Number(doc.number_of_pages_median) > 0 ? Number(doc.number_of_pages_median) : 200,
                hasRealPages: Number(doc.number_of_pages_median) > 0,
                publisher: pub,
                year: doc.first_publish_year ? String(doc.first_publish_year) : '',
                category: Array.isArray(doc.subject) ? doc.subject[0] : '',
                isbn: Array.isArray(doc.isbn) ? doc.isbn[0] : '',
                cover: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : '',
                isPtBr,
            };
        });
    }

    function dedupeSearchResults(list) {
        const seen = new Map();
        list.forEach((book) => {
            const key = `${normalizeKey(book.title)}|${normalizeKey((book.author || '').split(',')[0])}`;
            if (!seen.has(key)) {
                seen.set(key, book);
            } else {
                const existing = seen.get(key);
                // Prefer entry with cover or real page count or Brazilian publisher
                if (!existing.cover && book.cover) existing.cover = book.cover;
                if (!existing.hasRealPages && book.hasRealPages) {
                    existing.totalPages = book.totalPages;
                    existing.hasRealPages = true;
                }
                if (!existing.publisher && book.publisher) existing.publisher = book.publisher;
                if (!existing.isPtBr && book.isPtBr) existing.isPtBr = true;
            }
        });
        return Array.from(seen.values());
    }

    async function handleBookSearch(event) {
        event.preventDefault();
        const query = $('#book-search-input').value.trim();
        if (!query) return;

        const statusEl = $('#book-search-status');
        const resultsEl = $('#book-search-results');
        const searchBtn = $('#book-search-btn');

        statusEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Buscando edições brasileiras e internacionais...';
        resultsEl.innerHTML = '';
        searchBtn.disabled = true;

        // 1. Instant curated Brazilian matches
        const curatedMatches = searchCuratedBooks(query);

        // 2. Query Google Books (PT first + unrestricted) and Open Library in parallel
        const settled = await Promise.allSettled([
            searchGoogleBooks(query, 'pt'),
            searchGoogleBooks(query, ''),
            searchOpenLibrary(query),
        ]);

        let combined = [...curatedMatches];
        settled.forEach((res) => {
            if (res.status === 'fulfilled' && Array.isArray(res.value)) {
                combined.push(...res.value);
            }
        });

        const queryNorm = normalizeKey(query);
        const queryTokens = tokenize(query);

        const deduped = dedupeSearchResults(combined)
            .map((book) => ({ book, score: scoreSearchResult(book, queryNorm, queryTokens) }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 15)
            .map((x) => x.book);

        searchBtn.disabled = false;
        state.lastSearchResults = deduped;

        if (deduped.length === 0) {
            statusEl.innerHTML =
                'Nenhum livro encontrado. Tente apenas o título principal ou use a aba <strong>Cadastro manual</strong>.';
            return;
        }

        statusEl.textContent = `${deduped.length} resultado(s) encontrado(s). Selecione um livro para adicionar:`;

        resultsEl.innerHTML = deduped
            .map((book, idx) => {
                const pagesText = book.hasRealPages ? `${book.totalPages} págs` : 'Páginas não informadas';
                return `
                    <div class="search-result-item">
                        <div class="result-cover">${renderCoverHtml(book, true)}</div>
                        <div class="result-info">
                            <h4>${escapeHtml(book.title)}</h4>
                            <p>${escapeHtml(book.author)}</p>
                            <div class="result-meta">
                                ${book.isPtBr ? '<span class="result-badge-pt">PT-BR</span>' : ''}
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

    async function addBookToLibrary(bookInput) {
        if (!sb || !state.user) return;

        const payload = mapClientBookToDb(
            {
                externalId: bookInput.externalId || '',
                title: bookInput.title,
                author: bookInput.author || 'Autor desconhecido',
                totalPages: Math.max(1, Number(bookInput.totalPages) || 200),
                currentPage: 0,
                publisher: bookInput.publisher || '',
                year: bookInput.year || '',
                category: bookInput.category || '',
                isbn: bookInput.isbn || '',
                cover: secureCoverUrl(bookInput.cover || ''),
                color: bookInput.color || '',
                notes: bookInput.notes || '',
                rating: 0,
            },
            state.user.id
        );

        const { data, error } = await sb.from('books').insert(payload).select('*').single();
        if (error || !data) {
            showToast('Erro ao salvar livro na nuvem. Tente novamente.', 'error');
            return;
        }

        const newBook = mapDbBookToClient(data);
        state.data.books.unshift(newBook);
        renderAll();
        closeModal('add-book-modal');
        showToast(`"${newBook.title}" adicionado e sincronizado!`, 'success');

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

    async function handleSaveBookDetail(event) {
        event.preventDefault();
        if (!sb || !state.user) return;

        const book = state.data.books.find((b) => b.id === state.editingBookId);
        if (!book) return;

        const previousPage = Math.max(0, Number(book.currentPage) || 0);
        const totalPages = Math.max(1, Number($('#detail-total-pages').value) || 1);
        const currentPage = Math.min(totalPages, Math.max(0, Number($('#detail-current-page').value) || 0));
        const delta = currentPage - previousPage;
        const wasCompleted = getBookStatus(book) === 'completed';
        const nowIso = new Date().toISOString();

        const updatePayload = {
            total_pages: totalPages,
            current_page: currentPage,
            category: $('#detail-category').value.trim(),
            publisher: $('#detail-publisher').value.trim(),
            year: $('#detail-year').value.trim(),
            isbn: $('#detail-isbn').value.trim(),
            notes: $('#detail-notes').value.trim(),
            rating: state.editingRating,
            updated_at: nowIso,
        };

        const { error } = await sb
            .from('books')
            .update(updatePayload)
            .eq('id', book.id)
            .eq('user_id', state.user.id);

        if (error) {
            showToast('Erro ao salvar progresso na nuvem.', 'error');
            return;
        }

        if (delta > 0) {
            const todayKey = getLocalDateKey();
            const newTotalToday = (Number(state.data.readingLog[todayKey]) || 0) + delta;
            state.data.readingLog[todayKey] = newTotalToday;
            await sb.from('reading_logs').upsert(
                {
                    user_id: state.user.id,
                    log_date: todayKey,
                    pages_read: newTotalToday,
                    updated_at: nowIso,
                },
                { onConflict: 'user_id,log_date' }
            );
        }

        book.totalPages = totalPages;
        book.currentPage = currentPage;
        book.category = updatePayload.category;
        book.publisher = updatePayload.publisher;
        book.year = updatePayload.year;
        book.isbn = updatePayload.isbn;
        book.notes = updatePayload.notes;
        book.rating = state.editingRating;
        book.updatedAt = nowIso;

        const isNowCompleted = getBookStatus(book) === 'completed';

        renderAll();
        closeModal('book-detail-modal');

        if (!wasCompleted && isNowCompleted) {
            showToast(`Parabéns! Você concluiu "${book.title}"!`, 'success');
        } else {
            showToast(`Progresso salvo: ${getBookPercent(book)}%`, 'success');
        }
    }

    async function handleDeleteBook() {
        if (!sb || !state.user) return;

        const book = state.data.books.find((b) => b.id === state.editingBookId);
        if (!book) return;

        if (!window.confirm(`Remover "${book.title}" da sua biblioteca?`)) return;

        const { error } = await sb
            .from('books')
            .delete()
            .eq('id', book.id)
            .eq('user_id', state.user.id);

        if (error) {
            showToast('Erro ao remover livro da nuvem.', 'error');
            return;
        }

        state.data.books = state.data.books.filter((b) => b.id !== book.id);
        renderAll();
        closeModal('book-detail-modal');
        showToast('Livro removido da biblioteca.', 'info');
    }

    // =====================================================
    // SETTINGS & JSON BACKUP
    // =====================================================
    async function handleSaveGoal() {
        if (!sb || !state.user) return;

        const value = Math.max(1, Math.min(365, Number($('#settings-goal-input').value) || 12));
        const { error } = await sb.from('profiles').upsert({
            user_id: state.user.id,
            display_name: state.user.name,
            annual_goal: value,
            updated_at: new Date().toISOString(),
        });

        if (error) {
            showToast('Erro ao salvar meta anual.', 'error');
            return;
        }

        state.data.goal = value;
        renderDashboard();
        showToast(`Meta anual atualizada para ${value} livros.`, 'success');
    }

    function handleExportBackup() {
        const payload = {
            app: 'Estante - Controle de Leitura',
            version: 2,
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
        if (!file || !sb || !state.user) return;

        const reader = new FileReader();
        reader.onload = async () => {
            try {
                const parsed = JSON.parse(String(reader.result));
                const imported = parsed.data || parsed;
                if (!Array.isArray(imported.books)) {
                    throw new Error('Formato inválido');
                }

                // Upload imported books to Supabase
                const existingTitles = new Set(state.data.books.map((b) => normalizeKey(b.title)));
                const rowsToInsert = imported.books
                    .filter((b) => b && b.title && !existingTitles.has(normalizeKey(b.title)))
                    .map((b) => mapClientBookToDb(b, state.user.id));

                if (rowsToInsert.length > 0) {
                    const { data: inserted } = await sb.from('books').insert(rowsToInsert).select('*');
                    if (Array.isArray(inserted)) {
                        state.data.books.unshift(...inserted.map(mapDbBookToClient));
                    }
                }

                if (imported.goal) {
                    const goal = Math.max(1, Number(imported.goal) || 12);
                    state.data.goal = goal;
                    await sb.from('profiles').upsert({
                        user_id: state.user.id,
                        display_name: state.user.name,
                        annual_goal: goal,
                        updated_at: new Date().toISOString(),
                    });
                }

                if (imported.readingLog && typeof imported.readingLog === 'object') {
                    const logRows = Object.entries(imported.readingLog)
                        .filter(([dateStr, pages]) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && Number(pages) > 0)
                        .map(([dateStr, pages]) => ({
                            user_id: state.user.id,
                            log_date: dateStr,
                            pages_read: Math.max(0, Number(pages) || 0),
                            updated_at: new Date().toISOString(),
                        }));

                    if (logRows.length > 0) {
                        await sb.from('reading_logs').upsert(logRows, { onConflict: 'user_id,log_date' });
                        logRows.forEach((r) => {
                            state.data.readingLog[r.log_date] = r.pages_read;
                        });
                    }
                }

                $('#settings-goal-input').value = state.data.goal;
                renderAll();
                closeModal('settings-modal');
                showToast(`${rowsToInsert.length} livro(s) importado(s) para a nuvem!`, 'success');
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
        // Blog <-> Auth navigation
        $('#blog-login-btn').addEventListener('click', () => showAuthScreen('login'));
        $('#auth-back-to-blog').addEventListener('click', showBlogScreen);
        $$('[data-open-auth]').forEach((btn) => {
            btn.addEventListener('click', () => showAuthScreen(btn.dataset.openAuth || 'login'));
        });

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
        $('#theme-toggle-blog').addEventListener('click', toggleTheme);

        // Logout
        $('#logout-btn-desktop').addEventListener('click', handleLogout);
        $('#logout-btn-modal').addEventListener('click', handleLogout);

        // Dashboard Suggestions
        $('#refresh-suggestions-btn').addEventListener('click', () => {
            state.suggestionOffset += 4;
            renderSuggestions();
        });
        $('#dashboard-suggestions-list').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-add-suggestion]');
            if (!btn) return;
            const idx = Number(btn.dataset.addSuggestion);
            const selected = state.lastSuggestions[idx];
            if (selected) addBookToLibrary(selected);
        });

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
    async function init() {
        const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || 'dark';
        applyTheme(savedTheme);
        bindEvents();
        renderBlog();

        if (!sb) {
            showBlogScreen();
            return;
        }

        try {
            const { data } = await sb.auth.getSession();
            if (data && data.session && data.session.user) {
                await enterApp(data.session.user);
            } else {
                showBlogScreen();
            }
        } catch {
            showBlogScreen();
        }
    }

    init();
})();
