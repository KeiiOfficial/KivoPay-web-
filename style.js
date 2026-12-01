(() => {
  'use strict';

  const cssRules = `
    :root {
      --bg: #090810;
      --bg-card: rgba(22, 20, 36, 0.84);
      --bg-card-solid: #161424;
      --bg-input: rgba(34, 31, 54, 0.92);
      --border: rgba(255, 255, 255, 0.11);
      --text: #f6f5fb;
      --text-muted: #a29eb9;
      --primary-1: #ff4d94;
      --primary-2: #8b5cf6;
      --cyan: #22d3ee;
      --danger: #fb7185;
      --success: #25d366;
      --shadow: 0 18px 42px rgba(0, 0, 0, 0.48);
      --radius-lg: 20px;
      --radius-md: 14px;
      --radius-sm: 10px;

      /* WhatsApp Dark Theme */
      --wa-bg: #0b141a;
      --wa-header: #1f2c34;
      --wa-bubble-in: #202c33;
      --wa-bubble-out: #005c4b;
      --wa-text: #e9edef;
      --wa-meta: #8696a0;
      --wa-input-bg: #2a3942;
      --wa-accent: #00a884;
    }

    [data-theme="light"] {
      --bg: #f3f2fa;
      --bg-card: rgba(255, 255, 255, 0.9);
      --bg-card-solid: #ffffff;
      --bg-input: #efedf8;
      --border: rgba(22, 18, 44, 0.11);
      --text: #171526;
      --text-muted: #5c5875;
      --shadow: 0 14px 34px rgba(32, 24, 68, 0.09);

      /* WhatsApp Light Theme */
      --wa-bg: #efeae2;
      --wa-header: #008069;
      --wa-bubble-in: #ffffff;
      --wa-bubble-out: #d9fdd3;
      --wa-text: #111b21;
      --wa-meta: #667781;
      --wa-input-bg: #ffffff;
      --wa-accent: #00a884;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    html, body {
      min-height: 100%;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      overflow-x: hidden;
    }

    /* Anime Video Background */
    .bg-video-wrap {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
      transition: opacity 0.35s ease;
    }

    .bg-video-wrap.hidden-bg {
      opacity: 0;
      visibility: hidden;
    }

    .bg-anime-video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      transform: translateZ(0);
      will-change: transform;
    }

    .bg-video-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(9, 8, 16, 0.34) 0%, rgba(9, 8, 16, 0.52) 55%, rgba(9, 8, 16, 0.68) 100%);
    }

    [data-theme="light"] .bg-video-overlay {
      background: radial-gradient(circle at 50% 25%, rgba(243, 242, 250, 0.68), rgba(243, 242, 250, 0.86));
    }

    /* Background Grid & Ambient Orbs */
    .bg-grid {
      position: fixed;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
      background-size: 34px 34px;
      pointer-events: none;
      z-index: 0;
    }

    .bg-glow {
      position: fixed;
      width: 340px;
      height: 340px;
      border-radius: 50%;
      filter: blur(95px);
      opacity: 0.25;
      pointer-events: none;
      z-index: 0;
      animation: floatOrb 12s ease-in-out infinite alternate;
    }
    .bg-glow-1 { top: -80px; left: -60px; background: var(--primary-1); }
    .bg-glow-2 { bottom: -90px; right: -60px; background: var(--primary-2); animation-delay: -4s; }
    .bg-glow-3 { top: 42%; left: 55%; width: 220px; height: 220px; background: var(--cyan); opacity: 0.12; animation-delay: -8s; }

    @keyframes floatOrb {
      0% { transform: translate(0, 0) scale(1); }
      100% { transform: translate(24px, 28px) scale(1.12); }
    }

    /* Floating Ambient Hearts/Sparkles */
    .floating-particles {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }

    .ambient-dot {
      position: absolute;
      bottom: -24px;
      font-size: 13px;
      opacity: 0;
      animation: riseParticle linear infinite;
    }

    @keyframes riseParticle {
      0% { transform: translateY(0) rotate(0deg); opacity: 0; }
      15% { opacity: 0.35; }
      85% { opacity: 0.25; }
      100% { transform: translateY(-108vh) rotate(25deg); opacity: 0; }
    }

    /* Confetti Layer */
    .confetti-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 95;
      overflow: hidden;
    }

    .confetti-piece {
      position: absolute;
      font-size: 18px;
      animation: confettiFall 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes confettiFall {
      0% { transform: translate(0, 0) scale(0.6) rotate(0deg); opacity: 1; }
      100% { transform: translate(var(--dx), var(--dy)) scale(1.15) rotate(var(--rot)); opacity: 0; }
    }

    .glass-panel {
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
    }

    .pulse-glow {
      animation: pulseGlow 2.8s ease-in-out infinite;
    }

    @keyframes pulseGlow {
      0%, 100% { box-shadow: 0 0 0 0 rgba(255, 77, 148, 0.45); }
      50% { box-shadow: 0 0 18px 4px rgba(255, 77, 148, 0.35); }
    }

    .pop-in {
      animation: popIn 0.32s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes popIn {
      0% { opacity: 0; transform: translateY(10px) scale(0.98); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    .app-shell {
      position: relative;
      z-index: 1;
      max-width: 640px;
      margin: 0 auto;
      padding: 12px 12px 36px;
    }

    .top-video-strip {
      position: relative;
      z-index: 3;
      margin-bottom: 10px;
    }

    .top-video-frame {
      position: relative;
      width: 100%;
      height: 156px;
      border-radius: var(--radius-lg);
      overflow: hidden;
      border: 1px solid var(--border);
      background: linear-gradient(135deg, rgba(255, 77, 148, 0.22), rgba(139, 92, 246, 0.24));
      box-shadow: var(--shadow);
      cursor: pointer;
    }

    .top-video-el {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      position: relative;
      z-index: 1;
      transform: translateZ(0);
      will-change: transform;
    }

    .top-video-art {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      background: linear-gradient(135deg, rgba(255, 77, 148, 0.32), rgba(139, 92, 246, 0.34));
      pointer-events: none;
      opacity: 1;
      transition: opacity 0.25s ease;
      z-index: 2;
    }

    .top-video-frame.has-video .top-video-art {
      opacity: 0;
    }

    .top-art-emoji {
      font-size: 28px;
    }

    .top-art-text {
      font-size: 11px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.88);
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6);
    }

    .top-video-scrim {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        180deg,
        rgba(9, 8, 16, 0.12) 0%,
        rgba(9, 8, 16, 0.25) 55%,
        rgba(9, 8, 16, 0.78) 100%
      );
    }

    .top-video-overlay-bar {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 4;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
    }

    .top-video-badge {
      padding: 5px 10px;
      border-radius: 999px;
      background: rgba(12, 10, 22, 0.72);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #f6f5fb;
      font-size: 11px;
      font-weight: 700;
      border: 1px solid rgba(255, 255, 255, 0.14);
    }

    .top-sound-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      background: rgba(20, 17, 36, 0.82);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #ffffff;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 0.15s ease, background 0.2s ease;
    }

    .top-sound-btn:active {
      transform: scale(0.94);
    }

    .top-sound-btn.unmuted {
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      border-color: rgba(255, 255, 255, 0.35);
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-lg);
      background: var(--bg-card);
      border: 1px solid var(--border);
      margin-bottom: 10px;
      box-shadow: var(--shadow);
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .topbar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .topbar-logo {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
    }

    .topbar-brand h1 {
      font-size: 15px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .topbar-brand p {
      font-size: 11px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }

    .icon-btn {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }
    .icon-btn:active { transform: scale(0.92); }

    .mini-badge {
      font-size: 10px;
      font-weight: 700;
      color: var(--cyan);
    }

    .tab-strip {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 5px;
      margin-bottom: 12px;
    }

    .tab-strip.tab-strip-7 {
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
    }

    .tab-strip.tab-strip-7 .tab-pill {
      padding: 8px 2px;
      font-size: 10.2px;
    }

    .tab-strip.tab-strip-9 {
      grid-template-columns: repeat(9, 1fr);
      gap: 3px;
    }

    .tab-strip.tab-strip-9 .tab-pill {
      padding: 7px 1px;
      font-size: 9.2px;
    }

    .auth-note-box {
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: rgba(34, 211, 238, 0.12);
      border: 1px solid rgba(34, 211, 238, 0.35);
      color: var(--text);
      font-size: 12px;
      line-height: 1.45;
    }

    input[type="password"],
    select.admin-select {
      width: 100%;
      padding: 11px 14px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text);
      font-family: inherit;
      font-size: 13px;
      outline: none;
    }

    input[type="password"]:focus,
    select.admin-select:focus {
      border-color: var(--primary-1);
    }

    .tab-pill {
      padding: 9px 3px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--bg-card);
      color: var(--text-muted);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s ease;
    }
    .tab-pill:active { transform: scale(0.95); }

    .tab-pill.active {
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      color: #fff;
      border-color: transparent;
      box-shadow: 0 6px 18px rgba(255, 77, 148, 0.34);
    }

    .panel {
      display: none;
      flex-direction: column;
      gap: 14px;
    }
    .panel.active {
      display: flex;
      animation: panelFade 0.26s ease;
    }

    @keyframes panelFade {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 18px;
      box-shadow: var(--shadow);
    }

    .hero-card h2 {
      font-size: 18px;
      line-height: 1.3;
      margin: 10px 0 6px;
    }

    .muted { color: var(--text-muted); font-size: 13px; line-height: 1.5; }
    .small { font-size: 12px; }

    .badge-row { display: flex; flex-wrap: wrap; gap: 8px; }

    .pill-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .pill-badge.pink {
      background: rgba(255, 77, 148, 0.16);
      color: #ff6ba6;
      border: 1px solid rgba(255, 77, 148, 0.28);
    }
    .pill-badge.cyan {
      background: rgba(34, 211, 238, 0.14);
      color: var(--cyan);
      border: 1px solid rgba(34, 211, 238, 0.26);
    }

    .platform-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin: 14px 0;
    }

    .plat-btn {
      padding: 11px 12px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.18s ease;
    }
    .plat-btn:active { transform: scale(0.97); }
    .plat-btn.active {
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      color: #fff;
      border-color: transparent;
      box-shadow: 0 6px 16px rgba(139, 92, 246, 0.28);
    }

    .input-action-row {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
    }

    input[type="url"],
    input[type="text"] {
      width: 100%;
      padding: 12px 14px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text);
      font-family: inherit;
      font-size: 13.5px;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    input:focus {
      border-color: var(--primary-1);
      box-shadow: 0 0 0 3px rgba(255, 77, 148, 0.16);
    }

    .btn-primary {
      position: relative;
      overflow: hidden;
      padding: 12px 16px;
      border-radius: var(--radius-md);
      border: none;
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      color: #fff;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      white-space: nowrap;
      box-shadow: 0 8px 20px rgba(255, 77, 148, 0.28);
      transition: transform 0.16s ease, opacity 0.16s ease;
    }
    .btn-primary:active { transform: scale(0.97); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

    .shimmer-btn::after {
      content: '';
      position: absolute;
      top: 0;
      left: -120%;
      width: 65%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.28), transparent);
      transform: skewX(-20deg);
      animation: btnShimmer 3.6s infinite;
    }

    @keyframes btnShimmer {
      0%, 60% { left: -120%; }
      100% { left: 160%; }
    }

    .btn-secondary {
      padding: 11px 13px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      white-space: nowrap;
      transition: transform 0.16s ease;
    }
    .btn-secondary:active { transform: scale(0.97); }

    .full-width { width: 100%; }

    .text-danger-btn {
      background: none;
      border: none;
      color: var(--danger);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }

    .hidden { display: none !important; }

    .result-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
    }
    .result-header h3 { font-size: 15.5px; }

    /* Creator & TikTok Stats Box */
    .dl-creator-box {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px;
      margin-bottom: 12px;
    }

    .dl-creator-top {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }

    .dl-creator-avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid var(--primary-1);
      flex-shrink: 0;
    }

    .dl-creator-meta strong {
      display: block;
      font-size: 13.5px;
    }

    .dl-stats-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .dl-stat-pill {
      background: var(--bg-card-solid);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 6px;
      text-align: center;
    }

    .dl-stat-pill strong {
      display: block;
      font-size: 13.5px;
      font-weight: 800;
    }

    .dl-stat-pill span {
      font-size: 10.5px;
      color: var(--text-muted);
    }

    .media-preview-box {
      position: relative;
      width: 100%;
      border-radius: var(--radius-md);
      overflow: hidden;
      background: #000;
      border: 1px solid var(--border);
      margin-bottom: 12px;
    }

    .media-preview-box video {
      width: 100%;
      max-height: 380px;
      display: block;
      background: #000;
    }

    .cover-fallback-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 220px;
      padding: 18px;
      text-align: center;
      background: linear-gradient(145deg, #1b1730, #12101f);
    }

    .cover-fallback-card img {
      width: 100%;
      max-height: 280px;
      object-fit: cover;
      border-radius: 10px;
      margin-bottom: 12px;
    }

    .result-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .profile-summary {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 14px;
    }

    .profile-avatar {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid var(--primary-1);
      background: var(--bg-input);
      flex-shrink: 0;
    }

    .profile-name-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .verified-tag {
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(34, 211, 238, 0.18);
      color: var(--cyan);
    }

    .profile-bio {
      margin-top: 6px;
      font-size: 13px;
      line-height: 1.45;
      white-space: pre-line;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .stat-box {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px 8px;
      text-align: center;
    }
    .stat-box strong { display: block; font-size: 16px; font-weight: 800; margin-bottom: 2px; }
    .stat-box span { font-size: 11px; color: var(--text-muted); }

    .extra-meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-top: 10px;
    }

    .meta-item {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 10px;
      font-size: 11.5px;
    }
    .meta-item span { display: block; color: var(--text-muted); font-size: 10.5px; }

    /* WhatsApp Chat Layout */
    .wa-container {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 150px);
      min-height: 480px;
      max-height: 680px;
      background-color: var(--wa-bg);
      border-radius: var(--radius-lg);
      overflow: hidden;
      border: 1px solid var(--border);
      box-shadow: var(--shadow);
    }

    .wa-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 14px;
      background-color: var(--wa-header);
      color: #ffffff;
      flex-shrink: 0;
    }

    .wa-contact {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .wa-avatar {
      position: relative;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #00a884, #008069);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      flex-shrink: 0;
    }

    .wa-online-dot {
      position: absolute;
      bottom: 1px;
      right: 1px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #25d366;
      border: 2px solid var(--wa-header);
    }

    .wa-contact-meta { min-width: 0; }
    .wa-contact-name {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 14.5px;
    }

    .wa-verified-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 15px;
      height: 15px;
      border-radius: 50%;
      background: #25d366;
      color: #0b141a;
      font-size: 10px;
      font-weight: 800;
    }

    .wa-contact-status {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.85);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .wa-header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .wa-icon-btn {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
      font-size: 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .wa-quick-bar {
      display: flex;
      gap: 6px;
      padding: 8px 10px;
      overflow-x: auto;
      background: rgba(0, 0, 0, 0.22);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      flex-shrink: 0;
      scrollbar-width: none;
    }
    .wa-quick-bar::-webkit-scrollbar { display: none; }

    .chip-btn {
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      background: var(--wa-header);
      color: #fff;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .wa-chat-body {
      flex: 1;
      overflow-y: auto;
      padding: 14px 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background-image: radial-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px);
      background-size: 18px 18px;
    }

    [data-theme="light"] .wa-chat-body {
      background-image: radial-gradient(rgba(0, 0, 0, 0.06) 1px, transparent 1px);
    }

    .wa-date-pill {
      align-self: center;
      background: rgba(0, 0, 0, 0.32);
      color: #e9edef;
      font-size: 10.5px;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 8px;
      margin-bottom: 4px;
    }

    [data-theme="light"] .wa-date-pill {
      background: rgba(255, 255, 255, 0.88);
      color: #54656f;
    }

    .wa-row {
      display: flex;
      width: 100%;
      animation: bubbleIn 0.22s ease;
    }
    .wa-row.user { justify-content: flex-end; }
    .wa-row.ai { justify-content: flex-start; }

    @keyframes bubbleIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .wa-bubble {
      position: relative;
      display: inline-block;
      width: fit-content;
      min-width: 72px;
      max-width: 82%;
      padding: 8px 11px 6px;
      border-radius: 12px;
      font-size: 13.5px;
      line-height: 1.45;
      color: var(--wa-text);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.24);
      word-wrap: break-word;
      overflow-wrap: break-word;
    }

    .wa-row.ai .wa-bubble {
      background-color: var(--wa-bubble-in);
      border-top-left-radius: 2px;
    }

    .wa-row.user .wa-bubble {
      background-color: var(--wa-bubble-out);
      border-top-right-radius: 2px;
    }

    .wa-bubble-text { white-space: pre-wrap; }
    .wa-bubble-text strong { font-weight: 700; }

    .wa-bubble-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      margin-top: 3px;
      font-size: 10px;
      color: var(--wa-meta);
    }

    .wa-ticks {
      color: #53bdeb;
      font-weight: 700;
      letter-spacing: -1px;
    }

    .wa-footer {
      padding: 8px 10px;
      background-color: var(--wa-bg);
      flex-shrink: 0;
    }

    .wa-input-bar {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .wa-input-pill {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
      background-color: var(--wa-input-bg);
      border-radius: 24px;
      padding: 6px 14px;
      min-height: 44px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
    }

    .wa-emoji-icon {
      font-size: 18px;
      opacity: 0.8;
      flex-shrink: 0;
    }

    .wa-input-pill input {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--wa-text);
      padding: 4px 0;
      font-family: inherit;
      font-size: 14px;
      outline: none;
      box-shadow: none !important;
    }

    .wa-input-pill input::placeholder { color: var(--wa-meta); }

    .wa-send-circle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: none;
      background-color: var(--wa-accent);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
      transition: transform 0.15s ease;
    }
    .wa-send-circle:active { transform: scale(0.92); }
    .wa-send-circle:disabled { opacity: 0.6; cursor: not-allowed; }

    /* Love Gacha */
    .gacha-stage { margin: 14px 0; }
    .gacha-card-preview {
      position: relative;
      overflow: hidden;
      background: linear-gradient(145deg, rgba(255, 77, 148, 0.16), rgba(139, 92, 246, 0.18));
      border: 1px solid rgba(255, 77, 148, 0.38);
      border-radius: var(--radius-lg);
      padding: 22px 16px;
      text-align: center;
      transition: transform 0.35s ease;
    }

    .gacha-card-preview.spinning {
      animation: cardSpinPop 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes cardSpinPop {
      0% { transform: scale(0.9) rotateY(40deg); }
      60% { transform: scale(1.04) rotateY(-8deg); }
      100% { transform: scale(1) rotateY(0deg); }
    }

    .gacha-shine {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.14), transparent 65%);
      pointer-events: none;
    }

    .gacha-rarity {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.14);
      margin-bottom: 8px;
    }
    .gacha-emoji {
      font-size: 48px;
      margin: 4px 0 8px;
      display: inline-block;
      animation: floatEmoji 2.6s ease-in-out infinite;
    }

    @keyframes floatEmoji {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }

    .gacha-btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }

    .match-inputs {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 12px 0;
    }
    .heart-divider { font-size: 18px; flex-shrink: 0; }
    .beat-heart {
      display: inline-block;
      animation: heartBeat 1.4s ease-in-out infinite;
    }
    @keyframes heartBeat {
      0%, 100% { transform: scale(1); }
      35% { transform: scale(1.24); }
      65% { transform: scale(0.95); }
    }

    .match-result {
      margin-top: 14px;
      padding: 14px;
      border-radius: var(--radius-md);
      background: var(--bg-input);
      border: 1px solid var(--border);
      text-align: center;
    }
    .match-score-circle {
      width: 74px;
      height: 74px;
      margin: 0 auto 8px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 20px;
      font-weight: 800;
      box-shadow: 0 8px 22px rgba(255, 77, 148, 0.35);
    }
    .gacha-inventory { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .inv-item {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 10px;
      font-size: 12px;
    }
    .inv-item strong { display: block; margin: 3px 0; }

    /* FAQ Accordion */
    .faq-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .faq-accordion {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px 14px;
    }

    .faq-accordion summary {
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .faq-accordion summary::-webkit-details-marker { display: none; }
    .faq-accordion summary::after {
      content: '+';
      font-size: 16px;
      color: var(--primary-1);
      font-weight: 800;
    }
    .faq-accordion[open] summary::after {
      content: '−';
    }
    .faq-accordion p {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }

    /* Sidebar Drawer */
    .drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      z-index: 40;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.22s ease;
    }
    .drawer-backdrop.open { opacity: 1; pointer-events: auto; }

    .sidebar-drawer {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: 280px;
      max-width: 82vw;
      background: var(--bg-card-solid);
      border-right: 1px solid var(--border);
      z-index: 50;
      padding: 18px 14px;
      display: flex;
      flex-direction: column;
      transform: translateX(-104%);
      transition: transform 0.25s ease;
    }
    .sidebar-drawer.open { transform: translateX(0); }

    .drawer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .brand-wrap { display: flex; align-items: center; gap: 10px; }
    .brand-logo {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }
    .brand-title { font-weight: 800; font-size: 15px; }
    .brand-sub { font-size: 11px; color: var(--text-muted); }

    .drawer-section-label {
      font-size: 10.5px;
      font-weight: 700;
      color: var(--text-muted);
      letter-spacing: 0.7px;
      margin-bottom: 8px;
      padding-left: 6px;
    }
    .drawer-nav { display: flex; flex-direction: column; gap: 6px; }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 12px;
      border-radius: var(--radius-md);
      border: 1px solid transparent;
      background: transparent;
      color: var(--text);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
    }
    .nav-item.active {
      background: linear-gradient(135deg, rgba(255, 77, 148, 0.18), rgba(139, 92, 246, 0.18));
      border-color: rgba(255, 77, 148, 0.35);
    }
    .nav-icon { font-size: 18px; }
    .nav-text strong { display: block; font-size: 13.5px; }
    .nav-text small { font-size: 11px; color: var(--text-muted); }

    .drawer-footer {
      margin-top: auto;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .status-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      color: var(--text-muted);
    }
    .dot-online { width: 8px; height: 8px; border-radius: 50%; background: var(--success); }

    /* Quotes & Tools Boxes */
    .tempmail-output-box {
      margin-top: 14px;
      padding: 14px;
      border-radius: var(--radius-md);
      background: var(--bg-input);
      border: 1px solid rgba(34, 211, 238, 0.32);
    }

    .tempmail-history-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .tempmail-history-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: var(--bg-input);
      border: 1px solid var(--border);
    }

    .tempmail-history-item strong {
      display: block;
      font-size: 13px;
      word-break: break-word;
    }

    .tempmail-inbox-box {
      margin-top: 12px;
      padding: 12px;
      border-radius: var(--radius-md);
      background: var(--bg-card-solid);
      border: 1px solid var(--border);
    }

    .tempmail-inbox-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      font-size: 13px;
    }

    .tempmail-msg-body {
      font-size: 12px;
      color: var(--text-muted);
      white-space: pre-wrap;
      word-break: break-word;
      max-height: 240px;
      overflow-y: auto;
    }

    .tempmail-history-actions {
      display: flex;
      gap: 6px;
      flex-shrink: 0;
    }

    .tempmail-send-box {
      margin-top: 12px;
      padding: 12px;
      border-radius: var(--radius-md);
      background: var(--bg-card-solid);
      border: 1px solid var(--border);
    }

    .tempmail-send-box:first-child {
      margin-top: 0;
    }

    .tempmail-form-stack {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .tempmail-form-stack input {
      padding: 10px 12px;
      font-size: 12.5px;
    }

    /* Toast */
    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%) translateY(24px);
      background: var(--bg-card-solid);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 10px 16px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      box-shadow: var(--shadow);
      opacity: 0;
      pointer-events: none;
      z-index: 90;
      transition: all 0.22s ease;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

    /* Standard Full-Screen Website Login Page */
    .auth-screen {
      position: relative;
      z-index: 20;
      min-height: 100vh;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px 16px;
    }

    .auth-screen.hidden {
      display: none !important;
    }

    .auth-card {
      width: 100%;
      max-width: 400px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 28px 22px 22px;
      box-shadow: var(--shadow);
    }

    .auth-brand-header {
      text-align: center;
      margin-bottom: 22px;
    }

    .auth-logo-circle {
      width: 56px;
      height: 56px;
      margin: 0 auto 12px;
      border-radius: 16px;
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
    }

    .auth-brand-header h1 {
      font-size: 22px;
      font-weight: 800;
      margin-bottom: 4px;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .auth-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .auth-field label {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--text);
    }

    .auth-pass-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .auth-pass-wrap input {
      padding-right: 44px;
    }

    .auth-eye-btn {
      position: absolute;
      right: 10px;
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 16px;
      cursor: pointer;
      padding: 4px;
    }

    .auth-submit-btn {
      padding: 13px 16px;
      font-size: 14.5px;
      margin-top: 2px;
    }

    .auth-card-footer {
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .auth-subtle-admin-link {
      background: none;
      border: none;
      color: var(--text-muted);
      font-family: inherit;
      font-size: 11px;
      opacity: 0.45;
      cursor: pointer;
    }

    .auth-subtle-admin-link:hover {
      opacity: 0.9;
      text-decoration: underline;
    }

    .hidden-admin-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 8px 10px;
      border-radius: 10px;
      border: 1px dashed var(--border);
      background: var(--bg-input);
      color: var(--text-muted);
      font-family: inherit;
      font-size: 11.5px;
      cursor: pointer;
      opacity: 0.78;
      transition: opacity 0.2s ease, border-color 0.2s ease;
    }

    .hidden-admin-trigger:hover,
    .hidden-admin-trigger:active {
      opacity: 1;
      border-color: var(--primary-1);
      color: var(--text);
    }

    /* Welcome Member VIP Bar & Animated Splash */
    .member-welcome-bar {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px !important;
      padding: 10px 12px !important;
      margin-bottom: 10px !important;
      border-radius: 18px !important;
      background: linear-gradient(135deg, rgba(255, 77, 148, 0.18), rgba(139, 92, 246, 0.2), rgba(34, 211, 238, 0.12)) !important;
      border: 1px solid rgba(255, 77, 148, 0.36) !important;
      box-shadow: 0 8px 24px rgba(255, 77, 148, 0.16) !important;
      position: relative;
      overflow: hidden;
    }

    .mwb-left {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 10px !important;
      min-width: 0;
      flex: 1;
    }

    .mwb-avatar {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 38px !important;
      height: 38px !important;
      min-width: 38px !important;
      border-radius: 50% !important;
      background: linear-gradient(135deg, #ff4d94, #8b5cf6) !important;
      color: #ffffff !important;
      font-weight: 800 !important;
      font-size: 15px !important;
      line-height: 1 !important;
      box-shadow: 0 0 14px rgba(255, 77, 148, 0.45);
    }

    .mwb-info {
      display: flex !important;
      flex-direction: column !important;
      gap: 2px !important;
      min-width: 0;
      flex: 1;
    }

    .mwb-title-row {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 6px !important;
      flex-wrap: wrap;
    }

    .mwb-name {
      font-size: 13.5px !important;
      font-weight: 800 !important;
      color: #ff8ec0 !important;
      line-height: 1.25;
    }

    [data-theme="light"] .mwb-name {
      color: #be185d !important;
    }

    .mwb-vip-tag {
      display: inline-block !important;
      font-size: 9.5px !important;
      font-weight: 800 !important;
      padding: 2px 7px !important;
      border-radius: 999px !important;
      background: rgba(255, 77, 148, 0.24) !important;
      color: #ff9ec9 !important;
      border: 1px solid rgba(255, 77, 148, 0.4) !important;
      line-height: 1.2;
    }

    [data-theme="light"] .mwb-vip-tag {
      background: rgba(219, 39, 119, 0.14) !important;
      color: #be185d !important;
    }

    .mwb-sub {
      display: block !important;
      font-size: 11px !important;
      color: var(--text-muted) !important;
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .mwb-right {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 6px !important;
      flex-shrink: 0;
    }

    .mwb-live-pill {
      display: inline-flex !important;
      align-items: center !important;
      gap: 5px !important;
      padding: 4px 8px !important;
      border-radius: 999px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      background: rgba(37, 211, 102, 0.14) !important;
      color: #4ade80 !important;
      border: 1px solid rgba(37, 211, 102, 0.3) !important;
    }

    .mwb-dot {
      display: inline-block !important;
      width: 6px !important;
      height: 6px !important;
      border-radius: 50% !important;
      background: #4ade80 !important;
    }

    .mwb-spark-btn {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 34px !important;
      height: 34px !important;
      min-width: 34px !important;
      border-radius: 10px !important;
      border: 1px solid rgba(255, 255, 255, 0.18) !important;
      background: rgba(255, 255, 255, 0.08) !important;
      font-size: 15px !important;
      line-height: 1 !important;
      cursor: pointer;
      transition: transform 0.15s ease;
    }
    .mwb-spark-btn:active { transform: scale(0.9); }

    /* Welcome Splash Modal */
    .welcome-splash-backdrop {
      position: fixed;
      inset: 0;
      z-index: 85;
      background: rgba(7, 6, 14, 0.78);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
    }

    .welcome-splash-backdrop.hidden {
      display: none !important;
    }

    .welcome-splash-card {
      position: relative;
      width: 100%;
      max-width: 390px;
      background: var(--bg-card-solid);
      border: 1px solid rgba(255, 77, 148, 0.45);
      border-radius: 24px;
      padding: 26px 20px 20px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(255, 77, 148, 0.28);
      overflow: hidden;
    }

    .welcome-aurora-ring {
      position: absolute;
      top: -60px;
      left: 50%;
      transform: translateX(-50%);
      width: 240px;
      height: 140px;
      background: radial-gradient(circle, rgba(255, 77, 148, 0.38), rgba(139, 92, 246, 0.22), transparent 70%);
      pointer-events: none;
    }

    .welcome-crown-badge {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: linear-gradient(135deg, rgba(255, 77, 148, 0.22), rgba(139, 92, 246, 0.24));
      border: 1px solid rgba(255, 77, 148, 0.35);
      color: #ff8ec0;
      margin-bottom: 12px;
    }

    .welcome-avatar-orb {
      width: 66px;
      height: 66px;
      margin: 0 auto 12px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ff4d94, #8b5cf6);
      color: #fff;
      font-size: 28px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .welcome-gradient-title {
      font-size: 20px;
      font-weight: 800;
      margin-bottom: 6px;
      color: #ff8ec0;
    }

    .welcome-subtext {
      font-size: 12.5px;
      color: var(--text-muted);
      line-height: 1.5;
      margin-bottom: 14px;
    }

    .welcome-stats-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .w-pill {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 8px 6px;
    }

    .w-pill span {
      display: block;
      font-size: 10px;
      color: var(--text-muted);
    }

    .w-pill strong {
      display: block;
      font-size: 12px;
      margin-top: 2px;
    }

    /* Upgraded Admin Panel */
    .admin-hero-glow {
      border-color: rgba(139, 92, 246, 0.32);
    }

    .admin-kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .admin-kpi-card {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px 8px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }

    .admin-kpi-card::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 15%;
      right: 15%;
      height: 2px;
      background: linear-gradient(90deg, var(--primary-1), var(--cyan));
    }

    .kpi-icon {
      display: block;
      font-size: 16px;
      margin-bottom: 4px;
    }

    .admin-kpi-card strong {
      display: block;
      font-size: 18px;
      font-weight: 800;
    }

    .admin-kpi-card small {
      font-size: 10.5px;
      color: var(--text-muted);
    }

    .admin-filter-row {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }

    .admin-filter-pill {
      padding: 5px 11px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text-muted);
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    .admin-filter-pill.active {
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      color: #fff;
      border-color: transparent;
    }

    .admin-log-card {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-left: 3px solid var(--cyan);
    }

    .admin-log-card.log-member { border-left-color: #25d366; }
    .admin-log-card.log-admin { border-left-color: #ff4d94; }
    .admin-log-card.log-logout { border-left-color: #f59e0b; }

    .log-badge {
      display: inline-block;
      font-size: 9.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 6px;
      background: rgba(34, 211, 238, 0.16);
      color: var(--cyan);
      margin-right: 5px;
    }

    .log-member .log-badge { background: rgba(37, 211, 102, 0.16); color: #4ade80; }
    .log-admin .log-badge { background: rgba(255, 77, 148, 0.18); color: #ff7eb3; }
    .log-logout .log-badge { background: rgba(245, 158, 11, 0.18); color: #fbbf24; }

    .admin-template-card {
      padding: 14px;
      border-radius: var(--radius-lg);
      background: var(--bg-card-solid);
      border: 1px solid rgba(34, 211, 238, 0.25);
    }

    .email-preview-card {
      margin-top: 12px;
      border-radius: var(--radius-md);
      background: var(--bg-input);
      border: 1px solid var(--border);
      padding: 12px;
    }

    .email-preview-top {
      display: flex;
      align-items: center;
      gap: 5px;
      padding-bottom: 8px;
      margin-bottom: 8px;
      border-bottom: 1px solid var(--border);
    }

    .email-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      display: inline-block;
    }
    .email-dot.red { background: #fb7185; }
    .email-dot.yellow { background: #fbbf24; }
    .email-dot.green { background: #4ade80; }

    .email-subject-bar {
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--bg-card-solid);
      border: 1px solid var(--border);
      margin-bottom: 8px;
    }

    .email-subject-bar strong {
      display: block;
      font-size: 13px;
      margin-top: 2px;
    }

    .email-body-pre {
      font-family: inherit;
      font-size: 12.5px;
      line-height: 1.55;
      color: var(--text);
      white-space: pre-wrap;
      word-break: break-word;
      background: var(--bg-card-solid);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
    }

    /* Profile Stalker Pro Upgrade */
    .stalk-recent-wrap {
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px solid var(--border);
    }

    .stalk-recent-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }

    .stalk-recent-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .stalk-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    .stalk-chip:active { transform: scale(0.95); }
    .stalk-chip:hover { border-color: var(--primary-1); }

    .stalk-pro-card {
      padding: 0 0 18px;
      overflow: hidden;
    }

    .stalk-banner-cover {
      position: relative;
      height: 92px;
      background: linear-gradient(135deg, rgba(255, 77, 148, 0.45), rgba(139, 92, 246, 0.5), rgba(34, 211, 238, 0.35));
      background-size: cover;
      background-position: center;
    }

    .stalk-banner-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(9, 8, 16, 0.25) 0%, rgba(9, 8, 16, 0.72) 100%);
    }

    .stalk-banner-top {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
    }

    .stalk-platform-pill {
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(12, 10, 22, 0.75);
      backdrop-filter: blur(8px);
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      border: 1px solid rgba(255, 255, 255, 0.18);
    }

    .stalk-close-pill {
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(251, 113, 133, 0.22);
      border: 1px solid rgba(251, 113, 133, 0.42);
      color: #ffe4e8;
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }

    .stalk-identity-block {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: flex-end;
      gap: 12px;
      padding: 0 16px;
      margin-top: -34px;
      margin-bottom: 12px;
    }

    .stalk-avatar-ring {
      width: 78px;
      height: 78px;
      border-radius: 50%;
      padding: 3px;
      background: linear-gradient(135deg, var(--primary-1), var(--cyan));
      flex-shrink: 0;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);
    }

    .stalk-avatar-pro {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      background: var(--bg-card-solid);
      display: block;
    }

    .stalk-identity-text {
      min-width: 0;
      flex: 1;
      padding-bottom: 2px;
    }

    .stalk-identity-text h3 {
      font-size: 16.5px;
      font-weight: 800;
      line-height: 1.25;
    }

    .stalk-privacy-pill {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(37, 211, 102, 0.16);
      color: #4ade80;
      border: 1px solid rgba(37, 211, 102, 0.3);
    }

    .stalk-privacy-pill.is-private {
      background: rgba(245, 158, 11, 0.18);
      color: #fbbf24;
      border-color: rgba(245, 158, 11, 0.35);
    }

    .stalk-handle-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 3px;
      flex-wrap: wrap;
    }

    .stalk-mini-copy {
      padding: 2px 8px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--bg-input);
      color: var(--text-muted);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .stalk-bio-box {
      margin: 0 16px 12px;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      background: var(--bg-input);
      border: 1px solid var(--border);
    }

    .stalk-bio-box .profile-bio {
      margin-top: 0;
      font-size: 12.8px;
    }

    .stalk-stats-4grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      padding: 0 16px;
    }

    .stalk-stats-4grid .stat-box {
      padding: 10px 4px;
    }

    .stalk-stats-4grid .stat-box strong {
      font-size: 14.5px;
    }

    .stalk-stats-4grid .stat-box span {
      font-size: 10px;
    }

    .stalk-stat-highlight {
      border-color: rgba(255, 77, 148, 0.38);
      background: linear-gradient(145deg, rgba(255, 77, 148, 0.14), rgba(139, 92, 246, 0.14));
    }

    .stalk-insight-strip {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      padding: 0 16px;
      margin-top: 8px;
    }

    .insight-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      background: rgba(34, 211, 238, 0.08);
      border: 1px solid rgba(34, 211, 238, 0.24);
      font-size: 11px;
    }

    .insight-item span {
      color: var(--text-muted);
    }

    .insight-item strong {
      color: var(--cyan);
      font-weight: 800;
    }

    .stalk-pro-card .extra-meta-grid {
      padding: 0 16px;
      margin-top: 8px;
    }

    .stalk-pro-card .meta-item.span-2 {
      grid-column: span 2;
    }

    .stalk-action-bar {
      display: grid;
      grid-template-columns: 1.3fr 1fr 1fr;
      gap: 7px;
      padding: 0 16px;
      margin-top: 12px;
    }

    .stalk-action-bar a,
    .stalk-action-bar button {
      padding: 10px 8px;
      font-size: 12px;
    }

    /* Stalker Video Gallery & Inline Player */
    .stalk-videos-section {
      margin-top: 14px;
      padding: 14px 16px 0;
      border-top: 1px solid var(--border);
    }

    .stalk-videos-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }

    .stalk-videos-header h4 {
      font-size: 14px;
      font-weight: 800;
    }

    .stalk-inline-player {
      background: var(--bg-input);
      border: 1px solid rgba(255, 77, 148, 0.36);
      border-radius: var(--radius-md);
      padding: 10px;
      margin-bottom: 12px;
    }

    .stalk-player-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }

    .stalk-inline-player video {
      width: 100%;
      max-height: 340px;
      border-radius: 10px;
      background: #000;
      display: block;
      margin-bottom: 8px;
    }

    .stalk-player-actions {
      display: grid;
      grid-template-columns: 1.3fr 1fr;
      gap: 8px;
    }

    .stalk-videos-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px;
    }

    .stalk-vid-card {
      position: relative;
      border-radius: 11px;
      overflow: hidden;
      background: #12101f;
      border: 1px solid var(--border);
      aspect-ratio: 9 / 14;
      cursor: pointer;
      padding: 0;
      text-align: left;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }

    .stalk-vid-card:active {
      transform: scale(0.96);
    }

    .stalk-vid-card.playing {
      border: 2px solid var(--primary-1);
      box-shadow: 0 0 14px rgba(255, 77, 148, 0.45);
    }

    .stalk-vid-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .stalk-vid-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(0, 0, 0, 0.08) 35%, rgba(0, 0, 0, 0.85) 100%);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 6px;
    }

    .stalk-vid-play-badge {
      align-self: flex-end;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(15, 13, 28, 0.72);
      color: #fff;
      font-size: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(255, 255, 255, 0.22);
    }

    .stalk-vid-meta {
      color: #fff;
    }

    .stalk-vid-views {
      display: block;
      font-size: 10.5px;
      font-weight: 800;
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
    }

    .stalk-vid-caption {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      font-size: 9.5px;
      line-height: 1.25;
      color: rgba(255, 255, 255, 0.86);
      margin-top: 2px;
    }
  `;


    .stalk-intel-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 10px;
    }

    .stalk-intel-box {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 10px;
    }

    .stalk-intel-box span {
      display: block;
      font-size: 10.5px;
      color: var(--text-muted);
      margin-bottom: 3px;
    }

    .stalk-intel-box strong {
      display: block;
      font-size: 13px;
      font-weight: 800;
      color: var(--text);
    }

    .stalk-intel-box small {
      display: block;
      font-size: 10px;
      color: var(--cyan);
      margin-top: 2px;
    }

    .stalk-vid-fallback-note {
      background: var(--bg-input);
      border: 1px dashed rgba(255, 77, 148, 0.4);
      border-radius: var(--radius-sm);
      padding: 10px 12px;
      margin-bottom: 10px;
      font-size: 11.5px;
      color: var(--text-muted);
      line-height: 1.45;
    }


    .tab-strip.tab-strip-8 {
      grid-template-columns: repeat(8, 1fr);
      gap: 3px;
    }

    .tab-strip.tab-strip-8 .tab-pill {
      padding: 7px 1px;
      font-size: 9.6px;
    }

    .music-now-card {
      margin-top: 14px;
      padding: 14px;
      border-radius: var(--radius-md);
      background: var(--bg-input);
      border: 1px solid rgba(255, 77, 148, 0.3);
    }

    .music-now-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .music-controls-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .music-mode-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 10px;
    }

    .stalk-mini-copy.active-mode {
      background: linear-gradient(135deg, var(--primary-1), var(--primary-2));
      color: #fff;
      border-color: transparent;
    }

    .lyric-editor-frame {
      border-radius: var(--radius-md);
      background: #0d0c18;
      border: 1px solid rgba(139, 92, 246, 0.42);
      overflow: hidden;
      box-shadow: inset 0 0 28px rgba(255, 77, 148, 0.08);
    }

    .lyric-editor-topbar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.04);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .lyric-file-label {
      margin-left: 6px;
      font-size: 11px;
      font-weight: 700;
      color: var(--cyan);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .lyric-code-body {
      padding: 16px 14px;
      min-height: 124px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .lyric-line-dim {
      font-size: 11.5px;
      color: rgba(162, 158, 185, 0.65);
    }

    .lyric-line-active {
      font-size: 15px;
      font-weight: 800;
      color: #ff8ec0;
      text-shadow: 0 0 16px rgba(255, 77, 148, 0.45);
      line-height: 1.45;
      animation: lyricPop 0.35s ease;
    }

    @keyframes lyricPop {
      0% { opacity: 0.25; transform: translateY(5px) scale(0.98); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    .lyric-line-next {
      font-size: 12px;
      color: rgba(34, 211, 238, 0.78);
    }

    .lyric-terminal-bar {
      padding: 6px 12px;
      background: rgba(255, 77, 148, 0.12);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 10.5px;
      font-weight: 700;
      color: #f6f5fb;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .playlist-row-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: var(--bg-input);
      border: 1px solid var(--border);
      cursor: pointer;
      transition: border-color 0.16s ease;
    }

    .playlist-row-card.playing {
      border-color: var(--primary-1);
      background: rgba(255, 77, 148, 0.12);
    }


    .music-hero-glow {
      border-color: rgba(255, 77, 148, 0.36);
      box-shadow: 0 18px 42px rgba(255, 77, 148, 0.14);
    }

    .lyric-editor-topbar {
      justify-content: space-between;
    }

    .music-eq-bars {
      display: inline-flex;
      align-items: flex-end;
      gap: 3px;
      height: 14px;
    }

    .music-eq-bars span {
      width: 3px;
      height: 4px;
      border-radius: 99px;
      background: linear-gradient(180deg, var(--cyan), var(--primary-1));
      transition: height 0.2s ease;
    }

    .lyric-editor-frame.is-playing .music-eq-bars span:nth-child(1) { animation: eqBounce 0.55s ease-in-out infinite alternate; }
    .lyric-editor-frame.is-playing .music-eq-bars span:nth-child(2) { animation: eqBounce 0.42s ease-in-out infinite alternate 0.12s; }
    .lyric-editor-frame.is-playing .music-eq-bars span:nth-child(3) { animation: eqBounce 0.65s ease-in-out infinite alternate 0.24s; }
    .lyric-editor-frame.is-playing .music-eq-bars span:nth-child(4) { animation: eqBounce 0.48s ease-in-out infinite alternate 0.08s; }
    .lyric-editor-frame.is-playing .music-eq-bars span:nth-child(5) { animation: eqBounce 0.58s ease-in-out infinite alternate 0.18s; }

    @keyframes eqBounce {
      0% { height: 4px; }
      100% { height: 14px; }
    }

    .lyric-code-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 4px 6px;
      border-radius: 8px;
    }

    .lyric-code-row.active {
      background: linear-gradient(90deg, rgba(255, 77, 148, 0.16), rgba(34, 211, 238, 0.08));
      border-left: 3px solid var(--primary-1);
    }

    .lyric-ln {
      font-size: 11px;
      color: rgba(162, 158, 185, 0.45);
      user-select: none;
      min-width: 18px;
      padding-top: 2px;
    }

  const styleEl = document.createElement('style');
  styleEl.id = 'lovehub-dynamic-styles';
  styleEl.textContent = cssRules;
  document.head.appendChild(styleEl);
})();
