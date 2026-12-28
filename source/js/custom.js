/* 入場：元素已內嵌在 HTML 首屏，JS 只負責退場 */
(function bootScreen() {
    var boot = document.getElementById('schale-boot-screen');
    if (!boot) return;
    var done = false;
    function finish() {
        if (done) return;
        done = true;
        boot.classList.add('boot-exit');
        setTimeout(function () { boot.remove(); }, 380);
    }
    boot.addEventListener('click', finish);
    setTimeout(finish, 600);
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
                        entry.target.style.transitionDelay = (i * 45) + 'ms';
                        entry.target.classList.add('sv-in');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.01, rootMargin: '0px 0px 12% 0px' });
            items.forEach(function (el) { io.observe(el); });
            /* 保險：IO 沒觸發也不能讓內容一直隱藏 */
            setTimeout(function () {
                document.querySelectorAll('.sv-reveal.sv-anim:not(.sv-in)').forEach(function (el) {
                    el.classList.add('sv-in');
                });
            }, 3500);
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
    /* 保險巡檢：pjax 事件沒觸發時，新段落出現就自動 setup */
    setInterval(function () {
        if (document.querySelector('.sv-reveal:not(.sv-anim)')) setup();
    }, 2500);
})();

/* 雙風格切換：蔚藍檔案 (ba) / 明日方舟原版配色 (arknights) */
window.StyleMode = (function () {
    function apply(style) {
        /* 圓形擴散揭示期間不要再跑全元素色彩漸變（.55s），
           否則快照掀開後真實 DOM 還在漸變，就是雙重曝光疊影 */
        if (!document.documentElement.classList.contains('vt-circle')) {
            document.documentElement.classList.add('style-transitioning');
            setTimeout(function () { document.documentElement.classList.remove('style-transitioning'); }, 400);
        }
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
            root.style.setProperty('--light-background', "url('https://media.prts.wiki/thumb/6/63/%E5%9C%BA%E6%99%AF_%E6%BE%84%E7%A9%BA.png/800px-%E5%9C%BA%E6%99%AF_%E6%BE%84%E7%A9%BA.png')");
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
            /* 圓形擴散揭示（View Transitions，手機也走圓形，疊影已修）；
               不支援時 __vtCircle 內部 fallback 快速遮罩，reduced-motion 走原淡入 */
            if (window.__vtCircle && window.__vtCircle(document.getElementById('style-mode'), function () { apply(next); }, { circle: true })) {
                return;
            }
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
                        setTimeout(function () { delete fade.dataset.busy; }, 380);
                    }, 30);
                });
            }, 170);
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
setInterval(sweepPjaxGhosts, 1000);
document.addEventListener('pjax:complete', function () { setTimeout(sweepPjaxGhosts, 750); });

