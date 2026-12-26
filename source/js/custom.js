/* 入場：元素已內嵌在 HTML 首屏，JS 只負責退場 */
(function bootScreen() {
    var boot = document.getElementById('schale-boot-screen');
    if (!boot) return;
    var done = false;
    function finish() {
        if (done) return;
        done = true;
        boot.classList.add('boot-exit');
        setTimeout(function () { boot.remove(); }, 650);
    }
    boot.addEventListener('click', finish);
    setTimeout(finish, 1150);
    setTimeout(finish, 3500);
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

/* 雙風格切換：蔚藍檔案 (ba) / 明日方舟原版配色 (arknights) */
window.StyleMode = (function () {
    function apply(style) {
        document.documentElement.classList.add('style-transitioning');
        setTimeout(function () { document.documentElement.classList.remove('style-transitioning'); }, 650);
        document.documentElement.setAttribute('data-style', style);
        var menuMap = { 'Home': '首頁', 'Archives': '文章', 'Server': '伺服器' };
        document.querySelectorAll('.navItemTitle').forEach(function (el) {
            if (el.children.length) return; // 搜尋框的 span 裡有 input，不可動 textContent
            if (!el.dataset.baText) el.dataset.baText = el.textContent.trim();
            el.textContent = style === 'arknights' ? (menuMap[el.dataset.baText] || el.dataset.baText) : el.dataset.baText;
        });
        var fav = document.querySelector('link[rel="icon"]');
        if (fav) {
            if (!fav.dataset.baHref) fav.dataset.baHref = fav.getAttribute('href');
            fav.href = style === 'arknights' ? '/img/faction/1.png' : fav.dataset.baHref;
        }
        var btn = document.getElementById('style-mode');
        if (btn) btn.textContent = style === 'arknights' ? '方舟' : 'BA';
        var orig = document.getElementById('ark-original-css');
        if (orig) orig.disabled = style !== 'arknights';
        document.querySelectorAll('aside a[href*="hexo-theme-arknights"]').forEach(function (a) {
            a.textContent = style === 'arknights' ? 'Arknights' : 'Blue Archive';
        });
        try { localStorage.setItem('schale-style', style); } catch (e) {}
        var root = document.documentElement;
        if (style === 'arknights') {
            root.style.setProperty('--light-background', "url('https://media.prts.wiki/6/63/%E5%9C%BA%E6%99%AF_%E6%BE%84%E7%A9%BA.png')");
            root.style.setProperty('--dark-background', "url('https://img.moegirl.org.cn/common/5/5e/Ak_bg_corridor.png')");
        } else if (window.__restoreBackground) {
            window.__restoreBackground();
        }
        document.querySelectorAll('aside img').forEach(function (img) {
            if (!img.dataset.baSrc) img.dataset.baSrc = img.getAttribute('src');
            img.src = style === 'arknights'
                ? 'https://ak.hypergryph.com/assets/index/images/ak/pc/faction/1.png'
                : img.dataset.baSrc;
        });
    }
    function current() {
        try { return localStorage.getItem('schale-style') || 'ba'; } catch (e) { return 'ba'; }
    }
    apply(current());
    document.addEventListener('pjax:success', function () { apply(current()); });
    return {
        toggle: function () {
            var next = current() === 'arknights' ? 'ba' : 'arknights';
            var fade = document.getElementById('style-fade');
            if (!fade) {
                fade = document.createElement('div');
                fade.id = 'style-fade';
                document.body.appendChild(fade);
            }
            if (fade.dataset.busy) return;
            fade.dataset.busy = '1';
            requestAnimationFrame(function () { fade.classList.add('on'); });
            setTimeout(function () {
                apply(next);
                requestAnimationFrame(function () {
                    setTimeout(function () {
                        fade.classList.remove('on');
                        setTimeout(function () { delete fade.dataset.busy; }, 750);
                    }, 60);
                });
            }, 460);
        }
    };
})();

/* pjax 殘影清理：display:none 的子元素不會觸發 animationend，
   sideBySide 會永遠不移除舊內容，逾時強制清掉 */
function sweepPjaxGhosts() {
    var now = Date.now();
    document.querySelectorAll('article .js-Pjax-remove').forEach(function (el) {
        if (!el.dataset.ghostSince) el.dataset.ghostSince = now;
        else if (now - Number(el.dataset.ghostSince) > 700) el.remove();
    });
    if (!document.querySelector('article .js-Pjax-remove')) {
        document.querySelectorAll('article .pjax-in').forEach(function (el) {
            el.classList.remove('pjax-in', 'js-Pjax-add');
            el.removeAttribute('data-pjax-classes');
        });
    }
    var btn = document.getElementById('style-mode');
    var style = document.documentElement.getAttribute('data-style') || 'ba';
    var want = style === 'arknights' ? '方舟' : 'BA';
    if (btn && btn.textContent !== want) btn.textContent = want;
}
setInterval(sweepPjaxGhosts, 400);
document.addEventListener('pjax:complete', function () { setTimeout(sweepPjaxGhosts, 750); });

/* 架構圖：點清單高亮對應層、拖曳旋轉 */
(function archDiagram() {
    function init() {
        var scene = document.getElementById('arch-scene');
        var world = document.getElementById('arch-world');
        if (!scene || !world || scene.dataset.archInit) return;
        scene.dataset.archInit = '1';
        document.querySelectorAll('.arch-list button').forEach(function (btn) {
            btn.addEventListener('click', function () {
                document.querySelectorAll('.arch-list button, .arch-layer, .arch-side').forEach(function (el) {
                    el.classList.toggle('active', el.dataset.arch === btn.dataset.arch);
                });
            });
        });
        var dragging = false, startX = 0, rotZ = -37;
        scene.addEventListener('pointerdown', function (e) {
            dragging = true; startX = e.clientX;
            world.classList.add('dragging');
            scene.setPointerCapture(e.pointerId);
        });
        scene.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            var z = Math.max(-56, Math.min(-20, rotZ + (e.clientX - startX) * 0.25));
            world.style.transform = 'rotateX(57deg) rotateZ(' + z + 'deg)';
            world.dataset.rotZ = z;
        });
        ['pointerup', 'pointercancel'].forEach(function (ev) {
            scene.addEventListener(ev, function () {
                dragging = false;
                rotZ = Number(world.dataset.rotZ || rotZ);
            });
        });
    }
    init();
    document.addEventListener('pjax:complete', function () { setTimeout(init, 60); });
})();
