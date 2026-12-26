/* ========================================
   A. SCHALE 入場動畫（開機序列）
   SCHALE OS × Minecraft 伺服器 × Discord Bot
   點擊可跳過；同一分頁只播一次；尊重 prefers-reduced-motion
   ======================================== */
(function createBootScreen() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
        if (sessionStorage.getItem('schale-boot-played')) return;
        sessionStorage.setItem('schale-boot-played', '1');
    } catch (e) { /* sessionStorage 不可用就照播 */ }

    var boot = document.createElement('div');
    boot.id = 'schale-boot-screen';
    boot.innerHTML =
        '<div class="boot-panel boot-panel-top"></div>' +
        '<div class="boot-panel boot-panel-bottom"></div>' +
        '<div class="boot-grid"></div>' +
        '<div class="boot-scanline"></div>' +
        '<div class="boot-content">' +
            '<div class="boot-halo"><span class="halo-ring halo-ring-1"></span><span class="halo-ring halo-ring-2"></span>' +
                '<div class="boot-cube"><svg class="mc-cube" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 96,27 50,50 4,27" fill="#62b84b"/><polygon points="4,27 50,50 50,97 4,74" fill="#8a5a33"/><polygon points="96,27 50,50 50,97 96,74" fill="#6e4525"/><polygon points="50,4 96,27 50,50 4,27" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/><g fill="rgba(255,255,255,.22)"><rect x="38" y="16" width="9" height="5"/><rect x="58" y="24" width="9" height="5"/><rect x="24" y="26" width="9" height="5"/></g><g fill="rgba(0,0,0,.2)"><rect x="14" y="44" width="8" height="8"/><rect x="30" y="62" width="8" height="8"/><rect x="62" y="58" width="8" height="8"/><rect x="76" y="40" width="8" height="8"/></g><polygon points="4,27 50,50 50,60 4,37" fill="#57a843"/><polygon points="96,27 50,50 50,60 96,37" fill="#4c9440"/></svg></div>' +
            '</div>' +
            '<div class="boot-title" data-text="SCHALE">SCHALE</div>' +
            '<div class="boot-tagline">未來機關 · Where All Miracles Begin</div>' +
            '<div class="boot-log"></div>' +
            '<div class="boot-progress"><span class="boot-bar"></span></div>' +
            '<div class="boot-percent">0%</div>' +
            '<div class="boot-skip">CLICK TO SKIP</div>' +
        '</div>';
    document.body.appendChild(boot);
    document.body.classList.add('boot-locked');

    var lines = [
        '> SCHALE OS v2.0 ............ OK',
        '> Minecraft server ........... ONLINE',
        '> Discord bot ................ CONNECTED',
        '> BGM playlist ............... LOADED',
        '> Welcome back, Sensei.'
    ];
    var logEl = boot.querySelector('.boot-log');
    var barEl = boot.querySelector('.boot-bar');
    var pctEl = boot.querySelector('.boot-percent');
    var total = 2100, start = null, done = false;

    lines.forEach(function (line, i) {
        setTimeout(function () {
            if (done) return;
            var div = document.createElement('div');
            div.className = 'boot-log-line' + (i === lines.length - 1 ? ' boot-log-final' : '');
            div.textContent = line;
            logEl.appendChild(div);
        }, 250 + i * 340);
    });

    function tick(ts) {
        if (done) return;
        if (!start) start = ts;
        var p = Math.min(100, Math.round((ts - start) / total * 100));
        barEl.style.width = p + '%';
        pctEl.textContent = p + '%';
        if (p < 100) requestAnimationFrame(tick);
        else finish();
    }
    requestAnimationFrame(tick);

    function finish() {
        if (done) return;
        done = true;
        boot.classList.add('boot-exit');
        document.body.classList.remove('boot-locked');
        setTimeout(function () { boot.remove(); }, 900);
    }
    boot.addEventListener('click', finish);
    setTimeout(finish, 4000); // 保險
})();

/* ========================================
   E. BGM 播放狀態追蹤（供 CSS 動畫使用）
   ======================================== */
(function initBgmWatcher() {
    const bgm = document.getElementById('bgm');
    const btn = document.getElementById('bgm-control') || document.querySelector('#bgm-control, [onclick*="BgmControl"]');
    if (!bgm) return;

    let wasPlaying = bgm.paused ? false : true;

    function toggleClass() {
        const playing = !bgm.paused;
        if (playing && !wasPlaying) {
            document.body.classList.add('ba-playing');
        } else if (!playing && wasPlaying) {
            document.body.classList.remove('ba-playing');
        }
        wasPlaying = playing;
    }

    if (btn) {
        btn.addEventListener('click', toggleClass);
    }
    bgm.addEventListener('play', toggleClass);
    bgm.addEventListener('pause', toggleClass);
})();

/* ========================================
   F. 伺服器介紹頁：捲動進場動畫 + 複製地址
   ======================================== */
(function initServerPage() {
    function setup() {
        var items = document.querySelectorAll('.sv-reveal:not(.sv-in)');
        items.forEach(function (el) { el.classList.add('sv-anim'); });
        if (items.length && 'IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry, i) {
                    if (entry.isIntersecting) {
                        entry.target.style.transitionDelay = (i * 90) + 'ms';
                        entry.target.classList.add('sv-in');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            items.forEach(function (el) { io.observe(el); });
        } else {
            items.forEach(function (el) { el.classList.add('sv-in'); });
        }
        var btn = document.getElementById('sv-copy-btn');
        if (btn && !btn.dataset.bound) {
            btn.dataset.bound = '1';
            btn.addEventListener('click', function () {
                var addr = document.getElementById('sv-addr-text').textContent.trim();
                function ok() {
                    btn.textContent = '已複製 ✓';
                    setTimeout(function () { btn.textContent = '複製地址'; }, 1600);
                }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(addr).then(ok).catch(function () {});
                } else {
                    var ta = document.createElement('textarea');
                    ta.value = addr;
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); ok(); } catch (e) {}
                    ta.remove();
                }
            });
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
    document.addEventListener('pjax:success', setup);
})();