/* 架構圖：Three.js 等角插畫風（參考 Backend Atlas 的 toon shading + 描邊做法） */
(function archDiagram() {
    var NODES = [
        { id: 'player',    kind: 'monitor', label: '玩家',         sub: 'JAVA 1.21.11',        y: 1.35,  x: -3.6,   color: 0xf2f4f6 },
        { id: 'tailscale', kind: 'ring',    label: 'Tailscale',    sub: '私人網路',             y: -0.45, x: -1.8,   color: 0x86cdff },
        { id: 'relay',     kind: 'rack',    label: '中繼 CT 103',  sub: '100.101.123.102',     y: 1.35,    x: 0,   color: 0xffd84d },
        { id: 'paper',     kind: 'cube',    label: 'Paper 伺服器', sub: 'LXC 105 · 視距 12', y: -0.45, x: 1.8,  color: 0x5dbb63 },
        { id: 'backup',    kind: 'cylinder',label: '每日備份',     sub: '保留最近 7 份',        y: 1.35, x: 3.6,   color: 0xb8c4d0 },
        { id: 'bot',       kind: 'sphere',  label: 'Discord Bot',  sub: 'LXC 104 · 狀態面板',   y: -2.0, x: 0, color: 0x8b9cf9 }
    ];
    var INTRO = {
        player: ['玩家', '原版 Java 1.21.11 客戶端，填上地址就能連，不用裝任何模組。'],
        tailscale: ['Tailscale', '邀請制私人網路。沒被邀請的人連伺服器的門都看不到。'],
        relay: ['中繼 CT 103', '跑在家裡 Proxmox 的小容器，負責把你的連線轉進伺服器。'],
        paper: ['Paper 伺服器', '跑在家裡 Proxmox 的專用容器 LXC 105（3 核、8GB），區網直連延遲個位數 ms。出生點半徑 2,000 格預生成地圖、視距 12、Chunky、FastAsyncWorldEdit、TAB 延遲顯示與白名單。'],
        backup: ['每日備份', '每天凌晨自動打包三個世界與設定，保留最近 7 份，壞了能回到昨天。'],
        bot: ['Discord Bot', 'LXC 104 上的面板：即時狀態、白名單申請、許願插件、公告，每 30 秒自動更新。']
    };
    function makeLabel(text, sub, color) {
        var c = document.createElement('canvas'); c.width = 512; c.height = 160;
        var g = c.getContext('2d');
        g.beginPath();
        var r = 34;
        g.moveTo(56 + r, 14); g.lineTo(456 - r, 14); g.quadraticCurveTo(456, 14, 456, 14 + r);
        g.lineTo(456, 146 - r); g.quadraticCurveTo(456, 146, 456 - r, 146);
        g.lineTo(56 + r, 146); g.quadraticCurveTo(56, 146, 56, 146 - r);
        g.lineTo(56, 14 + r); g.quadraticCurveTo(56, 14, 56 + r, 14);
        g.closePath();
        g.fillStyle = 'rgba(10, 15, 21, 0.85)'; g.fill();
        g.strokeStyle = color; g.lineWidth = 3; g.stroke();
        g.textAlign = 'center';
        g.fillStyle = '#ffffff';
        g.font = '900 54px "Noto Serif TC", serif';
        g.fillText(text, 256, 68);
        g.fillStyle = color;
        g.font = '500 34px "JetBrains Mono", monospace';
        g.fillText(sub, 256, 120);
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
        sp.scale.set(2.35, 0.73, 1);
        return sp;
    }
    var threePromise = null;
    function ensureThree() {
        if (typeof THREE !== 'undefined') return Promise.resolve(true);
        if (threePromise) return threePromise;
        /* PJAX 換頁插入的 <script> 不會執行，THREE 必須自己載 */
        threePromise = new Promise(function (resolve) {
            var s = document.createElement('script');
            s.src = '/js/vendor/three.min.js?v=20261228c';
            s.onload = function () { resolve(typeof THREE !== 'undefined'); };
            s.onerror = function () { threePromise = null; resolve(false); };
            document.head.appendChild(s);
        });
        return threePromise;
    }
    function showFallback(el) {
        if (el.querySelector('.arch-fallback')) return;
        var fb = document.createElement('div');
        fb.className = 'arch-intro arch-fallback show';
        fb.innerHTML = '<strong>3D 架構圖載入失敗</strong><span>右側清單仍可點選看各元件介紹</span>';
        el.appendChild(fb);
    }
    function init() {
        var el = document.getElementById('arch-scene');
        if (!el || el.dataset.archInit) return;
        if (typeof THREE === 'undefined') {
            var r0 = el.getBoundingClientRect();
            if (r0.bottom < -800 || r0.top > window.innerHeight + 800) return; /* 接近架構圖才載 three 590KB，巡檢會重試 */
            ensureThree().then(function (ok) {
                if (ok) { try { init(); } catch (e) { showFallback(el); } }
                else showFallback(el);
            });
            return;
        }
        el.style.position = 'relative';
        var intro = document.createElement('div');
        intro.className = 'arch-intro';
        intro.innerHTML = '<strong>點任一元件看介紹</strong><span>也可以拖曳旋轉場景</span>';
        el.appendChild(intro);
        var W = el.clientWidth || 560, H = W < 520 ? 420 : 460;
        var renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch (e) {
            intro.remove();
            showFallback(el);
            return;
        }
        el.dataset.archInit = '1';
        window.__archRenderer = renderer;
        var fb = el.querySelector('.arch-fallback');
        if (fb) fb.remove();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.matchMedia('(pointer: fine)').matches ? 2 : 1.25));
        renderer.setSize(W, H);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        el.appendChild(renderer.domElement);
        var scene = new THREE.Scene();
        var aspect = W / H, d = Math.max(3.05, 4.75 / aspect); /* 手機 aspect 小，d 放大才框得住兩側節點與標籤 */
        var camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 0.1, 100);
        camera.position.set(2.6, 4.6, 11);
        camera.lookAt(0, -0.2, 0);
        scene.add(new THREE.AmbientLight(0xffffff, 0.5));
        var key = new THREE.DirectionalLight(0xfff2df, 0.95);
        key.position.set(5, 9, 6);
        key.castShadow = true;
        key.shadow.mapSize.set(W < 520 ? 512 : 1024, W < 520 ? 512 : 1024);
        key.shadow.camera.left = -6; key.shadow.camera.right = 6;
        key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
        key.shadow.radius = 4;
        scene.add(key);
        var fill = new THREE.DirectionalLight(0x86cdff, 0.35);
        fill.position.set(-6, 3, -4); scene.add(fill);
        var gradData = new Uint8Array([90, 170, 255]);
        var gradientMap = new THREE.DataTexture(gradData, 3, 1, THREE.LuminanceFormat);
        gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
        gradientMap.needsUpdate = true;
        var INK = 0x10161d;
        function toon(color) {
            return new THREE.MeshToonMaterial({ color: color, gradientMap: gradientMap });
        }
        function part(geo, color, x, y, z) {
            var m = new THREE.Mesh(geo, toon(color));
            m.castShadow = true;
            m.position.set(x || 0, y || 0, z || 0);
            var hull = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }));
            hull.scale.setScalar(1.045);
            m.add(hull);
            return m;
        }
        function buildNode(n) {
            var g = new THREE.Group();
            if (n.kind === 'monitor') {
                g.add(part(new THREE.BoxGeometry(1.7, 1.05, 0.12), 0x2b3644, 0, 0.18, 0));
                g.add(part(new THREE.BoxGeometry(1.5, 0.86, 0.05), 0x86cdff, 0, 0.18, 0.07));
                g.add(part(new THREE.BoxGeometry(0.16, 0.42, 0.12), 0x2b3644, 0, -0.52, 0));
                g.add(part(new THREE.BoxGeometry(0.85, 0.09, 0.4), 0x2b3644, 0, -0.74, 0.05));
            } else if (n.kind === 'ring') {
                var torus = part(new THREE.TorusGeometry(0.62, 0.17, 14, 40), n.color, 0, 0, 0);
                torus.rotation.x = Math.PI / 2.6;
                g.add(torus);
                g.add(part(new THREE.SphereGeometry(0.2, 20, 16), 0xffffff, 0, 0, 0));
            } else if (n.kind === 'rack') {
                for (var i = 0; i < 3; i++) {
                    g.add(part(new THREE.BoxGeometry(1.55, 0.34, 1.05), i === 1 ? n.color : 0x39465a, 0, -0.4 + i * 0.4, 0));
                    g.add(part(new THREE.SphereGeometry(0.055, 10, 8), 0x5dbb63, 0.62, -0.4 + i * 0.4, 0.55));
                }
            } else if (n.kind === 'cube') {
                g.add(part(new THREE.BoxGeometry(1.35, 0.95, 1.35), 0x8a5a33, 0, -0.22, 0));
                g.add(part(new THREE.BoxGeometry(1.42, 0.34, 1.42), n.color, 0, 0.42, 0));
            } else if (n.kind === 'cylinder') {
                g.add(part(new THREE.CylinderGeometry(0.72, 0.72, 0.95, 28), n.color, 0, 0, 0));
                g.add(part(new THREE.TorusGeometry(0.72, 0.045, 8, 36), 0x7e8fa1, 0, 0.22, 0)).children;
                g.children[g.children.length - 1].rotation.x = Math.PI / 2;
                var band = part(new THREE.TorusGeometry(0.72, 0.045, 8, 36), 0x7e8fa1, 0, -0.22, 0);
                band.rotation.x = Math.PI / 2;
                g.add(band);
            } else if (n.kind === 'sphere') {
                g.add(part(new THREE.SphereGeometry(0.68, 28, 22), n.color, 0, 0, 0));
                g.add(part(new THREE.SphereGeometry(0.13, 14, 12), 0x10161d, -0.24, 0.12, 0.6));
                g.add(part(new THREE.SphereGeometry(0.13, 14, 12), 0x10161d, 0.24, 0.12, 0.6));
            }
            return g;
        }
        var group = new THREE.Group(); scene.add(group);
        var grid = new THREE.GridHelper(15, 30, 0x33506e, 0x1a2836);
        grid.position.y = -3.35;
        grid.material.transparent = true; grid.material.opacity = 0.55;
        group.add(grid);
        var shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(16, 16),
            new THREE.ShadowMaterial({ opacity: 0.32 }));
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = -3.33;
        shadowPlane.receiveShadow = true;
        group.add(shadowPlane);
        var nodes = {};
        NODES.forEach(function (n) {
            var node = buildNode(n);
            node.position.set(n.x, n.y, 0);
            node.userData = { id: n.id, baseY: n.y, color: n.color };
            node.traverse(function (o) { o.userData.nodeId = n.id; });
            var label = makeLabel(n.label, n.sub, '#' + n.color.toString(16).padStart(6, '0'));
            label.position.set(0, 1.12, 0.7);
            node.add(label);
            group.add(node);
            nodes[n.id] = node;
        });
        var links = [['player','tailscale'],['tailscale','relay'],['relay','paper'],['paper','backup'],['relay','bot'],['bot','paper']];
        var flowPts = [];
        links.forEach(function (pair) {
            var a = nodes[pair[0]].position.clone(), b = nodes[pair[1]].position.clone();
            var mid = a.clone().add(b).multiplyScalar(0.5); mid.z += 0.7;
            var curve = new THREE.QuadraticBezierCurve3(a, mid, b);
            group.add(new THREE.Mesh(
                new THREE.TubeGeometry(curve, 28, 0.03, 8, false),
                new THREE.MeshBasicMaterial({ color: 0x51779c, transparent: true, opacity: 0.85 })));
            for (var i = 0; i < 3; i++) flowPts.push({ curve: curve, t: i / 3 });
        });
        var dotGeo = new THREE.BufferGeometry();
        var dotPos = new Float32Array(flowPts.length * 3);
        dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
        group.add(new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: 0xbfe3ff, size: 0.13, transparent: true, opacity: 0.95, depthWrite: false })));
        var ring = new THREE.Mesh(
            new THREE.TorusGeometry(1.15, 0.03, 10, 70),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }));
        ring.rotation.x = Math.PI / 2;
        ring.visible = false;
        group.add(ring);
        var selectedId = null;
        function select(id) {
            selectedId = id;
            document.querySelectorAll('.arch-list button').forEach(function (b) {
                b.classList.toggle('active', b.dataset.arch === id);
            });
            Object.keys(nodes).forEach(function (mid) {
                nodes[mid].scale.setScalar(mid === id ? 1.14 : 1);
                nodes[mid].traverse(function (o) {
                    if (o.isMesh && o.material && o.material.isMeshToonMaterial) {
                        o.material.transparent = mid !== id;
                        o.material.opacity = mid === id ? 1 : 0.45;
                    }
                });
            });
            ring.visible = true;
            ring.position.copy(nodes[id].position);
            ring.position.y -= 0.85;
            ring.material.color.setHex(nodes[id].userData.color);
            intro.innerHTML = '<strong>' + INTRO[id][0] + '</strong><span>' + INTRO[id][1] + '</span>';
            intro.classList.add('show');
        }
        document.querySelectorAll('.arch-list button').forEach(function (btn) {
            btn.addEventListener('click', function () { select(btn.dataset.arch); });
        });
        var raycaster = new THREE.Raycaster();
        var dragging = false, hovering = false, px = 0, py = 0, idle = 0;
        var rotY = 0, rotX = 0, tRotY = 0, tRotX = 0, downAt = null;
        el.addEventListener('pointerenter', function () { hovering = true; idle = 0; });
        el.addEventListener('pointerleave', function () { hovering = false; idle = 0; });
        el.addEventListener('pointerdown', function (e) {
            dragging = true; px = e.clientX; py = e.clientY; idle = 0;
            downAt = [e.clientX, e.clientY];
            el.setPointerCapture(e.pointerId);
        });
        el.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            tRotY = Math.max(-0.55, Math.min(0.55, tRotY + (e.clientX - px) * 0.006));
            tRotX = Math.max(-0.3, Math.min(0.3, tRotX + (e.clientY - py) * 0.004));
            px = e.clientX; py = e.clientY;
        });
        el.addEventListener('pointerup', function (e) {
            dragging = false;
            if (!downAt) return;
            var moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
            downAt = null;
            if (moved > 6) return;
            var rect = el.getBoundingClientRect();
            raycaster.setFromCamera(new THREE.Vector2(
                ((e.clientX - rect.left) / rect.width) * 2 - 1,
                -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
            var hits = raycaster.intersectObjects(Object.values(nodes), true)
                .filter(function (h) { return h.object.type === 'Mesh'; });
            if (hits.length && hits[0].object.userData.nodeId) select(hits[0].object.userData.nodeId);
        });
        camera.zoom = 0.9;
        camera.updateProjectionMatrix();
        var clock = new THREE.Clock();
        var archVisible = true;
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) { archVisible = es[0].isIntersecting; }).observe(el);
        }
        (function animate() {
            if (!document.body.contains(el)) return;
            requestAnimationFrame(animate);
            if (!archVisible || document.hidden) return; /* 離屏不渲染，省電防捲動搶幀 */
            var t = clock.getElapsedTime();
            if (!dragging && !hovering) { idle += 1; if (idle > 240) tRotY = Math.sin(t * 0.3) * 0.07; }
            rotY += (tRotY - rotY) * 0.07;
            rotX += (tRotX - rotX) * 0.07;
            group.rotation.y = rotY;
            group.rotation.x = rotX;
            Object.keys(nodes).forEach(function (id, i) {
                nodes[id].position.y = nodes[id].userData.baseY + Math.sin(t * 1.2 + i * 1.15) * 0.05;
            });
            flowPts.forEach(function (p, i) {
                p.t = (p.t + 0.004) % 1;
                var pt = p.curve.getPoint(p.t);
                dotPos[i * 3] = pt.x; dotPos[i * 3 + 1] = pt.y; dotPos[i * 3 + 2] = pt.z;
            });
            dotGeo.attributes.position.needsUpdate = true;
            if (ring.visible && selectedId) {
                ring.position.y = nodes[selectedId].position.y - 0.85;
                var pulse = 1 + Math.sin(t * 3) * 0.06;
                ring.scale.set(pulse, pulse, 1);
            }
            if (camera.zoom < 1) {
                camera.zoom += (1 - camera.zoom) * 0.035;
                camera.updateProjectionMatrix();
            }
            renderer.render(scene, camera);
        })();
    }
    try { init(); } catch (e) { /* WebGL 不可用時不要中斷後續腳本 */ }
    document.addEventListener('pjax:send', function () {
        /* 離頁釋放 WebGL context，避免多次進出後 context 耗盡導致場景空白 */
        var r = window.__archRenderer;
        if (r) {
            window.__archRenderer = null;
            try { r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); } catch (e) {}
        }
    });
    document.addEventListener('pjax:complete', function () {
        [80, 600, 1600].forEach(function (ms) {
            setTimeout(function () { try { init(); } catch (e) {} }, ms);
        });
    });
    /* 保險巡檢：pjax 事件沒觸發時，場景出現就自動初始化 */
    setInterval(function () {
        var el = document.getElementById('arch-scene');
        if (el && !el.dataset.archInit && !el.querySelector('canvas') && !el.querySelector('.arch-fallback')) {
            var r = el.getBoundingClientRect();
            if (r.bottom < -800 || r.top > window.innerHeight + 800) return; /* 接近才載 three */
            try { init(); } catch (e) {}
        }
    }, 900);
})();

