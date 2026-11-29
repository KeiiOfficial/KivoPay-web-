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
    tempmail: { icon: '✉️', title: 'Temp Mail', sub: 'Buat Email Sementara Instan' },
    ai: { icon: '💬', title: 'AI Chat', sub: 'Jawaban Singkat & Lengkap' },
    gacha: { icon: '🎰', title: 'Love Gacha & Match', sub: 'Spin Kartu & Cek Kecocokan' },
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

  async function fetchJsonSmart(url, timeoutMs = 18000) {
    const attempts = [
      url,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
    ];

    for (const targetUrl of attempts) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(targetUrl, {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
          signal: controller.signal
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const text = await res.text();
        return JSON.parse(text);
      } catch (err) {
        clearTimeout(timer);
      }
    }
    throw new Error('Semua jalur koneksi gagal');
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

  // 2. PROFILE STALKER
  function initStalker() {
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

    $('closeStalkResultBtn').addEventListener('click', () => {
      $('stalkResultCard').classList.add('hidden');
    });

    $('checkProfileBtn').addEventListener('click', async () => {
      const rawUser = $('stalkUserInput').value.trim().replace(/^@+/, '');
      if (!rawUser) {
        showToast('Masukkan username tanpa tanda @');
        return;
      }

      const btn = $('checkProfileBtn');
      btn.disabled = true;
      btn.textContent = '⏳ Mengecek...';

      const routes = selectedStalkPlatform === 'tiktok'
        ? [
            `${API_BASE}/api/stalk/tiktok?username=${encodeURIComponent(rawUser)}`,
            `${API_BASE}/api/stalk/tiktok?user=${encodeURIComponent(rawUser)}`,
            `https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(rawUser)}`
          ]
        : [
            `${API_BASE}/api/stalk/twitter?user=${encodeURIComponent(rawUser)}`,
            `${API_BASE}/api/stalk/twitter?username=${encodeURIComponent(rawUser)}`
          ];

      let profile = null;
      for (const fullUrl of routes) {
        try {
          const json = await fetchJsonSmart(fullUrl, 16000);
          const d = json?.data || json?.result || json;
          if (d && (d.user || d.username || d.uniqueId || d.nickname || d.name || d.stats)) {
            profile = d;
            break;
          }
        } catch (err) {
          console.warn('Stalker route failed:', fullUrl);
        }
      }

      btn.disabled = false;
      btn.textContent = '🔍 Cek Profil';

      if (!profile) {
        showToast('Profil tidak ditemukan atau server sedang sibuk.');
        return;
      }

      const u = profile.user || profile;
      const stats = profile.stats || profile;

      const displayName = u.nickname || u.name || u.fullName || rawUser;
      const username = u.uniqueId || u.username || u.screen_name || rawUser;
      const bio = u.signature || u.bio || u.description || 'Tidak ada bio.';
      const avatar = u.avatarLarger || u.avatarMedium || u.avatarThumb || u.avatar || u.profile_image_url || `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(username)}`;
      const verified = Boolean(u.verified || u.isVerified);

      const followers = stats.followerCount ?? stats.followers ?? stats.followers_count ?? 0;
      const following = stats.followingCount ?? stats.following ?? stats.friends_count ?? 0;
      const thirdMetric = selectedStalkPlatform === 'tiktok'
        ? (stats.heartCount ?? stats.heart ?? stats.likes ?? 0)
        : (stats.statuses_count ?? stats.tweets ?? stats.posts ?? 0);

      $('stalkHeaderName').textContent = displayName;
      $('stalkHeaderHandle').textContent = `@${username} • ${selectedStalkPlatform.toUpperCase()}`;
      $('stalkDisplayName').textContent = displayName;
      $('stalkUsernameText').textContent = `@${username}`;
      $('stalkBio').textContent = bio;
      $('stalkAvatar').src = avatar;
      $('stalkVerified').classList.toggle('hidden', !verified);

      $('stalkFollowers').textContent = formatNumber(followers);
      $('stalkFollowing').textContent = formatNumber(following);
      $('stalkLikes').textContent = formatNumber(thirdMetric);
      $('stalkThirdLabel').textContent = selectedStalkPlatform === 'tiktok' ? 'Total Likes' : 'Total Posts';

      const extraItems = [];
      if (u.id || u.userId) extraItems.push({ label: 'User ID', val: u.id || u.userId });
      if (u.region || u.location) extraItems.push({ label: 'Lokasi / Region', val: u.region || u.location });
      if (stats.videoCount !== undefined) extraItems.push({ label: 'Total Video', val: formatNumber(stats.videoCount) });
      extraItems.push({ label: 'Status Akun', val: u.privateAccount ? 'Privat 🔒' : 'Publik 🌐' });

      $('stalkExtraMeta').innerHTML = extraItems.map((item) => `
        <div class="meta-item">
          <span>${item.label}</span>
          <strong>${item.val}</strong>
        </div>
      `).join('');

      $('stalkResultCard').classList.remove('hidden');
      showToast('Data profil berhasil dimuat!');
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

  function initBgVideo() {
    const wrap = $('bgVideoWrap');
    const video = $('bgAnimeVideo');
    const btn = $('bgVideoToggleBtn');
    const icon = $('bgVideoIcon');
    if (!wrap || !video || !btn) return;

    const remoteVideoUrl = 'https://files.catbox.moe/ngfcr9.mp4';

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

    const ensureSource = () => {
      if (!video.getAttribute('src')) {
        video.src = remoteVideoUrl;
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
      }
      localStorage.setItem('lovehub_bg_video', enabled ? 'on' : 'off');
    };

    const saved = localStorage.getItem('lovehub_bg_video');
    ensureSource();
    applyBgState(saved !== 'off');

    btn.addEventListener('click', () => {
      const isCurrentlyOn = !wrap.classList.contains('hidden-bg');
      applyBgState(!isCurrentlyOn);
      showToast(!isCurrentlyOn ? 'Background anime dinyalakan 🎬' : 'Background anime dimatikan');
    });

    const resumeOnFirstTouch = () => {
      if (!wrap.classList.contains('hidden-bg') && video.paused) {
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

    const videoUrl = 'https://files.catbox.moe/ngfcr9.mp4';
    let streamError = false;
    let audioUnlocked = false;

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
          fallbackMsg.textContent = 'Memuat video header…';
        }
      }

      if (soundIcon) soundIcon.textContent = audioUnlocked ? '🔊' : '🔇';
      if (soundLabel) soundLabel.textContent = audioUnlocked ? 'Matikan Suara' : 'Aktifkan Suara';
      if (soundBtn) soundBtn.classList.toggle('unmuted', audioUnlocked);

      if (statusBadge) {
        if (audioUnlocked) {
          statusBadge.textContent = '🔊 Video Header • Audio Aktif';
        } else {
          statusBadge.textContent = realFrames
            ? '🎬 Video Header • Muted'
            : '🎬 Video Header • Memuat';
        }
      }
    };

    vid.src = videoUrl;
    vid.muted = true;
    vid.load();
    const initialPlay = vid.play();
    if (initialPlay && typeof initialPlay.catch === 'function') initialPlay.catch(() => {});
    syncUI();

    vid.addEventListener('loadeddata', () => {
      streamError = false;
      vid.muted = !audioUnlocked;
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      syncUI();
    });

    vid.addEventListener('canplay', () => {
      streamError = false;
      syncUI();
    });

    vid.addEventListener('error', () => {
      streamError = true;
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

  // TEMP MAIL
  function initTempMail() {
    const genBtn = $('generateTempMailBtn');
    const copyBtn = $('copyTempMailBtn');
    const refreshBtn = $('refreshTempInboxBtn');
    const autoBtn = $('autoRefreshInboxBtn');
    const clearBtn = $('clearTempMailBtn');
    const listEl = $('tempMailHistoryList');
    const countEl = $('tempMailHistoryCount');
    const msgListEl = $('tempMailMsgList');
    const msgCountEl = $('tempMailMsgCount');
    const statusEl = $('tempMailInboxStatus');
    if (!genBtn) return;

    const API_KEY = 'Plg6TBlY';
    const CREATE_API = `https://api.botcahx.eu.org/api/tools/create-temp-mail?apikey=${API_KEY}`;
    const CHECK_API_BASE = 'https://api.botcahx.eu.org/api/tools/cek-msg-tmp-mail';

    let currentMail = '';
    let mailHistory = [];
    let autoTimer = null;
    let autoEnabled = false;

    try {
      const saved = JSON.parse(localStorage.getItem('lovehub_tempmail_v25') || '[]');
      if (Array.isArray(saved)) mailHistory = saved;
    } catch (_) {
      mailHistory = [];
    }

    const extractEmail = (json) => {
      if (!json) return '';
      if (typeof json.result === 'string' && json.result.includes('@')) return json.result.trim();
      const candidates = [
        json.result?.email,
        json.result?.address,
        json.result?.mail,
        json.result?.temp_mail,
        json.data?.email,
        json.data?.address,
        json.email
      ];
      for (const c of candidates) {
        if (typeof c === 'string' && c.includes('@')) return c.trim();
      }
      return '';
    };

    const extractMessages = (json) => {
      if (!json) return [];
      const rawList = Array.isArray(json.result)
        ? json.result
        : (Array.isArray(json.result?.messages)
          ? json.result.messages
          : (Array.isArray(json.data) ? json.data : []));
      return rawList;
    };

    const extractOtpCode = (text) => {
      if (!text) return '';
      const plain = String(text).replace(/<[^>]+>/g, ' ');
      const tagged = plain.match(/(?:code|kode|otp|verification|verifikasi|pin)[^0-9]{0,12}(\d{4,8})/i);
      if (tagged && tagged[1]) return tagged[1];
      const standalone = plain.match(/(\d{4,8})/);
      return standalone ? standalone[1] : '';
    };

    const stripHtml = (htmlStr) => {
      if (!htmlStr) return '';
      const div = document.createElement('div');
      div.innerHTML = String(htmlStr);
      return (div.textContent || div.innerText || '').trim();
    };

    const renderMessages = (msgs) => {
      if (msgCountEl) msgCountEl.textContent = String(msgs.length);
      if (!msgListEl) return;

      if (!msgs.length) {
        msgListEl.innerHTML = '<p class="muted small">Kotak masuk masih kosong. Jika baru kirim kode dari APK, tunggu beberapa detik lalu tekan Cek Inbox.</p>';
        return;
      }

      msgListEl.innerHTML = msgs.map((m, idx) => {
        const sender = m.from || m.sender || m.mail_from || 'Pengirim Tidak Dikenal';
        const subject = m.subject || m.title || '(Tanpa Subjek)';
        const rawBody = m.text || m.body || m.textBody || m.html || m.message || '';
        const cleanBody = stripHtml(rawBody) || '(Isi pesan kosong)';
        const otp = extractOtpCode(`${subject} ${cleanBody}`);

        return `
          <div class="tempmail-msg-card">
            <div class="tempmail-msg-top">
              <span class="tempmail-msg-from">${escapeHtml(String(sender))}</span>
              ${otp ? `<button type="button" class="tempmail-otp-pill tm-copy-otp" data-otp="${escapeHtml(otp)}">🔑 OTP: ${escapeHtml(otp)}</button>` : ''}
            </div>
            <div class="tempmail-msg-subject">${escapeHtml(String(subject))}</div>
            <div class="tempmail-msg-body">${escapeHtml(cleanBody.slice(0, 1200))}</div>
          </div>
        `;
      }).join('');

      msgListEl.querySelectorAll('.tm-copy-otp').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const code = btn.dataset.otp;
          if (!code) return;
          try {
            await navigator.clipboard.writeText(code);
            showToast(`Kode OTP ${code} disalin!`);
          } catch (_) {
            showToast(`Kode OTP: ${code}`);
          }
        });
      });
    };

    const checkInbox = async (emailAddr, silent = false) => {
      const targetEmail = (emailAddr || currentMail || '').trim();
      if (!targetEmail) {
        if (!silent) showToast('Buat atau pilih temp mail terlebih dahulu.');
        return;
      }

      if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.textContent = '⏳ Mengecek...';
      }
      if (statusEl) statusEl.textContent = 'Mengambil pesan...';

      try {
        const url = `${CHECK_API_BASE}?email=${encodeURIComponent(targetEmail)}&apikey=${API_KEY}`;
        const json = await fetchJsonSmart(url, 16000);
        const msgs = extractMessages(json);
        renderMessages(msgs);

        const nowLabel = getNowTime();
        if (statusEl) statusEl.textContent = `Update ${nowLabel}`;

        if (!silent) {
          if (msgs.length > 0) {
            const firstOtp = extractOtpCode(`${msgs[0].subject || ''} ${stripHtml(msgs[0].text || msgs[0].body || msgs[0].html || '')}`);
            showToast(firstOtp ? `Pesan masuk! Kode OTP: ${firstOtp}` : `${msgs.length} pesan ditemukan di inbox!`);
          } else {
            showToast('Belum ada pesan masuk di inbox.');
          }
        }
      } catch (_) {
        if (statusEl) statusEl.textContent = 'Gagal cek inbox';
        if (!silent) showToast('Gagal mengecek inbox. Coba lagi sebentar.');
      } finally {
        if (refreshBtn) {
          refreshBtn.disabled = false;
          refreshBtn.textContent = '🔄 Cek Inbox';
        }
      }
    };

    const selectActiveEmail = (addr, createdLabel = '') => {
      currentMail = addr;
      $('tempMailAddressText').textContent = addr;
      $('tempMailMetaText').textContent = createdLabel || `Aktif • ${getNowTime()}`;
      $('tempMailResultBox').classList.remove('hidden');
      renderMessages([]);
      if (statusEl) statusEl.textContent = 'Siap dicek';
    };

    const stopAutoRefresh = () => {
      autoEnabled = false;
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      if (autoBtn) autoBtn.textContent = '⏱️ Auto: OFF';
    };

    const toggleAutoRefresh = () => {
      if (!currentMail) {
        showToast('Buat temp mail dulu sebelum menyalakan Auto.');
        return;
      }
      if (autoEnabled) {
        stopAutoRefresh();
        showToast('Auto-refresh inbox dimatikan.');
      } else {
        autoEnabled = true;
        if (autoBtn) autoBtn.textContent = '⏱️ Auto: ON (6s)';
        checkInbox(currentMail, true);
        autoTimer = setInterval(() => {
          if (currentMail) checkInbox(currentMail, true);
        }, 6000);
        showToast('Auto-refresh inbox aktif tiap 6 detik');
      }
    };

    const renderHistory = () => {
      if (countEl) countEl.textContent = String(mailHistory.length);
      if (!listEl) return;
      if (mailHistory.length === 0) {
        listEl.innerHTML = '<p class="muted small">Belum ada email sementara yang dibuat.</p>';
        return;
      }
      listEl.innerHTML = mailHistory.slice(0, 15).map((item, idx) => `
        <div class="tempmail-history-item">
          <div>
            <strong>${escapeHtml(item.email)}</strong>
            <span class="muted small">${escapeHtml(item.time || '')}</span>
          </div>
          <div class="tempmail-history-actions">
            <button type="button" class="btn-secondary tm-use-item" data-idx="${idx}">📥 Pakai</button>
            <button type="button" class="btn-secondary tm-copy-item" data-idx="${idx}">📋</button>
          </div>
        </div>
      `).join('');

      listEl.querySelectorAll('.tm-use-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          const item = mailHistory[idx];
          if (!item?.email) return;
          selectActiveEmail(item.email, `Dipilih dari riwayat (${item.time || 'tersimpan'})`);
          checkInbox(item.email, false);
          showToast(`Inbox aktif: ${item.email}`);
        });
      });

      listEl.querySelectorAll('.tm-copy-item').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const idx = Number(btn.dataset.idx);
          const addr = mailHistory[idx]?.email;
          if (!addr) return;
          try {
            await navigator.clipboard.writeText(addr);
            showToast(`Disalin: ${addr}`);
          } catch (_) {
            showToast('Gagal menyalin email.');
          }
        });
      });
    };

    renderHistory();

    genBtn.addEventListener('click', async () => {
      genBtn.disabled = true;
      genBtn.textContent = '⏳ Membuat Temp Mail...';
      try {
        const json = await fetchJsonSmart(CREATE_API, 16000);
        const addr = extractEmail(json);
        if (!addr) throw new Error('Email tidak ditemukan pada respons API');

        const createdAt = getNowTime();
        selectActiveEmail(addr, `Dibuat pukul ${createdAt}`);

        mailHistory.unshift({ email: addr, time: createdAt });
        mailHistory = mailHistory.slice(0, 30);
        localStorage.setItem('lovehub_tempmail_v25', JSON.stringify(mailHistory));
        renderHistory();

        try {
          await navigator.clipboard.writeText(addr);
          showToast('Temp mail dibuat & disalin otomatis!');
        } catch (_) {
          showToast('Temp mail berhasil dibuat!');
        }
      } catch (_) {
        showToast('Gagal membuat temp mail. Coba lagi sebentar.');
      } finally {
        genBtn.disabled = false;
        genBtn.textContent = '✉️ Buat Temp Mail Baru';
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!currentMail) return;
        try {
          await navigator.clipboard.writeText(currentMail);
          showToast('Alamat email disalin!');
        } catch (_) {
          showToast('Gagal menyalin email.');
        }
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => checkInbox(currentMail, false));
    }

    if (autoBtn) {
      autoBtn.addEventListener('click', toggleAutoRefresh);
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        stopAutoRefresh();
        mailHistory = [];
        localStorage.removeItem('lovehub_tempmail_v25');
        renderHistory();
        showToast('Riwayat temp mail dihapus.');
      });
    }
  }

  // Boot
  initAmbientParticles();
  initBgVideo();
  initAboveHeaderVideo();
  initTheme();
  initNavigation();
  initDownloader();
  initStalker();
  initTempMail();
  initAiChat();
  initGacha();
})();
