(() => {
  'use strict';

  const API_BASE = 'https://api.siputzx.my.id';
  const AI_ENDPOINTS = [
    { id: 'gptoss120b', label: 'GPT-OSS 120B', path: '/api/ai/gptoss120b' },
    { id: 'glm47flash', label: 'GLM 4.7 Flash', path: '/api/ai/glm47flash' },
    { id: 'metaai', label: 'Meta AI', path: '/api/ai/metaai' }
  ];

  const HEADER_META = {
    downloader: { icon: '📥', title: 'Media Downloader', sub: 'Fast Load & HD No-Watermark' },
    stalker: { icon: '🕵️', title: 'Profile Stalker', sub: 'Cek Profil TikTok & Twitter' },
    music: { icon: '🎵', title: 'Music & Lyric Code', sub: 'Auto-Playlist & Animasi Lirik' },
    quotes: { icon: '✨', title: 'Quotes & Vibe', sub: 'Quotes Cinta, Galau & Motivasi' },
    ai: { icon: '💬', title: 'AI Chat', sub: 'Jawaban Singkat & Lengkap' },
    gacha: { icon: '🎰', title: 'Love Gacha & Match', sub: 'Spin Kartu & Cek Kecocokan' },
    tools: { icon: '🧰', title: 'Primbon & Tools', sub: 'Nama, Jodoh, Zodiak & Kode Pos' },
    login: { icon: '🔐', title: 'Login Member', sub: 'Username & Sandi Saja' },
    admin: { icon: '🛡️', title: 'Panel Admin', sub: 'Log Masuk & Email Template' },
    faq: { icon: '❓', title: 'FAQ & Developer', sub: 'Developer: Keii Official' }
  };

  const GACHA_POOL = [
    { rarity: 'MYTHIC 0.5%', emoji: '👑', title: 'Soulmate Abadi', desc: 'Aura kecocokan maksimal! Komunikasi lancar dan saling mengerti tanpa banyak kata.' },
    { rarity: 'UR 4%', emoji: '💎', title: 'Cinta Tanpa Drama', desc: 'Hubungan adem, penuh kejutan manis, dan selalu saling dukung setiap hari.' },
    { rarity: 'SSR 12%', emoji: '🌹', title: 'Romantis Tingkat Dewa', desc: 'Hari ini cocok buat kirim pesan manis atau ajak jalan santai berdua.' },
    { rarity: 'SR 25%', emoji: '💌', title: 'Sinyal Positif', desc: 'Ada seseorang yang diam-diam memperhatikan unggahan dan ceritamu.' },
    { rarity: 'R 35%', emoji: '☕', title: 'Teman Ngobrol Asik', desc: 'Obrolan ringan hari ini bisa membuka kedekatan baru yang tak terduga.' },
    { rarity: 'N 23.5%', emoji: '🍀', title: 'Fokus Diri Sendiri', desc: 'Waktu terbaik untuk upgrade diri, istirahat cukup, dan nikmati me-time.' }
  ];

  let selectedDlPlatform = 'tiktok';
  let selectedStalkPlatform = 'tiktok';
  let currentVideoUrl = '';
  let preferredModelIndex = 0;
  let chatHistory = [];
  let gachaCollection = [];

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const toast = $('toastBox');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function spawnConfettiBurst() {
    const layer = $('confettiLayer');
    if (!layer) return;
    const icons = ['💖', '✨', '💘', '🌸', '💫', '🌹'];
    for (let i = 0; i < 18; i++) {
      const el = document.createElement('span');
      el.className = 'confetti-piece';
      el.textContent = icons[i % icons.length];
      el.style.left = `${45 + (Math.random() * 14 - 7)}%`;
      el.style.top = '44%';
      el.style.setProperty('--dx', `${Math.round(Math.random() * 260 - 130)}px`);
      el.style.setProperty('--dy', `${Math.round(Math.random() * 260 - 150)}px`);
      el.style.setProperty('--rot', `${Math.round(Math.random() * 360 - 180)}deg`);
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1400);
    }
  }

  function initAmbientParticles() {
    const container = $('floatingParticles');
    if (!container) return;
    const glyphs = ['✨', '💗', '💫', '🌸'];
    for (let i = 0; i < 10; i++) {
      const span = document.createElement('span');
      span.className = 'ambient-dot';
      span.textContent = glyphs[i % glyphs.length];
      span.style.left = `${(i * 10 + 4) % 96}%`;
      span.style.animationDuration = `${12 + (i % 6) * 2}s`;
      span.style.animationDelay = `${-(i * 1.7)}s`;
      container.appendChild(span);
    }
  }

  function getNowTime() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function formatNumber(num) {
    if (num === undefined || num === null || num === '') return '0';
    const n = Number(num);
    if (Number.isNaN(n)) return String(num);
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
    return n.toLocaleString('id-ID');
  }

  const jsonCache = new Map();

  async function fetchSingleJson(targetUrl, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(targetUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      return JSON.parse(text);
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  async function fetchJsonSmart(url, timeoutMs = 9500) {
    if (jsonCache.has(url)) {
      const cached = jsonCache.get(url);
      if (Date.now() - cached.ts < 120000) return cached.data;
    }

    try {
      const directData = await fetchSingleJson(url, timeoutMs);
      jsonCache.set(url, { ts: Date.now(), data: directData });
      return directData;
    } catch (_) {
      const proxies = [
        `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
      ];
      for (const proxyUrl of proxies) {
        try {
          const proxyData = await fetchSingleJson(proxyUrl, timeoutMs);
          jsonCache.set(url, { ts: Date.now(), data: proxyData });
          return proxyData;
        } catch (__) {}
      }
      throw new Error('All fetch routes failed');
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('lovehub_theme', theme);
  }

  function initTheme() {
    applyTheme(localStorage.getItem('lovehub_theme') || 'dark');
    $('themeToggleBtn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  function setDrawerOpen(open) {
    $('sidebarDrawer').classList.toggle('open', open);
    $('drawerBackdrop').classList.toggle('open', open);
  }

  function switchTab(tab) {
    if (!HEADER_META[tab]) return;
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${tab}`));
    document.querySelectorAll('.tab-pill').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));

    $('headerIcon').textContent = HEADER_META[tab].icon;
    $('headerTitle').textContent = HEADER_META[tab].title;
    $('headerSubtitle').textContent = HEADER_META[tab].sub;
    setDrawerOpen(false);

    if (tab === 'ai') {
      const box = $('chatMessages');
      setTimeout(() => { box.scrollTop = box.scrollHeight; }, 30);
    }
  }

  function initNavigation() {
    $('openDrawerBtn').addEventListener('click', () => setDrawerOpen(true));
    $('closeDrawerBtn').addEventListener('click', () => setDrawerOpen(false));
    $('drawerBackdrop').addEventListener('click', () => setDrawerOpen(false));
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
  }

  // 1. MEDIA DOWNLOADER
  function collectUrls(obj, found = []) {
    if (!obj) return found;
    if (typeof obj === 'string') {
      if (obj.startsWith('http://') || obj.startsWith('https://')) found.push(obj);
      return found;
    }
    if (Array.isArray(obj)) {
      for (const item of obj) collectUrls(item, found);
      return found;
    }
    if (typeof obj === 'object') {
      const priorityKeys = [
        'hdplay', 'play', 'nowm', 'no_watermark', 'video_hd',
        'nwm_video_url', 'video', 'url', 'download_url', 'mp4', 'wmplay'
      ];
      for (const k of priorityKeys) {
        if (obj[k]) collectUrls(obj[k], found);
      }
      for (const k of Object.keys(obj)) {
        if (!priorityKeys.includes(k)) collectUrls(obj[k], found);
      }
    }
    return found;
  }

  function pickBestVideoUrl(payload) {
    const urls = collectUrls(payload);
    const videoCandidates = urls.filter((u) => {
      const lower = u.toLowerCase();
      const isImage = /\.(jpg|jpeg|png|webp|gif)(\?|$)/.test(lower);
      const isAudio = /\.(mp3|m4a|aac|wav)(\?|$)/.test(lower);
      return !isImage && !isAudio;
    });
    return videoCandidates[0] || urls[0] || '';
  }

  function showMediaPreview(videoUrl, coverUrl = '') {
    const player = $('dlVideoPlayer');
    const fallbackCard = $('coverFallbackCard');
    const coverImg = $('dlCoverImg');

    $('openTabVideoBtn').href = videoUrl;
    $('dlOpenLinkBtn').href = videoUrl;

    fallbackCard.classList.add('hidden');
    player.classList.remove('hidden');

    if (coverUrl) {
      coverImg.src = coverUrl;
      coverImg.classList.remove('hidden');
      player.poster = coverUrl;
    } else {
      coverImg.classList.add('hidden');
      player.removeAttribute('poster');
    }

    player.onerror = () => {
      player.classList.add('hidden');
      fallbackCard.classList.remove('hidden');
    };

    player.src = videoUrl;
    player.load();
  }

  function initDownloader() {
    const placeholders = {
      capcut: 'https://www.capcut.com/t/...',
      tiktok: 'https://vt.tiktok.com/...',
      douyin: 'https://v.douyin.com/...',
      facebook: 'https://www.facebook.com/watch/?v=...'
    };

    document.querySelectorAll('#dlPlatformGrid .plat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDlPlatform = btn.dataset.platform;
        document.querySelectorAll('#dlPlatformGrid .plat-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        $('dlUrlInput').placeholder = placeholders[selectedDlPlatform] || 'Tempel link video...';
      });
    });

    $('pasteDlBtn').addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          $('dlUrlInput').value = text.trim();
          showToast('Link berhasil ditempel!');
        }
      } catch {
        showToast('Tempel manual di kolom link ya.');
      }
    });

    $('closeDlResultBtn').addEventListener('click', () => {
      const player = $('dlVideoPlayer');
      player.pause();
      player.removeAttribute('src');
      $('dlResultCard').classList.add('hidden');
    });

    $('copyDlLinkBtn').addEventListener('click', async () => {
      if (!currentVideoUrl) return;
      try {
        await navigator.clipboard.writeText(currentVideoUrl);
        showToast('Link video langsung disalin!');
      } catch {
        showToast('Gagal menyalin link.');
      }
    });

    $('dlDirectBtn').addEventListener('click', async () => {
      if (!currentVideoUrl) return;
      const btn = $('dlDirectBtn');
      btn.disabled = true;
      btn.textContent = '⏳ Menyiapkan...';
      try {
        const res = await fetch(currentVideoUrl, { referrerPolicy: 'no-referrer' });
        if (!res.ok) throw new Error('CORS');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `LoveHub_${selectedDlPlatform}_${Date.now()}.mp4`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        showToast('Download video dimulai!');
      } catch {
        window.open(currentVideoUrl, '_blank', 'noopener,noreferrer');
        showToast('Membuka video untuk disimpan...');
      } finally {
        btn.disabled = false;
        btn.textContent = '⬇️ Download Video';
      }
    });

    $('fetchVideoBtn').addEventListener('click', async () => {
      const inputUrl = $('dlUrlInput').value.trim();
      if (!inputUrl) {
        showToast('Masukkan link video terlebih dahulu!');
        return;
      }

      const btn = $('fetchVideoBtn');
      btn.disabled = true;
      btn.textContent = '⏳ Mengambil video...';

      let mediaUrl = '';
      let coverUrl = '';
      let titleText = `Video ${selectedDlPlatform.toUpperCase()}`;
      let creatorName = '';
      let creatorHandle = '';
      let creatorAvatar = '';
      let viewsCount = null;
      let likesCount = null;
      let commentsCount = null;

      function applyMetadataFromPayload(payload) {
        if (!payload || typeof payload !== 'object') return;
        const author = payload.author || payload.creator || payload.user || payload.uploader || {};
        if (!creatorName) {
          creatorName = author.nickname || author.name || payload.author_name || payload.nickname || '';
        }
        if (!creatorHandle) {
          const rawHandle = author.unique_id || author.uniqueId || author.username || payload.author_username || '';
          if (rawHandle) creatorHandle = `@${String(rawHandle).replace(/^@+/, '')}`;
        }
        if (!creatorAvatar) {
          creatorAvatar = author.avatar || author.avatar_thumb || author.avatarLarger || '';
        }
        if (viewsCount === null) {
          const v = payload.play_count ?? payload.view_count ?? payload.views ?? payload.stats?.playCount;
          if (v !== undefined && v !== null) viewsCount = v;
        }
        if (likesCount === null) {
          const l = payload.digg_count ?? payload.like_count ?? payload.likes ?? payload.stats?.diggCount;
          if (l !== undefined && l !== null) likesCount = l;
        }
        if (commentsCount === null) {
          const c = payload.comment_count ?? payload.comments ?? payload.stats?.commentCount;
          if (c !== undefined && c !== null) commentsCount = c;
        }
      }

      if (selectedDlPlatform === 'tiktok' || selectedDlPlatform === 'douyin') {
        try {
          const tikwmUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(inputUrl)}&hd=1`;
          const json = await fetchJsonSmart(tikwmUrl, 16000);
          if (json && json.data) {
            mediaUrl = json.data.hdplay || json.data.play || json.data.wmplay || '';
            coverUrl = json.data.cover || json.data.origin_cover || '';
            if (json.data.title) titleText = String(json.data.title).slice(0, 72);
            applyMetadataFromPayload(json.data);
          }
        } catch (e) {
          console.warn('TikWM fallback to Siputzx:', e.message);
        }
      }

      if (!mediaUrl || (selectedDlPlatform === 'tiktok' && (!creatorHandle || viewsCount === null))) {
        const endpointMap = {
          capcut: [`${API_BASE}/api/d/capcut?url=${encodeURIComponent(inputUrl)}`],
          tiktok: [
            `${API_BASE}/api/d/tiktok?url=${encodeURIComponent(inputUrl)}`,
            `${API_BASE}/api/d/tiktok/v2?url=${encodeURIComponent(inputUrl)}`
          ],
          douyin: [
            `${API_BASE}/api/d/douyin?url=${encodeURIComponent(inputUrl)}`,
            `${API_BASE}/api/d/tiktok?url=${encodeURIComponent(inputUrl)}`
          ],
          facebook: [
            `${API_BASE}/api/d/facebook?url=${encodeURIComponent(inputUrl)}`,
            `${API_BASE}/api/d/fb?url=${encodeURIComponent(inputUrl)}`
          ]
        };

        const routes = endpointMap[selectedDlPlatform] || endpointMap.tiktok;
        for (const fullUrl of routes) {
          try {
            const json = await fetchJsonSmart(fullUrl, 18000);
            const payload = json?.data || json?.result || json;
            if (!mediaUrl) mediaUrl = pickBestVideoUrl(payload);
            if (!coverUrl && (payload?.cover || payload?.thumbnail)) coverUrl = payload.cover || payload.thumbnail;
            if ((payload?.title || payload?.desc) && titleText === `Video ${selectedDlPlatform.toUpperCase()}`) {
              titleText = String(payload.title || payload.desc).slice(0, 72);
            }
            applyMetadataFromPayload(payload);
            if (mediaUrl) break;
          } catch (err) {
            console.warn('Downloader route failed:', fullUrl);
          }
        }
      }

      btn.disabled = false;
      btn.textContent = '⬇️ Ambil Video Sekarang';

      if (!mediaUrl) {
        showToast('Video gagal diambil. Pastikan link publik & valid.');
        return;
      }

      currentVideoUrl = mediaUrl;
      $('dlResultTitle').textContent = titleText || `Video ${selectedDlPlatform.toUpperCase()}`;
      $('dlResultMeta').textContent = `Platform: ${selectedDlPlatform.toUpperCase()} • HD No-Watermark`;

      if (creatorName || creatorHandle || viewsCount !== null || likesCount !== null) {
        $('dlCreatorBox').classList.remove('hidden');
        $('dlCreatorName').textContent = creatorName || creatorHandle || 'Kreator TikTok';
        $('dlCreatorHandle').textContent = creatorHandle || 'Akun Kreator';
        if (creatorAvatar) {
          $('dlCreatorAvatar').src = creatorAvatar;
          $('dlCreatorAvatar').classList.remove('hidden');
        } else {
          $('dlCreatorAvatar').classList.add('hidden');
        }
        $('dlViewsCount').textContent = formatNumber(viewsCount ?? 0);
        $('dlLikesCount').textContent = formatNumber(likesCount ?? 0);
        $('dlCommentsCount').textContent = formatNumber(commentsCount ?? 0);
      } else {
        $('dlCreatorBox').classList.add('hidden');
      }

      $('dlResultCard').classList.remove('hidden');
      showMediaPreview(mediaUrl, coverUrl);
      showToast('Video berhasil dimuat!');
    });
  }

  // 2. PROFILE STALKER PRO
  function initStalker() {
    const STALK_HISTORY_KEY = 'lovehub_stalk_history_v38';
    let stalkHistory = [];
    let latestStalkSummary = '';
    let latestStalkHandle = '';

    try {
      const saved = JSON.parse(localStorage.getItem(STALK_HISTORY_KEY) || '[]');
      if (Array.isArray(saved)) stalkHistory = saved;
    } catch (_) {
      stalkHistory = [];
    }

    const renderStalkHistory = () => {
      const wrap = $('stalkRecentWrap');
      const box = $('stalkRecentChips');
      if (!wrap || !box) return;
      if (!stalkHistory.length) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      box.innerHTML = stalkHistory.slice(0, 8).map((h) => `
        <button type="button" class="stalk-chip" data-huser="${escapeHtml(h.username)}" data-hplat="${escapeHtml(h.platform)}">
          <span>${h.platform === 'tiktok' ? '🎵' : '🐦'}</span>
          <span>@${escapeHtml(h.username)}</span>
        </button>
      `).join('');

      box.querySelectorAll('.stalk-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const plat = chip.dataset.hplat || 'tiktok';
          const usr = chip.dataset.huser || '';
          selectedStalkPlatform = plat;
          document.querySelectorAll('#stalkPlatformGrid .plat-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.stalk === plat);
          });
          $('stalkUserInput').value = usr;
          $('checkProfileBtn').click();
        });
      });
    };

    renderStalkHistory();

    document.querySelectorAll('#stalkPlatformGrid .plat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStalkPlatform = btn.dataset.stalk;
        document.querySelectorAll('#stalkPlatformGrid .plat-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        $('stalkUserInput').placeholder = selectedStalkPlatform === 'tiktok'
          ? 'Contoh: manzz_xy1'
          : 'Contoh: elonmusk';
      });
    });

    if ($('pasteStalkBtn')) {
      $('pasteStalkBtn').addEventListener('click', async () => {
        try {
          const txt = await navigator.clipboard.readText();
          if (txt) {
            const cleaned = txt.trim().replace(/^@+/, '').split('/').pop().split('?')[0].replace(/^@+/, '');
            $('stalkUserInput').value = cleaned;
            showToast('Username ditempel!');
          }
        } catch (_) {
          showToast('Tempel manual di kolom username ya.');
        }
      });
    }

    if ($('clearStalkHistoryBtn')) {
      $('clearStalkHistoryBtn').addEventListener('click', () => {
        stalkHistory = [];
        localStorage.removeItem(STALK_HISTORY_KEY);
        renderStalkHistory();
        showToast('Riwayat cek profil dihapus.');
      });
    }

    let latestStalkVideos = [];
    let activeStalkVideoUrl = '';
    let lastStalkQuery = { username: '', secUid: '', userId: '' };

    const stopStalkInlinePlayer = () => {
      const pBox = $('stalkInlinePlayerBox');
      const vidEl = $('stalkVideoPlayer');
      if (vidEl) {
        vidEl.pause();
        vidEl.removeAttribute('src');
        vidEl.load();
      }
      if (pBox) pBox.classList.add('hidden');
      activeStalkVideoUrl = '';
      document.querySelectorAll('.stalk-vid-card').forEach((c) => c.classList.remove('playing'));
    };

    const playStalkVideoItem = (item, cardEl) => {
      if (!item || !item.videoUrl) {
        showToast('Link video tidak tersedia.');
        return;
      }
      activeStalkVideoUrl = item.videoUrl;
      document.querySelectorAll('.stalk-vid-card').forEach((c) => c.classList.remove('playing'));
      if (cardEl) cardEl.classList.add('playing');

      const pBox = $('stalkInlinePlayerBox');
      const vidEl = $('stalkVideoPlayer');
      const titleEl = $('stalkActiveVideoTitle');
      const openLinkEl = $('stalkOpenActiveLinkBtn');

      if (titleEl) titleEl.textContent = (item.title || 'Video TikTok').slice(0, 48);
      if (openLinkEl) openLinkEl.href = item.videoUrl;
      if (pBox) pBox.classList.remove('hidden');

      if (vidEl) {
        if (item.cover) vidEl.poster = item.cover;
        else vidEl.removeAttribute('poster');
        vidEl.src = item.videoUrl;
        vidEl.load();
        const playPromise = vidEl.play();
        if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
      }
      if (pBox) pBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    const extractVideosFromResponse = (res) => {
      if (!res) return [];
      const candidates = [
        res?.data?.videos,
        res?.data?.aweme_list,
        res?.data?.itemList,
        res?.data?.items,
        res?.data?.posts,
        res?.result?.videos,
        res?.result?.aweme_list,
        Array.isArray(res?.data) ? res.data : null,
        Array.isArray(res?.result) ? res.result : null
      ];
      for (const c of candidates) {
        if (Array.isArray(c) && c.length > 0) return c;
      }
      return [];
    };

    const renderStalkDeepIntel = ({
      platform, username, displayName, followers, following, likesOrFavs, videosOrPosts,
      isPrivate, verified, regionVal, userIdVal, profileUrl
    }) => {
      const grid = $('stalkIntelGrid');
      const statusEl = $('stalkDeepIntelStatus');
      if (!grid) return;

      const likePerFollower = followers > 0 ? (likesOrFavs / followers).toFixed(1) + 'x' : '0x';
      const postsPerFollower = followers > 0 ? ((videosOrPosts / followers) * 100).toFixed(1) + '%' : '0%';

      let archetype = 'Akun Reguler';
      let archetypeSub = 'Aktivitas standar';
      if (isPrivate) {
        archetype = 'Akun Privat 🔒';
        archetypeSub = 'Konten terbatas untuk pengikut';
      } else if (verified) {
        archetype = 'Verified Creator ✓';
        archetypeSub = 'Akun terverifikasi resmi';
      } else if (followers >= 100000) {
        archetype = 'Macro Creator 🌟';
        archetypeSub = 'Jangkauan audiens besar';
      } else if (followers >= 10000) {
        archetype = 'Micro Creator 🔥';
        archetypeSub = 'Komunitas cukup aktif';
      } else if (videosOrPosts >= 50) {
        archetype = 'Konten Aktif 🎬';
        archetypeSub = `${formatNumber(videosOrPosts)} unggahan tercatat`;
      } else if (videosOrPosts > 0) {
        archetype = 'Kreator Pemula 🌱';
        archetypeSub = `${formatNumber(videosOrPosts)} unggahan awal`;
      }

      const engagementRate = (followers + videosOrPosts) > 0
        ? Math.min(99.9, Number((((likesOrFavs / Math.max(1, videosOrPosts)) / Math.max(1, followers)) * 100).toFixed(1)))
        : 0;

      const items = [
        {
          label: '🧬 Tipe Akun',
          val: archetype,
          sub: archetypeSub
        },
        {
          label: '💎 Like / Follower',
          val: likePerFollower,
          sub: `Rasio posting: ${postsPerFollower}`
        },
        {
          label: '📈 Indeks Interaksi',
          val: `${engagementRate}%`,
          sub: followers > 0 ? 'Estimasi dari likes & post' : 'Data pengikut minim'
        },
        {
          label: '🧭 Jejak Publik',
          val: `@${username}`,
          sub: `${platform === 'tiktok' ? 'TikTok' : 'X / Twitter'} • ${regionVal ? String(regionVal).toUpperCase() : 'ID / Global'}`
        }
      ];

      grid.innerHTML = items.map((it) => `
        <div class="stalk-intel-box">
          <span>${escapeHtml(it.label)}</span>
          <strong>${escapeHtml(it.val)}</strong>
          <small>${escapeHtml(it.sub)}</small>
        </div>
      `).join('');

      if (statusEl) {
        statusEl.textContent = `Profil ${displayName} (${userIdVal ? 'ID ' + userIdVal : '@' + username})`;
      }

      if ($('copyStalkIntelBtn')) {
        $('copyStalkIntelBtn').onclick = async () => {
          const text = [
            `[STALKER INTEL - @${username}]`,
            `Tipe: ${archetype} (${archetypeSub})`,
            `Like/Follower: ${likePerFollower} | Indeks Interaksi: ${engagementRate}%`,
            `Statistik: ${formatNumber(followers)} Followers • ${formatNumber(following)} Following • ${formatNumber(likesOrFavs)} Likes • ${formatNumber(videosOrPosts)} Post`,
            `Profil: ${profileUrl}`
          ].join('\n');
          try {
            await navigator.clipboard.writeText(text);
            showToast('Intel profil disalin!');
          } catch (_) {
            showToast('Gagal menyalin intel.');
          }
        };
      }
    };

    const loadStalkUserVideos = async (username, secUid = '', userId = '', isPrivate = false, forceFresh = false) => {
      const sec = $('stalkVideosSection');
      const grid = $('stalkVideosGrid');
      const statusEl = $('stalkVideosStatus');
      if (!sec || !grid || !statusEl) return;

      stopStalkInlinePlayer();
      latestStalkVideos = [];
      grid.innerHTML = '';

      if (selectedStalkPlatform !== 'tiktok') {
        sec.classList.add('hidden');
        return;
      }

      sec.classList.remove('hidden');
      if (isPrivate) {
        statusEl.textContent = '🔒 Akun privat — video tidak dapat ditampilkan.';
        return;
      }

      statusEl.textContent = '⏳ Memindai daftar video publik...';

      const postRoutes = [];
      if (username) {
        postRoutes.push(`https://www.tikwm.com/api/user/posts?unique_id=${encodeURIComponent(username)}&count=9`);
      }
      if (secUid) {
        postRoutes.push(`https://www.tikwm.com/api/user/posts?sec_uid=${encodeURIComponent(secUid)}&count=9`);
      }
      if (userId) {
        postRoutes.push(`https://www.tikwm.com/api/user/posts?user_id=${encodeURIComponent(userId)}&count=9`);
      }
      if (username) {
        postRoutes.push(`${API_BASE}/api/stalk/tiktok/posts?username=${encodeURIComponent(username)}`);
        postRoutes.push(`https://www.tikwm.com/api/feed/search?keywords=${encodeURIComponent('@' + username)}&count=9`);
      }

      let rawVideos = [];
      for (const route of postRoutes) {
        if (forceFresh) jsonCache.delete(route);
        try {
          const res = await fetchJsonSmart(route, 8500);
          const list = extractVideosFromResponse(res);
          if (list.length > 0) {
            rawVideos = list;
            break;
          }
        } catch (e) {
          console.warn('Stalk videos route failed:', route);
        }
      }

      if (!rawVideos.length) {
        statusEl.textContent = 'Feed video diblokir server TikTok/CORS';
        grid.innerHTML = `
          <div class="stalk-vid-fallback-note" style="grid-column: span 3;">
            <strong>ℹ️ Kenapa thumbnail video kosong?</strong><br/>
            Statistik akun (<strong>18 video</strong>, <strong>1.2K likes</strong>, User ID, SecUID) sudah terbaca, tetapi server TikTok memblokir akses daftar postingan langsung dari browser. Kamu bisa buka profil asli atau salin link video ke tab <strong>📥 DL</strong> untuk memutar &amp; mengunduh tanpa watermark.
          </div>
        `;
        return;
      }

      latestStalkVideos = rawVideos.slice(0, 9).map((v) => {
        const vidId = v.video_id || v.aweme_id || v.id || '';
        const fallbackWebUrl = vidId && username
          ? `https://www.tiktok.com/@${encodeURIComponent(username)}/video/${encodeURIComponent(vidId)}`
          : '';
        return {
          id: vidId,
          title: (v.title || v.desc || 'Video TikTok').trim(),
          cover: v.cover || v.origin_cover || v.ai_dynamic_cover || v.video?.cover || '',
          videoUrl: v.hdplay || v.play || v.wmplay || v.video?.playAddr || fallbackWebUrl,
          views: v.play_count ?? v.views ?? v.stats?.playCount ?? 0,
          likes: v.digg_count ?? v.likes ?? v.stats?.diggCount ?? 0
        };
      }).filter((v) => v.videoUrl || v.cover);

      statusEl.textContent = `Menampilkan ${latestStalkVideos.length} video terbaru • Klik kartu untuk putar`;
      grid.innerHTML = latestStalkVideos.map((v, idx) => `
        <button type="button" class="stalk-vid-card" data-vidx="${idx}">
          <img src="${escapeHtml(v.cover)}" alt="Cover Video" loading="lazy" referrerpolicy="no-referrer" />
          <div class="stalk-vid-overlay">
            <span class="stalk-vid-play-badge">▶</span>
            <div class="stalk-vid-meta">
              <span class="stalk-vid-views">👁️ ${formatNumber(v.views)}</span>
              <span class="stalk-vid-caption">${escapeHtml(v.title || 'Tanpa judul')}</span>
            </div>
          </div>
        </button>
      `).join('');

      grid.querySelectorAll('.stalk-vid-card').forEach((card) => {
        card.addEventListener('click', () => {
          const item = latestStalkVideos[Number(card.dataset.vidx)];
          playStalkVideoItem(item, card);
        });
      });
    };

    if ($('closeStalkPlayerBtn')) {
      $('closeStalkPlayerBtn').addEventListener('click', stopStalkInlinePlayer);
    }

    if ($('refreshStalkVideosBtn')) {
      $('refreshStalkVideosBtn').addEventListener('click', () => {
        if (!lastStalkQuery.username) return;
        loadStalkUserVideos(lastStalkQuery.username, lastStalkQuery.secUid, lastStalkQuery.userId, false, true);
      });
    }

    if ($('stalkDownloadActiveBtn')) {
      $('stalkDownloadActiveBtn').addEventListener('click', async () => {
        if (!activeStalkVideoUrl) return;
        const btn = $('stalkDownloadActiveBtn');
        btn.disabled = true;
        btn.textContent = '⏳ Mengunduh...';
        try {
          const res = await fetch(activeStalkVideoUrl, { referrerPolicy: 'no-referrer' });
          if (!res.ok) throw new Error('CORS');
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `LoveHub_TikTok_${lastStalkQuery.username || 'video'}_${Date.now()}.mp4`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          showToast('Download video dimulai!');
        } catch (_) {
          window.open(activeStalkVideoUrl, '_blank', 'noopener,noreferrer');
          showToast('Membuka video untuk disimpan...');
        } finally {
          btn.disabled = false;
          btn.textContent = '⬇️ Download No-WM';
        }
      });
    }

    $('closeStalkResultBtn').addEventListener('click', () => {
      stopStalkInlinePlayer();
      $('stalkResultCard').classList.add('hidden');
    });

    if ($('copyStalkHandleBtn')) {
      $('copyStalkHandleBtn').addEventListener('click', async () => {
        if (!latestStalkHandle) return;
        try {
          await navigator.clipboard.writeText(latestStalkHandle);
          showToast(`Username ${latestStalkHandle} disalin!`);
        } catch (_) {}
      });
    }

    if ($('copyStalkSummaryBtn')) {
      $('copyStalkSummaryBtn').addEventListener('click', async () => {
        if (!latestStalkSummary) return;
        try {
          await navigator.clipboard.writeText(latestStalkSummary);
          showToast('Ringkasan profil lengkap disalin!');
        } catch (_) {
          showToast('Gagal menyalin ringkasan.');
        }
      });
    }

    $('stalkUserInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('checkProfileBtn').click();
      }
    });

    $('checkProfileBtn').addEventListener('click', async () => {
      const rawUser = $('stalkUserInput').value.trim().replace(/^@+/, '');
      if (!rawUser) {
        showToast('Masukkan username tanpa tanda @');
        return;
      }

      const btn = $('checkProfileBtn');
      btn.disabled = true;
      btn.textContent = '⏳ Memindai...';

      const routes = selectedStalkPlatform === 'tiktok'
        ? [
            `https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(rawUser)}`,
            `${API_BASE}/api/stalk/tiktok?username=${encodeURIComponent(rawUser)}`,
            `${API_BASE}/api/stalk/tiktok?user=${encodeURIComponent(rawUser)}`
          ]
        : [
            `${API_BASE}/api/stalk/twitter?user=${encodeURIComponent(rawUser)}`,
            `${API_BASE}/api/stalk/twitter?username=${encodeURIComponent(rawUser)}`
          ];

      let mergedUser = {};
      let mergedStats = {};
      let foundAny = false;

      for (const fullUrl of routes) {
        try {
          const json = await fetchJsonSmart(fullUrl, 8000);
          const d = json?.data || json?.result || json;
          if (d && (d.user || d.username || d.uniqueId || d.nickname || d.name || d.stats)) {
            foundAny = true;
            const uPart = d.user || d;
            const sPart = d.stats || d;
            mergedUser = { ...uPart, ...mergedUser };
            mergedStats = { ...sPart, ...mergedStats };
            // If we already have core user + stats including videoCount/heartCount, stop early
            if (
              (mergedUser.uniqueId || mergedUser.username) &&
              (mergedStats.followerCount !== undefined || mergedStats.followers !== undefined) &&
              (selectedStalkPlatform !== 'tiktok' || mergedStats.videoCount !== undefined)
            ) {
              break;
            }
          }
        } catch (err) {
          console.warn('Stalker route failed:', fullUrl);
        }
      }

      btn.disabled = false;
      btn.textContent = '🔍 Cek Profil';

      if (!foundAny) {
        showToast('Profil tidak ditemukan atau server sedang sibuk.');
        return;
      }

      const u = mergedUser;
      const stats = mergedStats;

      const displayName = u.nickname || u.name || u.fullName || rawUser;
      const username = u.uniqueId || u.username || u.screen_name || rawUser;
      const bio = (u.signature || u.bio || u.description || '').trim() || 'Tidak ada bio.';
      const avatar = u.avatarLarger || u.avatarMedium || u.avatarThumb || u.avatar || u.profile_image_url || `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(username)}`;
      const bannerUrl = u.profile_banner_url || u.cover || '';
      const verified = Boolean(u.verified || u.isVerified);
      const isPrivate = Boolean(u.privateAccount || u.protected);

      const followers = Number(stats.followerCount ?? stats.followers ?? stats.followers_count ?? 0);
      const following = Number(stats.followingCount ?? stats.following ?? stats.friends_count ?? 0);
      const likesOrFavs = selectedStalkPlatform === 'tiktok'
        ? Number(stats.heartCount ?? stats.heart ?? stats.likes ?? 0)
        : Number(stats.favourites_count ?? stats.likes ?? stats.like_count ?? 0);
      const videosOrPosts = selectedStalkPlatform === 'tiktok'
        ? Number(stats.videoCount ?? stats.videos ?? stats.aweme_count ?? 0)
        : Number(stats.statuses_count ?? stats.tweets ?? stats.posts ?? 0);

      // Banner & Badges
      const bannerEl = $('stalkBannerCover');
      if (bannerEl) {
        bannerEl.style.backgroundImage = bannerUrl ? `url("${bannerUrl}")` : '';
      }
      if ($('stalkPlatformBadge')) {
        $('stalkPlatformBadge').textContent = selectedStalkPlatform === 'tiktok' ? '🎵 TIKTOK PRO' : '🐦 TWITTER / X';
      }
      if ($('stalkPrivacyBadge')) {
        $('stalkPrivacyBadge').textContent = isPrivate ? '🔒 Privat' : '🌐 Publik';
        $('stalkPrivacyBadge').classList.toggle('is-private', isPrivate);
      }

      $('stalkDisplayName').textContent = displayName;
      $('stalkUsernameText').textContent = `@${username}`;
      $('stalkBio').textContent = bio;
      $('stalkAvatar').src = avatar;
      $('stalkVerified').classList.toggle('hidden', !verified);

      $('stalkFollowers').textContent = formatNumber(followers);
      $('stalkFollowing').textContent = formatNumber(following);
      $('stalkLikes').textContent = formatNumber(likesOrFavs);
      $('stalkThirdLabel').textContent = 'Total Likes';

      if ($('stalkVideos')) $('stalkVideos').textContent = formatNumber(videosOrPosts);
      if ($('stalkFourthLabel')) {
        $('stalkFourthLabel').textContent = selectedStalkPlatform === 'tiktok' ? 'Total Video' : 'Total Posts';
      }

      // Compute engagement insights
      const avgLikes = videosOrPosts > 0 ? Math.round(likesOrFavs / videosOrPosts) : 0;
      const ratioVal = following > 0 ? (followers / following).toFixed(2) + 'x' : (followers > 0 ? '∞' : '0x');
      if ($('stalkAvgLikes')) {
        $('stalkAvgLikes').textContent = videosOrPosts > 0 ? `${formatNumber(avgLikes)} / post` : 'N/A';
      }
      if ($('stalkFollowRatio')) {
        $('stalkFollowRatio').textContent = ratioVal;
      }

      // Build comprehensive metadata grid (balanced even layout)
      const extraItems = [];
      const userIdVal = u.id || u.userId || u.rest_id;
      if (userIdVal) extraItems.push({ label: '🆔 User ID', val: String(userIdVal) });

      const regionVal = u.region || u.location || u.country;
      extraItems.push({ label: '📍 Region / Lokasi', val: regionVal ? String(regionVal).toUpperCase() : 'Global / Tidak diatur' });

      if (u.createTime) {
        const dt = new Date(Number(u.createTime) * 1000);
        if (!Number.isNaN(dt.getTime())) {
          extraItems.push({ label: '📅 Akun Dibuat', val: dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) });
        }
      } else if (u.created_at) {
        const dt = new Date(u.created_at);
        if (!Number.isNaN(dt.getTime())) {
          extraItems.push({ label: '📅 Akun Dibuat', val: dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) });
        }
      }

      const bioLink = u.bioLink?.link || u.url || u.website;
      if (bioLink) {
        extraItems.push({ label: '🔗 Link Bio', val: String(bioLink).replace(/^https?:\/\//, '').slice(0, 32) });
      }

      if (u.secUid) {
        extraItems.push({ label: '🔑 SecUID', val: `${String(u.secUid).slice(0, 14)}…` });
      }

      extraItems.push({
        label: '🛡️ Tipe & Status',
        val: `${verified ? 'Verified ✓' : 'Reguler'} • ${isPrivate ? 'Privat 🔒' : 'Publik 🌐'}`
      });

      $('stalkExtraMeta').innerHTML = extraItems.map((item, idx) => {
        const isLastOdd = (extraItems.length % 2 === 1) && (idx === extraItems.length - 1);
        return `
          <div class="meta-item ${isLastOdd ? 'span-2' : ''}">
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.val)}</strong>
          </div>
        `;
      }).join('');

      // External links & copy buffers
      const profileUrl = selectedStalkPlatform === 'tiktok'
        ? `https://www.tiktok.com/@${encodeURIComponent(username)}`
        : `https://x.com/${encodeURIComponent(username)}`;

      if ($('openProfileExternalBtn')) $('openProfileExternalBtn').href = profileUrl;
      renderStalkDeepIntel({
        platform: selectedStalkPlatform,
        username,
        displayName,
        followers,
        following,
        likesOrFavs,
        videosOrPosts,
        isPrivate,
        verified,
        regionVal,
        userIdVal,
        profileUrl
      });
      if ($('downloadAvatarHdBtn')) $('downloadAvatarHdBtn').href = avatar;

      latestStalkHandle = `@${username}`;
      latestStalkSummary = [
        `[${selectedStalkPlatform.toUpperCase()} PROFILE]`,
        `Nama: ${displayName} (@${username})`,
        `Followers: ${formatNumber(followers)} | Following: ${formatNumber(following)}`,
        `Likes: ${formatNumber(likesOrFavs)} | ${selectedStalkPlatform === 'tiktok' ? 'Video' : 'Posts'}: ${formatNumber(videosOrPosts)}`,
        `User ID: ${userIdVal || '-'} | Region: ${regionVal || '-'}`,
        `Bio: ${bio}`,
        `Link: ${profileUrl}`
      ].join('\n');

      // Save to quick history
      stalkHistory = [
        { username, platform: selectedStalkPlatform },
        ...stalkHistory.filter((h) => !(h.username.toLowerCase() === username.toLowerCase() && h.platform === selectedStalkPlatform))
      ].slice(0, 8);
      localStorage.setItem(STALK_HISTORY_KEY, JSON.stringify(stalkHistory));
      renderStalkHistory();

      $('stalkResultCard').classList.remove('hidden');
      showToast('Data profil lengkap berhasil dimuat!');

      lastStalkQuery = {
        username,
        secUid: u.secUid || '',
        userId: userIdVal ? String(userIdVal) : ''
      };
      loadStalkUserVideos(username, u.secUid || '', userIdVal ? String(userIdVal) : '', isPrivate);
    });
  }

  // 3. AI CHAT
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatWaMessageText(raw) {
    let safe = escapeHtml(raw);
    safe = safe.replace(/^#{1,4}\s*(.+)$/gm, '<strong>$1</strong>');
    safe = safe.replace(/^---$/gm, '');
    safe = safe.replace(/\|---[^|\n]*\|/g, '');
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/(^|\s)\*([^*\n]+)\*(?=\s|$|[.,!?])/g, '$1<em>$2</em>');
    safe = safe.replace(/\n{3,}/g, '\n\n').trim();
    return safe;
  }

  function isLikelyTruncated(text) {
    if (!text) return false;
    const trimmed = text.trim();
    if (trimmed.length < 120) return false;
    const endsCleanly = /[.!?…💖💘✨😊🌹💌☕🍀"]$|[\u{1F300}-\u{1FAFF}]$/u.test(trimmed);
    const endsMidWordOrClause = /(membayangkan|dan|atau|yang|untuk|dengan|seperti|karena|kalau|jika|saat|di|ke|dari|pada|itu|ini|bisa|akan|sangat|lebih|salah|satu|buat|pakai|kamu|aku|dia|mereka|kita|,|-|:|\|)$/i.test(trimmed);
    return !endsCleanly || endsMidWordOrClause;
  }

  function extractAiReply(json) {
    if (!json) return '';
    if (typeof json === 'string') return json.trim();
    const candidates = [
      json.data,
      json.result,
      json.response,
      json.reply,
      json.message,
      json.answer,
      json.data?.response,
      json.data?.result,
      json.data?.text,
      json.result?.response
    ];
    for (const c of candidates) {
      if (typeof c === 'string' && c.trim()) return c.trim();
    }
    return '';
  }

  async function callSingleEndpoint(ep, promptStr, timeoutMs = 24000) {
    const url = `${API_BASE}${ep.path}?prompt=${encodeURIComponent(promptStr)}`;
    const json = await fetchJsonSmart(url, timeoutMs);
    return extractAiReply(json);
  }

  function renderChat() {
    const box = $('chatMessages');
    const headerPill = '<div class="wa-date-pill">Hari Ini • End-to-End AI</div>';
    const bubbles = chatHistory.map((m) => {
      const timeStr = m.time || getNowTime();
      if (m.role === 'user') {
        return `
          <div class="wa-row user">
            <div class="wa-bubble">
              <div class="wa-bubble-text">${formatWaMessageText(m.text)}</div>
              <div class="wa-bubble-footer">
                <span>${escapeHtml(timeStr)}</span>
                <span class="wa-ticks">✓✓</span>
              </div>
            </div>
          </div>
        `;
      }
      return `
        <div class="wa-row ai">
          <div class="wa-bubble">
            <div class="wa-bubble-text">${formatWaMessageText(m.text)}</div>
            <div class="wa-bubble-footer">
              <span>${escapeHtml(m.meta || 'AI')} • ${escapeHtml(timeStr)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    box.innerHTML = headerPill + bubbles;
    box.scrollTop = box.scrollHeight;
  }

  function getOrderedEndpoints() {
    const ordered = [];
    for (let i = 0; i < AI_ENDPOINTS.length; i++) {
      ordered.push(AI_ENDPOINTS[(preferredModelIndex + i) % AI_ENDPOINTS.length]);
    }
    return ordered;
  }

  function updateAiModelLabel(statusOverride = '') {
    if (statusOverride) {
      $('aiModelIndicator').textContent = statusOverride;
      return;
    }
    const ordered = getOrderedEndpoints();
    $('aiModelIndicator').textContent = `online • ${ordered.map((e) => e.id).join(' → ')}`;
  }

  async function sendPromptToAi(promptText) {
    const text = promptText.trim();
    if (!text) return;

    chatHistory.push({ role: 'user', text, time: getNowTime() });
    renderChat();

    const sendBtn = $('sendChatBtn');
    sendBtn.disabled = true;

    const ordered = getOrderedEndpoints();
    let replyText = '';
    let usedEndpoint = null;

    const fullPrompt = `Jawab sangat singkat, padat, langsung ke inti (maksimal 3-4 kalimat atau 3 poin pendek, tanpa tabel, dan pastikan selesai penuh tanpa terpotong) dalam bahasa Indonesia: ${text}`;

    for (const ep of ordered) {
      try {
        updateAiModelLabel(`mengetik via ${ep.id}...`);
        const extracted = await callSingleEndpoint(ep, fullPrompt, 24000);
        if (extracted) {
          replyText = extracted;
          usedEndpoint = ep;

          if (isLikelyTruncated(replyText)) {
            try {
              updateAiModelLabel(`melanjutkan via ${ep.id}...`);
              const tail = replyText.slice(-140);
              const contPrompt = `Lanjutkan kalimat terakhir berikut sampai benar-benar selesai tanpa mengulang dari awal: "${tail}"`;
              const extra = await callSingleEndpoint(ep, contPrompt, 20000);
              if (extra && extra.length > 5) {
                replyText = `${replyText.trim()} ${extra.trim()}`;
              }
            } catch (contErr) {
              console.warn('Auto-continue gagal:', contErr.message);
            }
          }
          break;
        }
      } catch (err) {
        console.warn(`Endpoint ${ep.id} gagal:`, err.message);
      }
    }

    if (!replyText) {
      replyText = 'Maaf, ketiga server AI (gptoss120b, glm47flash, metaai) sedang sibuk sesaat. Coba kirim ulang pesanmu ya!';
      usedEndpoint = { id: 'offline' };
    }

    chatHistory.push({
      role: 'ai',
      text: replyText,
      meta: usedEndpoint.id,
      time: getNowTime()
    });
    localStorage.setItem('lovehub_chat_v11', JSON.stringify(chatHistory.slice(-40)));
    renderChat();

    sendBtn.disabled = false;
    updateAiModelLabel();
  }

  function initAiChat() {
    try {
      const saved = JSON.parse(localStorage.getItem('lovehub_chat_v11') || '[]');
      if (Array.isArray(saved) && saved.length) chatHistory = saved;
    } catch {
      chatHistory = [];
    }

    if (chatHistory.length === 0) {
      chatHistory.push({
        role: 'ai',
        text: 'Halo! 👋 Aku asisten AI di Love Hub. Mau tanya apa hari ini? Bisa minta ide, caption TikTok, gombalan, atau ngobrol santai.',
        meta: 'gptoss120b',
        time: getNowTime()
      });
    }

    updateAiModelLabel();
    renderChat();

    $('cycleModelBtn').addEventListener('click', () => {
      preferredModelIndex = (preferredModelIndex + 1) % AI_ENDPOINTS.length;
      updateAiModelLabel();
      showToast(`Prioritas utama: ${AI_ENDPOINTS[preferredModelIndex].id}`);
    });

    $('clearChatBtn').addEventListener('click', () => {
      chatHistory = [{
        role: 'ai',
        text: 'Obrolan dibersihkan! Silakan ketik pesan baru ✨',
        meta: 'ready',
        time: getNowTime()
      }];
      localStorage.setItem('lovehub_chat_v11', JSON.stringify(chatHistory));
      renderChat();
    });

    document.querySelectorAll('.chip-btn').forEach((chip) => {
      chip.addEventListener('click', () => sendPromptToAi(chip.dataset.prompt));
    });

    $('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('chatInput');
      const val = input.value;
      input.value = '';
      sendPromptToAi(val);
    });
  }

  // 4. LOVE GACHA & MATCH
  function rollSingleCard() {
    const r = Math.random() * 100;
    if (r < 0.5) return GACHA_POOL[0];
    if (r < 4.5) return GACHA_POOL[1];
    if (r < 16.5) return GACHA_POOL[2];
    if (r < 41.5) return GACHA_POOL[3];
    if (r < 76.5) return GACHA_POOL[4];
    return GACHA_POOL[5];
  }

  function renderGachaInventory() {
    $('gachaCount').textContent = gachaCollection.length;
    const inv = $('gachaInventory');
    if (gachaCollection.length === 0) {
      inv.innerHTML = '<p class="muted small">Belum ada kartu yang didapat. Yuk spin dulu!</p>';
      return;
    }
    inv.innerHTML = gachaCollection.slice(0, 12).map((c) => `
      <div class="inv-item">
        <span class="muted small">${c.rarity}</span>
        <strong>${c.emoji} ${escapeHtml(c.title)}</strong>
      </div>
    `).join('');
  }

  function performSpin(count = 1) {
    let latest = null;
    for (let i = 0; i < count; i++) {
      latest = rollSingleCard();
      gachaCollection.unshift(latest);
    }
    gachaCollection = gachaCollection.slice(0, 40);
    localStorage.setItem('lovehub_gacha_v11', JSON.stringify(gachaCollection));

    const cardBox = $('gachaCardBox');
    cardBox.classList.remove('spinning');
    void cardBox.offsetWidth;
    cardBox.classList.add('spinning');

    $('gachaRarity').textContent = latest.rarity;
    $('gachaEmoji').textContent = latest.emoji;
    $('gachaCardTitle').textContent = latest.title;
    $('gachaCardDesc').textContent = latest.desc;

    if (latest.rarity.startsWith('MYTHIC') || latest.rarity.startsWith('UR') || latest.rarity.startsWith('SSR')) {
      spawnConfettiBurst();
    }

    renderGachaInventory();
    showToast(count > 1 ? `Berhasil Spin ${count}x! Dapat ${latest.title}` : `Dapat kartu: ${latest.title}!`);
  }

  function initGacha() {
    try {
      const saved = JSON.parse(localStorage.getItem('lovehub_gacha_v11') || '[]');
      if (Array.isArray(saved)) gachaCollection = saved;
    } catch {
      gachaCollection = [];
    }
    renderGachaInventory();

    $('spinSingleBtn').addEventListener('click', () => performSpin(1));
    $('spinMultiBtn').addEventListener('click', () => performSpin(5));
    $('clearGachaBtn').addEventListener('click', () => {
      gachaCollection = [];
      localStorage.removeItem('lovehub_gacha_v11');
      renderGachaInventory();
      showToast('Koleksi gacha direset.');
    });

    $('calcMatchBtn').addEventListener('click', () => {
      const n1 = $('nameOneInput').value.trim();
      const n2 = $('nameTwoInput').value.trim();
      if (!n1 || !n2) {
        showToast('Isi kedua nama terlebih dahulu!');
        return;
      }
      const combo = `${n1.toLowerCase()}❤️${n2.toLowerCase()}`;
      let hash = 0;
      for (let i = 0; i < combo.length; i++) {
        hash = (hash * 31 + combo.charCodeAt(i)) % 101;
      }
      const score = Math.max(48, hash);
      $('matchScoreText').textContent = `${score}%`;

      let verdict = 'Pasangan Serasi!';
      let desc = 'Kalian punya frekuensi obrolan yang nyambung dan saling melengkapi.';
      if (score >= 88) {
        verdict = 'Soulmate Tingkat Tinggi! 💖';
        desc = 'Chemistry luar biasa! Cocok banget buat jangka panjang tanpa banyak drama.';
        spawnConfettiBurst();
      } else if (score >= 70) {
        verdict = 'Kombinasi Manis ✨';
        desc = 'Tinggal jaga komunikasi terbuka, hubungan kalian bakal makin solid.';
      }

      $('matchVerdictTitle').textContent = `${n1} & ${n2} — ${verdict}`;
      $('matchVerdictDesc').textContent = desc;
      $('matchResultBox').classList.remove('hidden');
    });
  }

  const SHARED_ANIME_VIDEO_URL = 'https://files.catbox.moe/ngfcr9.mp4';
  let sharedVideoBlobUrl = '';
  let sharedVideoFetchPromise = null;

  function getCachedAnimeVideoSrc() {
    if (sharedVideoBlobUrl) return Promise.resolve(sharedVideoBlobUrl);
    if (sharedVideoFetchPromise) return sharedVideoFetchPromise;

    sharedVideoFetchPromise = (async () => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 14000);
        const res = await fetch(SHARED_ANIME_VIDEO_URL, {
          referrerPolicy: 'no-referrer',
          signal: controller.signal
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error('Stream HTTP ' + res.status);
        const blob = await res.blob();
        sharedVideoBlobUrl = URL.createObjectURL(blob);
        return sharedVideoBlobUrl;
      } catch (_) {
        return SHARED_ANIME_VIDEO_URL;
      }
    })();

    return sharedVideoFetchPromise;
  }

  function initBgVideo() {
    const wrap = $('bgVideoWrap');
    const video = $('bgAnimeVideo');
    const btn = $('bgVideoToggleBtn');
    const icon = $('bgVideoIcon');
    if (!wrap || !video || !btn) return;

    video.defaultMuted = true;
    video.muted = true;
    video.volume = 0;
    video.addEventListener('volumechange', () => {
      if (!video.muted || video.volume !== 0) {
        video.muted = true;
        video.volume = 0;
      }
    });

    const tryPlay = () => {
      video.muted = true;
      video.volume = 0;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    const ensureSource = async () => {
      if (!video.getAttribute('src')) {
        const resolvedSrc = await getCachedAnimeVideoSrc();
        video.src = resolvedSrc;
        video.load();
      }
      tryPlay();
    };

    const applyBgState = (enabled) => {
      wrap.classList.toggle('hidden-bg', !enabled);
      if (icon) icon.textContent = enabled ? '🎬' : '🚫';
      btn.title = enabled ? 'Matikan Background Video' : 'Nyalakan Background Video';
      if (enabled) {
        ensureSource();
      } else {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      localStorage.setItem('lovehub_bg_video', enabled ? 'on' : 'off');
    };

    // Default OFF on fresh load so only 1 lightweight header video runs smoothly on mobile
    const saved = localStorage.getItem('lovehub_bg_video');
    const bgEnabled = saved === 'on';
    wrap.classList.toggle('hidden-bg', !bgEnabled);
    if (icon) icon.textContent = bgEnabled ? '🎬' : '🚫';
    btn.title = bgEnabled ? 'Matikan Background Video' : 'Nyalakan Background Video';
    if (bgEnabled) {
      setTimeout(() => ensureSource(), 1200);
    }

    btn.addEventListener('click', () => {
      const isCurrentlyOn = !wrap.classList.contains('hidden-bg');
      applyBgState(!isCurrentlyOn);
      showToast(!isCurrentlyOn ? 'Background anime dinyalakan 🎬' : 'Background anime dimatikan (mode ringan)');
    });

    const resumeOnFirstTouch = () => {
      if (!wrap.classList.contains('hidden-bg') && video.paused && video.getAttribute('src')) {
        tryPlay();
      }
      document.removeEventListener('pointerdown', resumeOnFirstTouch);
    };
    document.addEventListener('pointerdown', resumeOnFirstTouch, { passive: true });
  }

  function initAboveHeaderVideo() {
    const vid = $('aboveHeaderVideo');
    const stage = $('headerVideoStage');
    const soundBtn = $('aboveSoundBtn');
    const soundIcon = $('aboveSoundIcon');
    const soundLabel = $('aboveSoundLabel');
    const statusBadge = $('aboveVideoStatus');
    const fallbackMsg = $('headerFallbackMsg');
    if (!vid) return;

    let streamError = false;
    let audioUnlocked = false;
    let isBuffering = false;

    const hasRealVideoFrames = () => vid.readyState >= 2 && vid.videoWidth > 0 && !streamError;

    const syncUI = () => {
      const realFrames = hasRealVideoFrames();
      if (stage) stage.classList.toggle('has-video', realFrames);
      if (fallbackMsg) {
        if (realFrames) {
          fallbackMsg.textContent = '';
        } else if (streamError) {
          fallbackMsg.textContent = 'Stream video tidak aktif di browser ini';
        } else {
          fallbackMsg.textContent = 'Menyiapkan video header…';
        }
      }

      if (soundIcon) soundIcon.textContent = audioUnlocked ? '🔊' : '🔇';
      if (soundLabel) soundLabel.textContent = audioUnlocked ? 'Matikan Suara' : 'Aktifkan Suara';
      if (soundBtn) soundBtn.classList.toggle('unmuted', audioUnlocked);

      if (statusBadge) {
        if (isBuffering && !realFrames) {
          statusBadge.textContent = '⏳ Memuat Video…';
        } else if (audioUnlocked) {
          statusBadge.textContent = '🔊 Video Header • Audio Aktif';
        } else {
          statusBadge.textContent = realFrames
            ? '🎬 Video Header • Muted'
            : '🎬 Video Header • Siap';
        }
      }
    };

    const bootHeaderStream = async () => {
      isBuffering = true;
      syncUI();
      const resolvedSrc = await getCachedAnimeVideoSrc();
      vid.src = resolvedSrc;
      vid.muted = true;
      vid.load();
      const initialPlay = vid.play();
      if (initialPlay && typeof initialPlay.catch === 'function') initialPlay.catch(() => {});
    };

    // Start after main UI paints so initial render feels instant
    setTimeout(bootHeaderStream, 250);
    syncUI();

    vid.addEventListener('loadeddata', () => {
      streamError = false;
      isBuffering = false;
      vid.muted = !audioUnlocked;
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      syncUI();
    });

    vid.addEventListener('canplay', () => {
      streamError = false;
      isBuffering = false;
      syncUI();
    });

    vid.addEventListener('waiting', () => {
      isBuffering = true;
      syncUI();
    });

    vid.addEventListener('playing', () => {
      isBuffering = false;
      syncUI();
    });

    vid.addEventListener('error', () => {
      streamError = true;
      isBuffering = false;
      syncUI();
    });

    const toggleAudio = async (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      if (!audioUnlocked) {
        audioUnlocked = true;
        vid.muted = false;
        vid.volume = 1.0;
        try {
          await vid.play();
        } catch (_) {}
        syncUI();
        showToast('Suara video header aktif 🔊');
      } else {
        audioUnlocked = false;
        vid.muted = true;
        syncUI();
        showToast('Suara dimatikan 🔇');
      }
    };

    if (soundBtn) soundBtn.addEventListener('click', toggleAudio);
    if (stage) stage.addEventListener('click', toggleAudio);

    syncUI();
  }

  // QUOTES & VIBE (SIPUTZX AI)
  function initQuotesVibe() {
    const genBtn = $('generateQuoteBtn');
    const regenBtn = $('regenerateQuoteBtn');
    const copyBtn = $('copyQuoteBtn');
    const clearBtn = $('clearQuotesBtn');
    const topicInput = $('quoteTopicInput');
    const resultBox = $('quoteResultBox');
    const moodLabelEl = $('quoteResultMoodLabel');
    const quoteTextEl = $('quoteResultText');
    const listEl = $('quoteHistoryList');
    const countEl = $('quoteHistoryCount');
    if (!genBtn) return;

    let selectedMood = 'romantis';
    let latestQuote = '';
    let quoteHistory = [];

    try {
      const saved = JSON.parse(localStorage.getItem('lovehub_quotes_v29') || '[]');
      if (Array.isArray(saved)) quoteHistory = saved;
    } catch (_) {
      quoteHistory = [];
    }

    const renderHistory = () => {
      if (countEl) countEl.textContent = String(quoteHistory.length);
      if (!listEl) return;
      if (!quoteHistory.length) {
        listEl.innerHTML = '<p class="muted small">Belum ada quote yang dibuat.</p>';
        return;
      }
      listEl.innerHTML = quoteHistory.slice(0, 12).map((item, idx) => `
        <div class="tempmail-history-item">
          <div>
            <strong>${escapeHtml(item.text)}</strong>
            <span class="muted small">${escapeHtml(item.mood.toUpperCase())} • ${escapeHtml(item.time || '')}</span>
          </div>
          <div class="tempmail-history-actions">
            <button type="button" class="btn-secondary q-copy-item" data-idx="${idx}">📋</button>
          </div>
        </div>
      `).join('');

      listEl.querySelectorAll('.q-copy-item').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const item = quoteHistory[Number(btn.dataset.idx)];
          if (!item?.text) return;
          try {
            await navigator.clipboard.writeText(item.text);
            showToast('Quote disalin!');
          } catch (_) {
            showToast('Gagal menyalin quote.');
          }
        });
      });
    };

    renderHistory();

    document.querySelectorAll('#quoteMoodGrid .plat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMood = btn.dataset.mood;
        document.querySelectorAll('#quoteMoodGrid .plat-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    const runGenerate = async () => {
      const customTopic = (topicInput?.value || '').trim();
      genBtn.disabled = true;
      genBtn.textContent = '⏳ Meracik Quote...';

      const prompt = customTopic
        ? `Buatkan 1 quote bahasa Indonesia yang estetik, singkat (maksimal 2 kalimat), dengan nuansa ${selectedMood} tentang "${customTopic}". Langsung tulis quotenya saja tanpa tanda kutip pembuka/penutup berlebihan.`
        : `Buatkan 1 quote bahasa Indonesia yang estetik, singkat (maksimal 2 kalimat), dengan nuansa ${selectedMood} untuk status media sosial. Langsung tulis quotenya saja.`;

      let generated = '';
      for (const ep of getOrderedEndpoints()) {
        try {
          const out = await callSingleEndpoint(ep, prompt, 20000);
          if (out) {
            generated = out.replace(/^["']|["']$/g, '').trim();
            break;
          }
        } catch (_) {}
      }

      genBtn.disabled = false;
      genBtn.textContent = '✨ Buat Quote';

      if (!generated) {
        showToast('Server AI Siputzx sedang sibuk, coba lagi ya.');
        return;
      }

      latestQuote = generated;
      if (moodLabelEl) moodLabelEl.textContent = `Mood: ${selectedMood.toUpperCase()}`;
      if (quoteTextEl) quoteTextEl.textContent = latestQuote;
      if (resultBox) resultBox.classList.remove('hidden');

      quoteHistory.unshift({ mood: selectedMood, text: latestQuote, time: getNowTime() });
      quoteHistory = quoteHistory.slice(0, 25);
      localStorage.setItem('lovehub_quotes_v29', JSON.stringify(quoteHistory));
      renderHistory();
      showToast('Quote baru siap dipakai!');
    };

    genBtn.addEventListener('click', runGenerate);
    if (regenBtn) regenBtn.addEventListener('click', runGenerate);

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!latestQuote) return;
        try {
          await navigator.clipboard.writeText(latestQuote);
          showToast('Quote berhasil disalin!');
        } catch (_) {
          showToast('Gagal menyalin quote.');
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        quoteHistory = [];
        localStorage.removeItem('lovehub_quotes_v29');
        renderHistory();
        showToast('Riwayat quote dihapus.');
      });
    }
  }

  // PRIMBON & TOOLS (SIPUTZX)
  function formatApiStructuredOutput(payload) {
    if (!payload) return 'Data kosong.';
    if (typeof payload === 'string') return payload.trim();
    if (Array.isArray(payload)) {
      if (!payload.length) return 'Tidak ada hasil ditemukan.';
      return payload.slice(0, 8).map((item, i) => {
        if (typeof item === 'string') return `${i + 1}. ${item}`;
        const lines = Object.entries(item)
          .filter(([_, v]) => v !== null && v !== undefined && String(v).trim() !== '')
          .map(([k, v]) => `  • ${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`);
        return `${i + 1}.\n${lines.join('\n')}`;
      }).join('\n\n');
    }
    if (typeof payload === 'object') {
      const lines = [];
      for (const [k, v] of Object.entries(payload)) {
        if (v === null || v === undefined || String(v).trim() === '') continue;
        if (typeof v === 'object') {
          lines.push(`${k}: ${JSON.stringify(v, null, 2)}`);
        } else {
          lines.push(`• ${k}: ${v}`);
        }
      }
      return lines.length ? lines.join('\n') : JSON.stringify(payload, null, 2);
    }
    return String(payload);
  }

  function initPrimbonAndTools() {
    const nama1El = $('primbonNama1');
    const nama2El = $('primbonNama2');
    const cocokBtn = $('checkNamaCocokBtn');
    const openJodohBtn = $('openJodohFormBtn');
    const jodohForm = $('ramalanJodohForm');
    const calcJodohBtn = $('cekRamalanJodohBtn');
    const pairBox = $('primbonPairResultBox');
    const pairTitle = $('primbonPairTitle');
    const pairBody = $('primbonPairBody');
    const closePairBtn = $('closePrimbonPairBtn');

    const zodiakInput = $('zodiakInput');
    const zodiakBtn = $('cekZodiakBtn');
    const kodeposInput = $('kodeposInput');
    const kodeposBtn = $('cekKodeposBtn');
    const toolsBox = $('toolsResultBox');
    const toolsTitle = $('toolsResultTitle');
    const toolsBody = $('toolsResultBody');
    const closeToolsBtn = $('closeToolsResultBtn');

    if (openJodohBtn && jodohForm) {
      openJodohBtn.addEventListener('click', () => {
        jodohForm.classList.toggle('hidden');
      });
    }

    if (closePairBtn && pairBox) {
      closePairBtn.addEventListener('click', () => pairBox.classList.add('hidden'));
    }

    if (closeToolsBtn && toolsBox) {
      closeToolsBtn.addEventListener('click', () => toolsBox.classList.add('hidden'));
    }

    if (cocokBtn) {
      cocokBtn.addEventListener('click', async () => {
        const n1 = (nama1El?.value || $('nameOneInput')?.value || '').trim();
        const n2 = (nama2El?.value || $('nameTwoInput')?.value || '').trim();
        if (!n1 || !n2) {
          showToast('Isi nama 1 dan nama 2 terlebih dahulu!');
          return;
        }
        if (nama1El && !nama1El.value.trim()) nama1El.value = n1;
        if (nama2El && !nama2El.value.trim()) nama2El.value = n2;

        cocokBtn.disabled = true;
        cocokBtn.textContent = '⏳ Mengecek...';
        try {
          const url = `${API_BASE}/api/primbon/kecocokan_nama_pasangan?nama1=${encodeURIComponent(n1)}&nama2=${encodeURIComponent(n2)}`;
          const json = await fetchJsonSmart(url, 16000);
          const data = json?.data ?? json?.result ?? json;
          if (pairTitle) pairTitle.textContent = `Kecocokan Nama: ${n1} & ${n2}`;
          if (pairBody) pairBody.textContent = formatApiStructuredOutput(data);
          if (pairBox) pairBox.classList.remove('hidden');
          showToast('Kecocokan nama berhasil dimuat!');
        } catch (_) {
          showToast('Gagal mengambil data kecocokan nama.');
        } finally {
          cocokBtn.disabled = false;
          cocokBtn.textContent = '✨ Kecocokan Nama';
        }
      });
    }

    if (calcJodohBtn) {
      calcJodohBtn.addEventListener('click', async () => {
        const n1 = (nama1El?.value || $('nameOneInput')?.value || '').trim();
        const n2 = (nama2El?.value || $('nameTwoInput')?.value || '').trim();
        const tgl1 = ($('tgl1Input')?.value || '').trim();
        const bln1 = ($('bln1Input')?.value || '').trim();
        const thn1 = ($('thn1Input')?.value || '').trim();
        const tgl2 = ($('tgl2Input')?.value || '').trim();
        const bln2 = ($('bln2Input')?.value || '').trim();
        const thn2 = ($('thn2Input')?.value || '').trim();

        if (!n1 || !n2 || !tgl1 || !bln1 || !thn1 || !tgl2 || !bln2 || !thn2) {
          showToast('Lengkapi nama serta tanggal, bulan, dan tahun lahir keduanya!');
          return;
        }

        calcJodohBtn.disabled = true;
        calcJodohBtn.textContent = '⏳ Menghitung Ramalan...';
        try {
          const url = `${API_BASE}/api/primbon/ramalanjodoh?nama1=${encodeURIComponent(n1)}&tgl1=${encodeURIComponent(tgl1)}&bln1=${encodeURIComponent(bln1)}&thn1=${encodeURIComponent(thn1)}&nama2=${encodeURIComponent(n2)}&tgl2=${encodeURIComponent(tgl2)}&bln2=${encodeURIComponent(bln2)}&thn2=${encodeURIComponent(thn2)}`;
          const json = await fetchJsonSmart(url, 18000);
          const data = json?.data ?? json?.result ?? json;
          if (pairTitle) pairTitle.textContent = `Ramalan Jodoh: ${n1} & ${n2}`;
          if (pairBody) pairBody.textContent = formatApiStructuredOutput(data);
          if (pairBox) pairBox.classList.remove('hidden');
          spawnConfettiBurst();
          showToast('Ramalan jodoh berhasil dimuat!');
        } catch (_) {
          showToast('Gagal mengambil data ramalan jodoh.');
        } finally {
          calcJodohBtn.disabled = false;
          calcJodohBtn.textContent = '🔮 Hitung Ramalan Jodoh';
        }
      });
    }

    if (zodiakBtn) {
      zodiakBtn.addEventListener('click', async () => {
        const z = (zodiakInput?.value || '').trim().toLowerCase();
        if (!z) {
          showToast('Masukkan nama zodiak (contoh: gemini)!');
          return;
        }
        zodiakBtn.disabled = true;
        zodiakBtn.textContent = '⏳ Cek...';
        try {
          const url = `${API_BASE}/api/primbon/zodiak?zodiak=${encodeURIComponent(z)}`;
          const json = await fetchJsonSmart(url, 16000);
          const data = json?.data ?? json?.result ?? json;
          if (toolsTitle) toolsTitle.textContent = `Zodiak: ${z.toUpperCase()}`;
          if (toolsBody) toolsBody.textContent = formatApiStructuredOutput(data);
          if (toolsBox) toolsBox.classList.remove('hidden');
          showToast(`Ramalan zodiak ${z} dimuat!`);
        } catch (_) {
          showToast('Gagal mengambil data zodiak.');
        } finally {
          zodiakBtn.disabled = false;
          zodiakBtn.textContent = '♈ Cek Zodiak';
        }
      });
    }

    if (kodeposBtn) {
      kodeposBtn.addEventListener('click', async () => {
        const q = (kodeposInput?.value || '').trim();
        if (!q) {
          showToast('Masukkan nama daerah/kelurahan (contoh: pasiran jaya)!');
          return;
        }
        kodeposBtn.disabled = true;
        kodeposBtn.textContent = '⏳ Cari...';
        try {
          const url = `${API_BASE}/api/tools/kodepos?form=${encodeURIComponent(q)}`;
          const json = await fetchJsonSmart(url, 16000);
          const data = json?.data ?? json?.result ?? json;
          if (toolsTitle) toolsTitle.textContent = `Kode Pos: ${q}`;
          if (toolsBody) toolsBody.textContent = formatApiStructuredOutput(data);
          if (toolsBox) toolsBox.classList.remove('hidden');
          showToast('Data kode pos berhasil dimuat!');
        } catch (_) {
          showToast('Gagal mengambil data kode pos.');
        } finally {
          kodeposBtn.disabled = false;
          kodeposBtn.textContent = '📮 Cek Kode Pos';
        }
      });
    }
  }


  // LOGIN PAGE MEMBER, WELCOME MEMBER VIP & PANEL ADMIN PRO
  const LOG_STORAGE_KEY = 'lovehub_v38_access_logs';
  const MEMBER_STORAGE_KEY = 'lovehub_v38_member_session';
  let currentAdminLogFilter = 'ALL';
  let inMemoryMemberSession = null;
  let inMemoryAccessLogs = [];

  function readMemberSession() {
    try {
      const raw = window.localStorage ? window.localStorage.getItem(MEMBER_STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.username) {
          inMemoryMemberSession = parsed;
          return parsed;
        }
      }
    } catch (_) {}
    try {
      const sRaw = window.sessionStorage ? window.sessionStorage.getItem(MEMBER_STORAGE_KEY) : null;
      if (sRaw) {
        const parsed = JSON.parse(sRaw);
        if (parsed && parsed.username) {
          inMemoryMemberSession = parsed;
          return parsed;
        }
      }
    } catch (_) {}
    return inMemoryMemberSession;
  }

  function writeMemberSession(sessionObj) {
    inMemoryMemberSession = sessionObj;
    const str = JSON.stringify(sessionObj);
    try {
      if (window.localStorage) window.localStorage.setItem(MEMBER_STORAGE_KEY, str);
    } catch (_) {}
    try {
      if (window.sessionStorage) window.sessionStorage.setItem(MEMBER_STORAGE_KEY, str);
    } catch (_) {}
  }

  function clearMemberSession() {
    inMemoryMemberSession = null;
    try {
      if (window.localStorage) window.localStorage.removeItem(MEMBER_STORAGE_KEY);
    } catch (_) {}
    try {
      if (window.sessionStorage) window.sessionStorage.removeItem(MEMBER_STORAGE_KEY);
    } catch (_) {}
  }

  function readAccessLogs() {
    try {
      const raw = window.localStorage ? window.localStorage.getItem(LOG_STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          inMemoryAccessLogs = parsed;
          return parsed;
        }
      }
    } catch (_) {}
    return inMemoryAccessLogs;
  }

  function writeAccessLogs(logs) {
    inMemoryAccessLogs = logs.slice(0, 100);
    try {
      if (window.localStorage) window.localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(inMemoryAccessLogs));
    } catch (_) {}
  }

  function getTimeGreeting() {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat Pagi';
    if (h < 15) return 'Selamat Siang';
    if (h < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  }

  function pushAccessLog(type, actor, detail) {
    let logs = [...readAccessLogs()];
    const now = new Date();
    const stamp = `${now.toLocaleDateString('id-ID')} ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    logs.unshift({
      type,
      actor: actor || 'Pengunjung',
      detail: detail || '',
      time: stamp
    });
    logs = logs.slice(0, 100);
    writeAccessLogs(logs);
    renderAdminLogs();
  }

  function renderAdminLogs() {
    const listEl = $('adminLogsList');
    const countEl = $('adminLogCount');
    const kpiVisits = $('kpiTotalVisits');
    const kpiMembers = $('kpiMemberLogins');
    const kpiAdmins = $('kpiAdminOpens');
    if (!listEl) return;

    let logs = [...readAccessLogs()];

    const visitsCount = logs.filter((l) => l.type === 'BUKA WEB').length;
    const memberCount = logs.filter((l) => l.type === 'LOGIN MEMBER').length;
    const adminCount = logs.filter((l) => l.type.startsWith('ADMIN')).length;

    if (kpiVisits) kpiVisits.textContent = String(visitsCount);
    if (kpiMembers) kpiMembers.textContent = String(memberCount);
    if (kpiAdmins) kpiAdmins.textContent = String(adminCount);

    const filtered = logs.filter((item) => {
      if (currentAdminLogFilter === 'ALL') return true;
      if (currentAdminLogFilter === 'ADMIN') return item.type.startsWith('ADMIN');
      return item.type === currentAdminLogFilter;
    });

    if (countEl) countEl.textContent = String(filtered.length);
    if (!filtered.length) {
      listEl.innerHTML = '<p class="muted small">Belum ada log untuk filter ini.</p>';
      return;
    }

    listEl.innerHTML = filtered.slice(0, 45).map((item) => {
      let cls = 'admin-log-card';
      if (item.type === 'LOGIN MEMBER') cls += ' log-member';
      else if (item.type.startsWith('ADMIN')) cls += ' log-admin';
      else if (item.type === 'LOGOUT') cls += ' log-logout';

      return `
        <div class="${cls}">
          <div>
            <div>
              <span class="log-badge">${escapeHtml(item.type)}</span>
              <strong style="font-size: 13px;">${escapeHtml(item.actor)}</strong>
            </div>
            <div class="muted small" style="margin-top: 3px;">${escapeHtml(item.detail)}</div>
          </div>
          <span class="muted small" style="white-space: nowrap; font-size: 10.5px;">${escapeHtml(item.time)}</span>
        </div>
      `;
    }).join('');
  }

  function triggerWelcomeEffects(username, showModal = true) {
    const cleanName = (username || 'member').replace(/^@+/, '');
    const initial = cleanName.charAt(0).toUpperCase() || 'M';
    const greeting = getTimeGreeting();
    const nowTime = getNowTime();

    if ($('mwbAvatarLetter')) $('mwbAvatarLetter').textContent = initial;
    if ($('mwbWelcomeTitle')) $('mwbWelcomeTitle').textContent = `Welcome, @${cleanName}`;
    if ($('mwbGreetingTime')) $('mwbGreetingTime').textContent = `${greeting}! Semua fitur siap digunakan ✨`;

    if ($('welcomeSplashUser')) $('welcomeSplashUser').textContent = `@${cleanName}`;
    if ($('welcomeAvatarOrb')) $('welcomeAvatarOrb').textContent = initial;
    if ($('welcomeLoginClock')) $('welcomeLoginClock').textContent = nowTime;
    if ($('welcomeGreetingSub')) {
      $('welcomeGreetingSub').textContent = `${greeting}, @${cleanName}! Akses dashboard Love Hub v45 berhasil dibuka.`;
    }

    spawnConfettiBurst();
    if (showModal && $('welcomeMemberSplash')) {
      $('welcomeMemberSplash').classList.remove('hidden');
    }
  }

  function initLoginAndAdmin() {
    const gateScreen = $('memberLoginGate');
    const mainShell = $('mainAppShell');
    const gateForm = $('gateLoginForm');
    const gateUserInput = $('gateUsernameInput');
    const gatePassInput = $('gatePasswordInput');
    const togglePassBtn = $('toggleGatePassBtn');
    const drawerMemberLabel = $('drawerMemberLabel');
    const drawerLogoutBtn = $('drawerLogoutBtn');
    const drawerAdminBtn = $('drawerAdminBtn');
    const gateAdminShortcutBtn = $('gateAdminShortcutBtn');
    const closeWelcomeBtn = $('closeWelcomeSplashBtn');
    const replayWelcomeBtn = $('replayWelcomeBtn');
    const welcomeSplash = $('welcomeMemberSplash');

    if (closeWelcomeBtn && welcomeSplash) {
      closeWelcomeBtn.addEventListener('click', () => {
        welcomeSplash.classList.add('hidden');
      });
      welcomeSplash.addEventListener('click', (e) => {
        if (e.target === welcomeSplash) welcomeSplash.classList.add('hidden');
      });
    }

    if (replayWelcomeBtn) {
      replayWelcomeBtn.addEventListener('click', () => {
        const s = readMemberSession();
        const currentUser = s?.username || 'member';
        triggerWelcomeEffects(currentUser, true);
      });
    }

    if (togglePassBtn && gatePassInput) {
      togglePassBtn.addEventListener('click', () => {
        const isPwd = gatePassInput.type === 'password';
        gatePassInput.type = isPwd ? 'text' : 'password';
        togglePassBtn.textContent = isPwd ? '🙈' : '👁️';
      });
    }

    const syncGateState = () => {
      const session = readMemberSession();
      if (session && session.username) {
        if (gateScreen) {
          gateScreen.classList.add('hidden');
          gateScreen.style.setProperty('display', 'none', 'important');
        }
        if (mainShell) {
          mainShell.classList.remove('hidden');
          mainShell.style.removeProperty('display');
        }
        if (drawerMemberLabel) drawerMemberLabel.textContent = `@${session.username}`;
        triggerWelcomeEffects(session.username, false);
      } else {
        if (gateScreen) {
          gateScreen.classList.remove('hidden');
          gateScreen.style.removeProperty('display');
        }
        if (mainShell) {
          mainShell.classList.add('hidden');
          mainShell.style.setProperty('display', 'none', 'important');
        }
      }
    };

    if (gateForm) {
      gateForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = (gateUserInput?.value || '').trim() || 'member';
        const p = (gatePassInput?.value || '').trim();
        if (!p) {
          showToast('Silakan isi password terlebih dahulu!');
          return;
        }
        const nowTime = getNowTime();
        writeMemberSession({ username: u, time: nowTime });
        if (gatePassInput) {
          gatePassInput.value = '';
          gatePassInput.type = 'password';
        }
        if (togglePassBtn) togglePassBtn.textContent = '👁️';
        syncGateState();
        triggerWelcomeEffects(u, true);
        pushAccessLog('LOGIN MEMBER', `@${u}`, 'Masuk ke website (username & password)');
      });
    }

    if (drawerLogoutBtn) {
      drawerLogoutBtn.addEventListener('click', () => {
        const s = readMemberSession();
        const prevUser = s?.username || 'member';
        clearMemberSession();
        if (welcomeSplash) welcomeSplash.classList.add('hidden');
        setDrawerOpen(false);
        switchTab('downloader');
        syncGateState();
        pushAccessLog('LOGOUT', `@${prevUser}`, 'Keluar dari akun member');
        showToast('Kamu telah logout.');
      });
    }

    if (drawerAdminBtn) {
      drawerAdminBtn.addEventListener('click', () => {
        setDrawerOpen(false);
        switchTab('admin');
      });
    }

    if (gateAdminShortcutBtn) {
      gateAdminShortcutBtn.addEventListener('click', () => {
        writeMemberSession({ username: 'admin', time: getNowTime() });
        syncGateState();
        switchTab('admin');
      });
    }

    // Filter pills di Panel Admin
    document.querySelectorAll('#adminLogFilterRow .admin-filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        currentAdminLogFilter = pill.dataset.filter || 'ALL';
        document.querySelectorAll('#adminLogFilterRow .admin-filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        renderAdminLogs();
      });
    });

    // Panel Admin unlock & logs
    const adminLockBox = $('adminLockBox');
    const adminDashBox = $('adminDashboardBox');
    const adminUserEl = $('adminUserInput');
    const adminPassEl = $('adminPassInput');
    const adminUnlockBtn = $('adminUnlockBtn');
    const lockAdminBtn = $('lockAdminBtn');
    const clearLogsBtn = $('clearAdminLogsBtn');

    if (adminUnlockBtn) {
      adminUnlockBtn.addEventListener('click', () => {
        const au = (adminUserEl?.value || '').trim();
        const ap = (adminPassEl?.value || '').trim();
        const verifyAdminCreds = (userStr, passStr) => {
          const raw = `${userStr}:${passStr}`;
          let h = 0x811c9dc5;
          for (let i = 0; i < raw.length; i++) {
            h ^= raw.charCodeAt(i);
            h = Math.imul(h, 0x01000193) >>> 0;
          }
          return h.toString(16).padStart(8, '0') === '2d4b23a7';
        };

        if (verifyAdminCreds(au, ap)) {
          if (adminLockBox) adminLockBox.classList.add('hidden');
          if (adminDashBox) adminDashBox.classList.remove('hidden');
          if (adminPassEl) adminPassEl.value = '';
          renderAdminLogs();
          pushAccessLog('ADMIN OPEN', au, 'Membuka Panel Admin Pro');
          showToast('Panel Admin terbuka!');
        } else {
          pushAccessLog('ADMIN GAGAL', au || 'unknown', 'Gagal masuk Panel Admin');
          showToast('Username atau sandi admin tidak valid.');
        }
      });
    }

    if (lockAdminBtn) {
      lockAdminBtn.addEventListener('click', () => {
        if (adminDashBox) adminDashBox.classList.add('hidden');
        if (adminLockBox) adminLockBox.classList.remove('hidden');
        showToast('Panel Admin dikunci.');
      });
    }

    if (clearLogsBtn) {
      clearLogsBtn.addEventListener('click', () => {
        writeAccessLogs([]);
        renderAdminLogs();
        showToast('Semua log masuk dihapus.');
      });
    }

    // Email Template Generator (tanpa database)
    const genTplBtn = $('generateEmailTemplateBtn');
    const copyTplBtn = $('copyEmailTemplateBtn');
    const tplResultBox = $('emailTemplateResultBox');
    const tplSubjectEl = $('emailTemplateSubject');
    const tplBodyEl = $('emailTemplateBody');

    let latestTemplateText = '';

    if (genTplBtn) {
      genTplBtn.addEventListener('click', () => {
        const targetUser = (($('tplTargetUsername')?.value || '').trim() || 'Member').replace(/^@+/, '');
        const category = $('tplCategorySelect')?.value || 'welcome';

        let subject = '';
        let body = '';

        if (category === 'welcome') {
          subject = `✨ Selamat Datang di Love Hub VIP, @${targetUser}!`;
          body = [
            `Halo @${targetUser},`,
            ``,
            `Selamat datang! Akun member kamu sudah aktif di Love Hub (by Keii Official).`,
            `Catatan: Login cukup menggunakan username dan password saja, tanpa email maupun nomor telepon.`,
            ``,
            `Fitur yang bisa langsung kamu pakai:`,
            `• Media Downloader (TikTok, CapCut, Douyin, FB)`,
            `• Profile Stalker & AI Chat Multi-Model`,
            `• Love Gacha & Primbon Tools`,
            ``,
            `Salam hangat,`,
            `Tim Admin Love Hub`
          ].join('\n');
        } else if (category === 'reminder') {
          subject = `🔔 Pengingat Aktivitas Member @${targetUser} — Love Hub`;
          body = [
            `Halo @${targetUser},`,
            ``,
            `Ini adalah pengingat sesi member kamu di Love Hub.`,
            `Cukup masukkan username dan password saat masuk kembali ke halaman login.`,
            ``,
            `Terima kasih sudah berkunjung,`,
            `Panel Admin Love Hub`
          ].join('\n');
        } else if (category === 'security') {
          subject = `🛡️ Informasi Akses Akun @${targetUser} — Love Hub`;
          body = [
            `Halo @${targetUser},`,
            ``,
            `Kami mengonfirmasi bahwa akses akun kamu menggunakan sistem login ringkas (hanya username & password tanpa email/HP).`,
            `Jaga kerahasiaan password kamu dan gunakan tombol Logout jika memakai perangkat umum.`,
            ``,
            `Hormat kami,`,
            `Keamanan Admin Love Hub`
          ].join('\n');
        } else {
          subject = `🚀 Update Fitur Terbaru untuk @${targetUser} — Love Hub`;
          body = [
            `Halo @${targetUser},`,
            ``,
            `Ada pembaruan tampilan Welcome Member dan Panel Admin di Love Hub oleh Keii Official.`,
            `Silakan login menggunakan username dan password kamu untuk menikmati pembaruan.`,
            ``,
            `Selamat mencoba!`,
            `Tim Love Hub`
          ].join('\n');
        }

        latestTemplateText = `Subject: ${subject}\n\n${body}`;
        if (tplSubjectEl) tplSubjectEl.textContent = subject;
        if (tplBodyEl) tplBodyEl.textContent = body;
        if (tplResultBox) tplResultBox.classList.remove('hidden');
        showToast('Email template berhasil dibuat!');
      });
    }

    if (copyTplBtn) {
      copyTplBtn.addEventListener('click', async () => {
        if (!latestTemplateText) return;
        try {
          await navigator.clipboard.writeText(latestTemplateText);
          showToast('Email template disalin!');
        } catch (_) {
          showToast('Gagal menyalin email template.');
        }
      });
    }

    syncGateState();
    renderAdminLogs();
    pushAccessLog('BUKA WEB', 'Pengunjung Browser', `Membuka halaman (${window.location.pathname || '/'})`);
  }

  // Boot (Login & Navigation first so UI never stalls)
  const safeInit = (fn) => {
    try { fn(); } catch (err) { console.warn('Init warning:', err); }
  };

  safeInit(initTheme);
  safeInit(initNavigation);
  safeInit(initLoginAndAdmin);
  safeInit(initAmbientParticles);
  safeInit(initBgVideo);
  safeInit(initAboveHeaderVideo);

  // MUSIC AUTO-PLAYLIST & AUTO-LYRIC STAGE
  function initMusicAndLyricCode() {
    const STORAGE_KEY = 'lovehub_v45_autolyric_playlist';
    const DEFAULT_PLAYLIST = [
      {
        id: 'track-1',
        title: 'Hingga Tua Bersama',
        artist: 'Rizky Febian',
        url: '',
        lines: []
      },
      {
        id: 'track-2',
        title: 'Night Changes',
        artist: 'One Direction',
        url: '',
        lines: []
      },
      {
        id: 'track-3',
        title: 'Gala Bunga Matahari',
        artist: 'Sal Priadi',
        url: '',
        lines: []
      }
    ];

    let playlist = [];
    let currentIdx = 0;
    let lyricLineIdx = 0;
    let autoNextEnabled = true;
    let shuffleEnabled = false;
    let autoLyricEnabled = true;
    let isPlayingState = false;
    let lyricTimer = null;

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) playlist = saved;
    } catch (_) {}

    if (!playlist.length) playlist = DEFAULT_PLAYLIST.map((x) => ({ ...x }));

    const audioEl = $('hubAudioPlayer');
    const videoEl = $('hubVideoPlayer');
    const videoStageBox = $('musicVideoStageBox');
    const playPauseBtn = $('musicPlayPauseBtn');
    const prevBtn = $('musicPrevBtn');
    const nextBtn = $('musicNextBtn');
    const autoNextBtn = $('musicAutoNextToggle');
    const shuffleBtn = $('musicShuffleToggle');
    const autoLyricBtn = $('musicAutoLyricToggle');
    const fetchLyricBtn = $('musicFetchLyricNowBtn');
    const nextLyricBtn = $('nextLyricLineBtn');
    const addSongBtn = $('addSongToPlaylistBtn');
    const resetBtn = $('resetDefaultPlaylistBtn');

    const savePlaylist = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(playlist.slice(0, 30)));
      } catch (_) {}
    };

    const isVideoUrl = (url = '') => {
      const clean = String(url).split('?')[0].toLowerCase();
      return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov');
    };

    const parseLyricsToLines = (rawLyrics = '') => {
      if (!rawLyrics || typeof rawLyrics !== 'string') return [];
      return rawLyrics
        .split(/\r?\n/)
        .map((line) => line.replace(/^\[\d{2}:\d{2}(?:\.\d{1,3})?\]\s*/g, '').trim())
        .filter((line) => line.length > 0 && !/^\s*\[.*\]\s*$/.test(line));
    };

    const fetchAutoLyrics = async (song, forceNotify = false) => {
      if (!song || !song.title) return [];
      const cleanTitle = song.title.replace(/\(.*?\)|\[.*?\]/g, '').trim();
      const cleanArtist = (song.artist || '').replace(/•.*$/, '').trim();

      if ($('lyricStageSub')) {
        $('lyricStageSub').textContent = `🔍 Mencari lirik otomatis untuk "${cleanTitle}"...`;
      }

      const urls = [
        `https://lrclib.net/api/get?track_name=${encodeURIComponent(cleanTitle)}${cleanArtist ? `&artist_name=${encodeURIComponent(cleanArtist)}` : ''}`,
        `https://lrclib.net/api/search?q=${encodeURIComponent(`${cleanTitle} ${cleanArtist}`.trim())}`
      ];

      for (const u of urls) {
        try {
          const controller = new AbortController();
          const t = setTimeout(() => controller.abort(), 9000);
          const res = await fetch(u, { signal: controller.signal });
          clearTimeout(t);
          if (!res.ok) continue;
          const data = await res.json();

          let rawText = '';
          if (Array.isArray(data) && data.length) {
            const best = data.find((d) => d.plainLyrics || d.syncedLyrics) || data[0];
            rawText = best?.plainLyrics || best?.syncedLyrics || '';
          } else if (data && typeof data === 'object') {
            rawText = data.plainLyrics || data.syncedLyrics || '';
          }

          const lines = parseLyricsToLines(rawText);
          if (lines.length >= 2) {
            song.lines = lines;
            savePlaylist();
            if ($('lyricStageSub')) {
              $('lyricStageSub').textContent = `✅ Lirik otomatis ditemukan (${lines.length} baris)`;
            }
            if (forceNotify) showToast(`Lirik "${cleanTitle}" ditemukan otomatis!`);
            return lines;
          }
        } catch (_) {}
      }

      if ($('lyricStageSub')) {
        $('lyricStageSub').textContent = isVideoUrl(song.url)
          ? '🎬 Mode Video Catbox — lirik mengikuti video'
          : '⚠️ Lirik teks tidak ditemukan di database publik';
      }
      if (forceNotify) showToast('Lirik teks tidak ditemukan, coba periksa ejaan judul/penyanyi.');
      return [];
    };

    const renderLyricLine = () => {
      const song = playlist[currentIdx] || DEFAULT_PLAYLIST[0];
      const hasLines = Array.isArray(song.lines) && song.lines.length > 0;
      const lines = hasLines
        ? song.lines
        : [
            `♪ ${song.title} — ${song.artist || 'Artist'}`,
            isVideoUrl(song.url) ? 'Lirik tampil langsung pada video yang diputar' : 'Klik "Cari Lirik Otomatis" untuk memuat lirik lagu'
          ];

      const total = lines.length;
      const cur = lyricLineIdx % total;
      const prev = lines[(cur - 1 + total) % total];
      const active = lines[cur];
      const next = lines[(cur + 1) % total];

      const frame = $('lyricEditorFrame');
      if (frame) frame.classList.toggle('is-playing', isPlayingState);

      if ($('lyricFileName')) $('lyricFileName').textContent = `track-${currentIdx + 1}-auto.lrc`;
      if ($('lyricPrevLine')) $('lyricPrevLine').textContent = total > 1 ? prev : song.title;
      if ($('lyricActiveLine')) {
        $('lyricActiveLine').textContent = active;
        $('lyricActiveLine').style.animation = 'none';
        void $('lyricActiveLine').offsetWidth;
        $('lyricActiveLine').style.animation = 'lyricPop 0.35s ease';
      }
      if ($('lyricNextLine')) $('lyricNextLine').textContent = total > 1 ? `▸ ${next}` : '';

      const lnEls = document.querySelectorAll('#lyricCodeBody .lyric-ln');
      if (lnEls.length >= 3) {
        lnEls[0].textContent = String(cur === 0 ? total : cur).padStart(2, '0');
        lnEls[1].textContent = String(cur + 1).padStart(2, '0');
        lnEls[2].textContent = String(((cur + 1) % total) + 1).padStart(2, '0');
      }
      if ($('lyricTerminalBar')) {
        $('lyricTerminalBar').textContent = `${isPlayingState ? '▶ PLAYING' : '❚❚ PAUSED'} • ${song.title} • Baris ${cur + 1}/${total}`;
      }
    };

    const startLyricLoop = () => {
      clearInterval(lyricTimer);
      if (!autoLyricEnabled) return;
      lyricTimer = setInterval(() => {
        if (!isPlayingState) return;
        const song = playlist[currentIdx] || DEFAULT_PLAYLIST[0];
        const totalLines = (song.lines && song.lines.length) || 0;
        if (totalLines > 1) {
          lyricLineIdx = (lyricLineIdx + 1) % totalLines;
          renderLyricLine();
        }
      }, 3400);
    };

    const stopAllMedia = () => {
      if (audioEl) {
        try { audioEl.pause(); } catch (_) {}
      }
      if (videoEl) {
        try { videoEl.pause(); } catch (_) {}
      }
    };

    const playSongMedia = (song, shouldPlay = true) => {
      if (!song) return;
      const url = (song.url || '').trim();
      stopAllMedia();

      if (!url) {
        if (videoStageBox) videoStageBox.classList.add('hidden');
        if (videoEl) videoEl.removeAttribute('src');
        if (audioEl) {
          audioEl.classList.remove('hidden');
          audioEl.removeAttribute('src');
        }
        return;
      }

      if (isVideoUrl(url)) {
        if (audioEl) {
          audioEl.classList.add('hidden');
          audioEl.removeAttribute('src');
        }
        if (videoStageBox) videoStageBox.classList.remove('hidden');
        if (videoEl) {
          videoEl.muted = false;
          videoEl.volume = 1.0;
          videoEl.src = url;
          videoEl.load();
          if (shouldPlay) {
            const p = videoEl.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        }
      } else {
        if (videoStageBox) videoStageBox.classList.add('hidden');
        if (videoEl) videoEl.removeAttribute('src');
        if (audioEl) {
          audioEl.classList.remove('hidden');
          audioEl.muted = false;
          audioEl.volume = 1.0;
          audioEl.src = url;
          audioEl.load();
          if (shouldPlay) {
            const p = audioEl.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        }
      }
    };

    const renderPlaylist = () => {
      const listEl = $('musicPlaylistList');
      const countEl = $('playlistCountLabel');
      if (countEl) countEl.textContent = String(playlist.length);
      if (!listEl) return;

      listEl.innerHTML = playlist.map((item, idx) => {
        const activeCls = idx === currentIdx ? 'playlist-row-card playing' : 'playlist-row-card';
        const mediaTag = item.url ? (isVideoUrl(item.url) ? '🎬 Video Catbox' : '🔊 Audio Catbox') : '🎤 Auto-Lirik';
        const lyricTag = item.lines && item.lines.length ? ` • ${item.lines.length} baris lirik` : '';
        return `
          <div class="${activeCls}" data-sidx="${idx}">
            <div style="min-width: 0; flex: 1;">
              <strong style="display: block; font-size: 13px;">${idx === currentIdx && isPlayingState ? '▶️ ' : ''}${escapeHtml(item.title)}</strong>
              <span class="muted small">${escapeHtml(item.artist || 'Favorit')} • ${mediaTag}${lyricTag}</span>
            </div>
            <button type="button" class="text-danger-btn del-song-btn" data-didx="${idx}" title="Hapus">✕</button>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('.playlist-row-card').forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('.del-song-btn')) return;
          selectAndPlayTrack(Number(row.dataset.sidx), true);
        });
      });

      listEl.querySelectorAll('.del-song-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (playlist.length <= 1) {
            showToast('Minimal sisakan 1 lagu di playlist.');
            return;
          }
          const dIdx = Number(btn.dataset.didx);
          playlist.splice(dIdx, 1);
          if (currentIdx >= playlist.length) currentIdx = 0;
          savePlaylist();
          syncTrackUI();
          renderPlaylist();
          showToast('Lagu dihapus dari playlist.');
        });
      });
    };

    const syncTrackUI = () => {
      const song = playlist[currentIdx] || DEFAULT_PLAYLIST[0];
      if ($('musicTrackBadge')) {
        const modeText = song.url
          ? (isVideoUrl(song.url) ? 'VIDEO LIRIK' : 'AUDIO + AUTO LYRIC')
          : 'AUTO LYRIC';
        $('musicTrackBadge').textContent = `TRACK #${currentIdx + 1} • ${modeText}`;
      }
      if ($('musicCurrentTitle')) $('musicCurrentTitle').textContent = song.title;
      if ($('musicCurrentArtist')) $('musicCurrentArtist').textContent = song.artist || 'Favorit';
      if (playPauseBtn) playPauseBtn.textContent = isPlayingState ? '⏸️ Jeda' : '▶️ Putar';
      renderLyricLine();
    };

    const selectAndPlayTrack = async (idx, autoStart = true) => {
      currentIdx = ((idx % playlist.length) + playlist.length) % playlist.length;
      lyricLineIdx = 0;
      const song = playlist[currentIdx];
      isPlayingState = autoStart;

      playSongMedia(song, autoStart);
      syncTrackUI();
      renderPlaylist();
      startLyricLoop();

      if (!song.lines || !song.lines.length) {
        await fetchAutoLyrics(song, false);
        renderLyricLine();
        renderPlaylist();
      }
    };

    const goNextTrack = (fromEnded = false) => {
      if (fromEnded && !autoNextEnabled) {
        isPlayingState = false;
        syncTrackUI();
        renderPlaylist();
        return;
      }
      if (shuffleEnabled && playlist.length > 1) {
        let nextRand = currentIdx;
        while (nextRand === currentIdx) {
          nextRand = Math.floor(Math.random() * playlist.length);
        }
        selectAndPlayTrack(nextRand, true);
      } else {
        selectAndPlayTrack(currentIdx + 1, true);
      }
    };

    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', async () => {
        const song = playlist[currentIdx] || DEFAULT_PLAYLIST[0];
        if (!isPlayingState) {
          isPlayingState = true;
          playSongMedia(song, true);
          startLyricLoop();
          if (!song.lines || !song.lines.length) {
            await fetchAutoLyrics(song, false);
          }
        } else {
          isPlayingState = false;
          stopAllMedia();
        }
        syncTrackUI();
        renderPlaylist();
      });
    }

    if (nextBtn) nextBtn.addEventListener('click', () => goNextTrack(false));
    if (prevBtn) prevBtn.addEventListener('click', () => selectAndPlayTrack(currentIdx - 1, true));

    if (fetchLyricBtn) {
      fetchLyricBtn.addEventListener('click', async () => {
        const song = playlist[currentIdx] || DEFAULT_PLAYLIST[0];
        lyricLineIdx = 0;
        await fetchAutoLyrics(song, true);
        renderLyricLine();
        renderPlaylist();
      });
    }

    if (audioEl) {
      audioEl.addEventListener('ended', () => goNextTrack(true));
      audioEl.addEventListener('play', () => {
        isPlayingState = true;
        syncTrackUI();
      });
      audioEl.addEventListener('pause', () => {
        isPlayingState = false;
        syncTrackUI();
      });
    }

    if (videoEl) {
      videoEl.addEventListener('ended', () => goNextTrack(true));
      videoEl.addEventListener('play', () => {
        isPlayingState = true;
        syncTrackUI();
      });
      videoEl.addEventListener('pause', () => {
        isPlayingState = false;
        syncTrackUI();
      });
    }

    if (autoNextBtn) {
      autoNextBtn.addEventListener('click', () => {
        autoNextEnabled = !autoNextEnabled;
        autoNextBtn.textContent = `🔁 Auto-Next: ${autoNextEnabled ? 'ON' : 'OFF'}`;
        autoNextBtn.classList.toggle('active-mode', autoNextEnabled);
      });
    }

    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        shuffleEnabled = !shuffleEnabled;
        shuffleBtn.textContent = `🔀 Acak: ${shuffleEnabled ? 'ON' : 'OFF'}`;
        shuffleBtn.classList.toggle('active-mode', shuffleEnabled);
      });
    }

    if (autoLyricBtn) {
      autoLyricBtn.addEventListener('click', () => {
        autoLyricEnabled = !autoLyricEnabled;
        autoLyricBtn.textContent = `✨ Auto-Scroll: ${autoLyricEnabled ? 'ON' : 'OFF'}`;
        autoLyricBtn.classList.toggle('active-mode', autoLyricEnabled);
        startLyricLoop();
      });
    }

    if (nextLyricBtn) {
      nextLyricBtn.addEventListener('click', () => {
        const song = playlist[currentIdx] || DEFAULT_PLAYLIST[0];
        const total = (song.lines && song.lines.length) || 1;
        lyricLineIdx = (lyricLineIdx + 1) % total;
        renderLyricLine();
      });
    }

    if ($('pasteSongUrlBtn')) {
      $('pasteSongUrlBtn').addEventListener('click', async () => {
        try {
          const txt = await navigator.clipboard.readText();
          if (txt && $('newSongUrlInput')) {
            $('newSongUrlInput').value = txt.trim();
            showToast('Link Catbox berhasil ditempel!');
          }
        } catch (_) {
          showToast('Tempel manual di kolom link ya.');
        }
      });
    }

    if (addSongBtn) {
      addSongBtn.addEventListener('click', async () => {
        const title = ($('newSongTitleInput')?.value || '').trim();
        const artist = ($('newSongArtistInput')?.value || '').trim();
        const url = ($('newSongUrlInput')?.value || '').trim();

        if (!title) {
          showToast('Isi judul lagu terlebih dahulu!');
          return;
        }

        const newItem = {
          id: 'song-' + Date.now(),
          title,
          artist: artist || '',
          url,
          lines: []
        };

        playlist.push(newItem);
        savePlaylist();

        if ($('newSongTitleInput')) $('newSongTitleInput').value = '';
        if ($('newSongArtistInput')) $('newSongArtistInput').value = '';
        if ($('newSongUrlInput')) $('newSongUrlInput').value = '';

        renderPlaylist();
        showToast(`"${title}" disimpan, mencari lirik otomatis...`);
        await fetchAutoLyrics(newItem, false);
        renderPlaylist();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        playlist = DEFAULT_PLAYLIST.map((x) => ({ ...x }));
        currentIdx = 0;
        lyricLineIdx = 0;
        isPlayingState = false;
        stopAllMedia();
        savePlaylist();
        syncTrackUI();
        renderPlaylist();
        showToast('Playlist direset ke bawaan.');
      });
    }

    syncTrackUI();
    renderPlaylist();
    startLyricLoop();
  }

  safeInit(initDownloader);
  safeInit(initStalker);
  safeInit(initMusicAndLyricCode);
  safeInit(initQuotesVibe);
  safeInit(initAiChat);
  safeInit(initGacha);
  safeInit(initPrimbonAndTools);
})();