/* ============================================================
   動畫過場升級（2026-12-28）
   圓形擴散切換 / PJAX 共享元素變形 / 幕布換頁 / hover 預載 /
   閱讀進度 / hero 逐行揭示 / 數字滾動 / 聚光燈 / Lenis / GSAP
   守則：內容預設可見、失敗一律 fallback 回原行為。
   ============================================================ */
(function animUpgrade() {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pointerFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var vtOK = typeof document.startViewTransition === 'function';
    var root = document.documentElement;
    if (!pointerFine) {
        var cc = document.getElementById('cursor-container');
        if (cc) cc.remove();
        var dust = document.getElementById('canvas-dust');
        if (dust) dust.style.display = 'none';
        if (window.canvasDusts) canvasDusts.stop();
    }

    /* ---- 3D canvas 快照凍結：避免 View Transitions 截出黑畫面 ---- */
    function freezeCanvas() {
        var canvas = document.querySelector('#arch-scene canvas');
        if (!canvas) return null;
        try {
            var img = document.createElement('img');
            img.src = canvas.toDataURL();
            img.className = 'vt-canvas-freeze';
            var r = canvas.getBoundingClientRect();
            img.style.cssText = 'position:fixed;z-index:1;pointer-events:none;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;';
            document.body.appendChild(img);
            return img;
        } catch (e) { return null; }
    }

    /* ---- 1. 圓形擴散揭示 ---- */
    /* 方舟背景圖先預載：切換瞬間新快照才有圖，不會先空白再跳圖疊影 */
    if ('requestIdleCallback' in window) {
        requestIdleCallback(function () {
            ['https://media.prts.wiki/thumb/6/63/%E5%9C%BA%E6%99%AF_%E6%BE%84%E7%A9%BA.png/800px-%E5%9C%BA%E6%99%AF_%E6%BE%84%E7%A9%BA.png',
             'https://img.moegirl.org.cn/common/5/5e/Ak_bg_corridor.png'].forEach(function (src) {
                var im = new Image(); im.src = src;
            });
        }, { timeout: 4000 });
    }
    var vtBusy = false;
    window.__vtCircle = function (btn, applyFn, opts) {
        if (reduced || vtBusy) return false;
        /* BA↔方舟（opts.circle）手機也走圓形擴散；亮暗切換手機維持快速遮罩不泛白。
           不支援 View Transitions 時一律 fallback 遮罩（手機）或原淡入（桌面）。 */
        var useCircle = vtOK && (pointerFine || (opts && opts.circle));
        if (!useCircle) {
            if (pointerFine) return false;
            /* 手機快速遮罩切換：120ms 蓋住、換、180ms 掀開，短而乾淨。 */
            vtBusy = true;
            var fade = document.getElementById('style-fade');
            if (!fade) {
                fade = document.createElement('div');
                fade.id = 'style-fade';
                document.body.appendChild(fade);
            }
            fade.style.transition = 'opacity .12s ease';
            fade.style.background = document.documentElement.getAttribute('theme-mode') === 'light' ? '#eef2f6' : '#0d1217';
            requestAnimationFrame(function () { fade.classList.add('on'); });
            setTimeout(function () {
                applyFn();
                fade.style.transition = 'opacity .18s ease';
                requestAnimationFrame(function () {
                    fade.classList.remove('on');
                    setTimeout(function () { vtBusy = false; }, 200);
                });
            }, 130);
            return true;
        }
        vtBusy = true;
        var x = window.innerWidth / 2, y = window.innerHeight / 2;
        if (btn) {
            var r = btn.getBoundingClientRect();
            x = r.left + r.width / 2;
            y = r.top + r.height / 2;
        }
        var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 40;
        root.style.setProperty('--vt-x', x + 'px');
        root.style.setProperty('--vt-y', y + 'px');
        root.style.setProperty('--vt-r', radius + 'px');
        root.style.setProperty('--vt-dur', pointerFine ? '.38s' : '.42s');
        /* 凍結版面：兩模式字級/aside 高度不同，切換瞬間版面跳動是疊影來源之一。
           先鎖 main/aside 最小高度與捲動位置，動畫結束才放開。 */
        var mainEl = document.querySelector('main');
        var asideEl = document.querySelector('aside');
        var freezeEls = [];
        [mainEl, asideEl].forEach(function (el) {
            if (!el) return;
            freezeEls.push({ el: el, minHeight: el.style.minHeight });
            el.style.minHeight = el.getBoundingClientRect().height + 'px';
        });
        var scrollTop = mainEl ? mainEl.scrollTop : 0;
        root.classList.add('vt-circle');
        var frozen = freezeCanvas();
        var cleaned = false;
        function cleanup() {
            if (cleaned) return;
            cleaned = true;
            vtBusy = false;
            root.classList.remove('vt-circle');
            freezeEls.forEach(function (f) { f.el.style.minHeight = f.minHeight; });
            if (frozen) frozen.remove();
        }
        try {
            var vt = document.startViewTransition(function () {
                applyFn();
                if (mainEl) mainEl.scrollTop = scrollTop;
            });
            vt.finished.then(cleanup, cleanup);
            setTimeout(cleanup, 900);
        } catch (e) {
            cleanup();
            return false;
        }
        return true;
    };

    /* ---- 2. PJAX 共享元素變形 + 幕布換頁 ---- */
    var pendingMorph = false;
    var pendingNavName = '';
    var curtain = null;
    var curtainTimer = null;

    function ensureCurtain() {
        if (curtain) return curtain;
        curtain = document.createElement('div');
        curtain.id = 'nav-curtain';
        curtain.setAttribute('aria-hidden', 'true');
        curtain.innerHTML = '<div class="curtain-inner"><div class="curtain-kicker">SCHALE</div>' +
            '<div class="curtain-name"></div><div class="curtain-line"></div></div>';
        document.body.appendChild(curtain);
        return curtain;
    }
    function showCurtain(name) {
        if (reduced) return;
        root.classList.add('nav-curtaining');
        var c = ensureCurtain();
        c.querySelector('.curtain-name').textContent = name || 'SCHALE';
        c.classList.add('on');
        if (window.__lenis) window.__lenis.stop();
        clearTimeout(curtainTimer);
        curtainTimer = setTimeout(hideCurtain, 2600); /* 保險：永遠掀得開 */
    }
    function hideCurtain() {
        root.classList.remove('nav-curtaining');
        if (!curtain) return;
        clearTimeout(curtainTimer);
        curtain.classList.remove('on');
        if (window.__lenis) window.__lenis.start();
    }

    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (href.charAt(0) === '#' || a.target === '_blank') return;
        var url;
        try { url = new URL(a.href, location.href); } catch (err) { return; }
        if (url.origin !== location.origin) return;
        if (url.pathname === location.pathname) return;
        var card = a.closest('.recent-post');
        var titleEl = card && card.querySelector('.recent-title');
        if (vtOK && !reduced && titleEl) {
            document.querySelectorAll('[data-vt-morph]').forEach(function (el) {
                el.style.viewTransitionName = '';
                el.removeAttribute('data-vt-morph');
            });
            titleEl.style.viewTransitionName = 'post-title-morph';
            titleEl.setAttribute('data-vt-morph', '1');
            pendingMorph = true;
            pendingNavName = '';
        } else {
            pendingMorph = false;
            var label = (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 18);
            pendingNavName = label || 'SCHALE';
        }
    }, true);

    window.__articleSwitch = function (oldEl, newEl, options, switchOptions) {
        var self = this;
        var newTitle = newEl.querySelector('#post-title h1');
        if (vtOK && !reduced && pendingMorph && newTitle) {
            pendingMorph = false;
            newTitle.style.viewTransitionName = 'post-title-morph';
            root.classList.add('vt-morph');
            var done = false;
            function finish() {
                if (done) return;
                done = true;
                newTitle.style.viewTransitionName = '';
                root.classList.remove('vt-morph');
                self.onSwitch();
            }
            try {
                var vt = document.startViewTransition(function () {
                    oldEl.className = newEl.className;
                    oldEl.innerHTML = '';
                    while (newEl.firstChild) oldEl.appendChild(newEl.firstChild);
                    window.scrollTo(0, 0);
                });
                vt.finished.then(finish, finish);
                setTimeout(finish, 700);
            } catch (e) {
                root.classList.remove('vt-morph');
                newTitle.style.viewTransitionName = '';
                return window.Pjax.switches.sideBySide.call(self, oldEl, newEl, options, switchOptions);
            }
            return;
        }
        pendingMorph = false;
        return window.Pjax.switches.sideBySide.call(self, oldEl, newEl, options, switchOptions);
    };

    document.addEventListener('pjax:send', function () {
        if (!pendingMorph) showCurtain(pendingNavName);
    });
    document.addEventListener('pjax:success', function () {
        setTimeout(hideCurtain, 60);
    });
    document.addEventListener('pjax:complete', function () {
        setTimeout(hideCurtain, 40);
        pendingNavName = '';
    });
    document.addEventListener('pjax:error', hideCurtain);

    /* ---- 3. hover 預載（instant.page 式） ---- */
    (function instantPreload() {
        if (navigator.connection && navigator.connection.saveData) return;
        var seen = {};
        function preload(a) {
            var href = a.href;
            if (!href || seen[href]) return;
            var url;
            try { url = new URL(href, location.href); } catch (e) { return; }
            if (url.origin !== location.origin || url.pathname === location.pathname) return;
            seen[href] = 1;
            var link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = href;
            document.head.appendChild(link);
        }
        if (!pointerFine) return; /* 手機不預載：跟點擊導航搶頻寬又耗流量 */
        var hoverTimer = null;
        document.addEventListener('mouseover', function (e) {
            var a = e.target.closest && e.target.closest('a[href]');
            if (!a) return;
            clearTimeout(hoverTimer);
            hoverTimer = setTimeout(function () { preload(a); }, 65);
        }, { passive: true });
    })();

    /* ---- 4. 閱讀進度條 ---- */
    (function readProgress() {
        var bar = document.createElement('div');
        bar.id = 'read-progress';
        document.body.appendChild(bar);
        /* main 是內層捲動容器，scroll(root) 追不到；JS 追 main 捲動 */
        var ticking = false;
        function scroller() { return document.querySelector('main') || document.documentElement; }
        function update() {
            ticking = false;
            var sc = scroller();
            var max = sc.scrollHeight - sc.clientHeight;
            var p = max > 0 ? Math.min(1, sc.scrollTop / max) : 0;
            bar.style.transform = 'scaleX(' + Math.round(p * 1000) / 1000 + ')';
        }
        document.addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(update); }
        }, { passive: true, capture: true });
        document.addEventListener('pjax:complete', function () { setTimeout(update, 90); });
        update();
    })();

    /* ---- 5. Hero 逐行遮罩揭示 ---- */
    function wrapLines(el) {
        if (!el || el.dataset.lineWrapped) return;
        el.dataset.lineWrapped = '1';
        var parts = el.innerHTML.split(/<br\s*\/?>/i);
        el.innerHTML = parts.map(function (part, i) {
            return '<span class="anim-line-mask"><span class="anim-line-inner" style="--line-i:' + i + '">' + part + '</span></span>';
        }).join('');
    }
    function playHero(delay) {
        if (reduced) return;
        var targets = [];
        document.querySelectorAll('.sv-title, .server-entry-title').forEach(function (el) {
            wrapLines(el);
            targets.push(el);
        });
        document.querySelectorAll('.sv-sub, .sv-addr, .server-entry-sub, .server-entry-btn').forEach(function (el) {
            el.classList.add('hero-fade-item');
            targets.push(el);
        });
        targets.forEach(function (el) {
            if (el.dataset.heroPlayed) return; /* 同元素只播一次，避免每次換頁重播閃爍 */
            el.dataset.heroPlayed = '1';
            el.style.setProperty('--hero-delay', delay + 'ms');
            el.classList.add('anim-play');
        });
    }
    var boot = document.getElementById('schale-boot-screen');
    playHero(boot ? 420 : 30);
    document.addEventListener('pjax:complete', function () { setTimeout(function () { playHero(30); }, 40); });

    /* ---- 6. /server/ 數字滾動 + 數據點亮 ---- */
    function initStats() {
        if (!pointerFine) return; /* 手機不做數字滾動/點亮位移，防抖動 */
        var stats = document.querySelectorAll('.sv-stats > div');
        if (!stats.length) return;
        stats.forEach(function (div) {
            var strong = div.querySelector('strong');
            if (!strong || strong.dataset.tickerDone) return;
            var text = strong.textContent.trim();
            var m = text.match(/^([\d,]+)(.*)$/);
            if (!m) return;
            var target = parseInt(m[1].replace(/,/g, ''), 10);
            var suffix = m[2] || '';
            if (!target || reduced) { strong.dataset.tickerDone = '1'; return; }
            div.classList.add('stat-dim');
            var io = new IntersectionObserver(function (entries) {
                if (!entries[0].isIntersecting) return;
                io.disconnect();
                strong.dataset.tickerDone = '1';
                div.classList.remove('stat-dim');
                div.classList.add('stat-lit');
                var start = null;
                function step(ts) {
                    if (!start) start = ts;
                    var p = Math.min(1, (ts - start) / 950);
                    var eased = 1 - Math.pow(1 - p, 3);
                    strong.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
                    if (p < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            }, { threshold: 0.4 });
            io.observe(div);
        });
    }
    initStats();
    document.addEventListener('pjax:complete', function () { setTimeout(initStats, 90); });

    /* ---- 7. 聚光燈卡片 ---- */
    if (pointerFine && !reduced) {
        document.addEventListener('pointermove', function (e) {
            var card = e.target.closest && e.target.closest('.recent-post, .server-entry');
            if (!card) return;
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        }, { passive: true });
    }

    /* ---- 8. Lenis 平滑捲動（桌面限定） ---- */
    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }
    if (pointerFine && !reduced) {
        loadScript('/js/vendor/lenis.min.js').then(function () {
            if (typeof Lenis === 'undefined') return;
            var lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 1 });
            window.__lenis = lenis;
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
            lenis.on('scroll', function () {
                if (window.ScrollTrigger) window.ScrollTrigger.update();
            });
            document.addEventListener('click', function (e) {
                var top = e.target.closest && e.target.closest('#to-top');
                if (top) {
                    e.preventDefault();
                    e.stopPropagation();
                    lenis.scrollTo(0, { duration: 0.7 });
                    return;
                }
                var a = e.target.closest && e.target.closest('a[href^="#"]');
                if (a && a.getAttribute('href').length > 1) {
                    var target = document.querySelector(a.getAttribute('href'));
                    if (target) {
                        e.preventDefault();
                        lenis.scrollTo(target, { offset: -70, duration: 1 });
                    }
                }
            }, true);
            document.addEventListener('pjax:complete', function () {
                lenis.scrollTo(0, { immediate: true });
                lenis.start();
            });
        }).catch(function () { /* CDN 失敗就維持原生捲動 */ });
    }

    /* ---- 9. GSAP ScrollTrigger /server/ 敘事 ---- */
    var gsapReady = null;
    function ensureGsap() {
        if (gsapReady) return gsapReady;
        gsapReady = loadScript('/js/vendor/gsap.min.js')
            .then(function () { return loadScript('/js/vendor/ScrollTrigger.min.js'); })
            .then(function () {
                if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
                return !!(window.gsap && window.ScrollTrigger);
            })
            .catch(function () { return false; });
        return gsapReady;
    }
    function killGsap() {
        if (window.ScrollTrigger) {
            ScrollTrigger.getAll().forEach(function (st) { st.kill(); });
        }
    }
    function initServerNarrative() {
        if (reduced || !pointerFine || !document.querySelector('.server-page')) return; /* 手機不載 GSAP：捲動 transform 是抖動來源，內容預設可見 */
        ensureGsap().then(function (ok) {
            if (!ok || !document.querySelector('.server-page')) return;
            killGsap();
            var desktop = pointerFine && window.innerWidth > 900;
            /* 段落列逐項滑入點亮 */
            gsap.utils.toArray('.sv-row, .sv-steps li').forEach(function (row) {
                gsap.fromTo(row,
                    { opacity: 0.25, x: desktop ? 36 : 0, y: desktop ? 0 : 18 },
                    {
                        opacity: 1, x: 0, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'opacity,transform',
                        scrollTrigger: { trigger: row, start: 'top 88%' }
                    });
            });
            /* 架構圖：桌面 pin 住 scrub 分層展開，手機一般揭示 */
            var archWrap = document.querySelector('.arch-wrap');
            var archScene = document.querySelector('.arch-scene');
            if (archWrap && archScene) {
                if (desktop) {
                    var tl = gsap.timeline({
                        scrollTrigger: {
                            trigger: archWrap,
                            start: 'top 62%',
                            end: '+=520',
                            scrub: 0.6,
                            pin: true,
                            anticipatePin: 1
                        }
                    });
                    tl.fromTo(archScene,
                        { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', scale: 0.96 },
                        { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', scale: 1, ease: 'power2.out', duration: 1, clearProps: 'clipPath,scale' })
                      .fromTo('.arch-list button',
                        { opacity: 0.2, x: 44 },
                        { opacity: 1, x: 0, stagger: 0.08, ease: 'power2.out', duration: 0.45 }, '-=0.45');
                } else {
                    gsap.fromTo(archScene,
                        { opacity: 0.3, y: 26 },
                        {
                            opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'opacity,transform',
                            scrollTrigger: { trigger: archScene, start: 'top 86%' }
                        });
                    /* 保險：ScrollTrigger 沒觸發也不能讓架構圖停在半透明 */
                    setTimeout(function () {
                        if (archScene.isConnected) {
                            archScene.style.removeProperty('opacity');
                            archScene.style.removeProperty('transform');
                            archScene.style.removeProperty('clip-path');
                        }
                    }, 4000);
                }
            }
            if (window.ScrollTrigger) ScrollTrigger.refresh();
        });
    }
    initServerNarrative();
    document.addEventListener('pjax:send', killGsap);
    document.addEventListener('pjax:complete', function () { setTimeout(initServerNarrative, 120); });
    /* 保險巡檢：pjax 事件沒觸發時，/server/ 出現就初始化（同一 DOM 只跑一次） */
    setInterval(function () {
        var page = document.querySelector('.server-page');
        if (page && !page.dataset.gsapInit) {
            page.dataset.gsapInit = '1';
            initServerNarrative();
        }
    }, 900);
})();
