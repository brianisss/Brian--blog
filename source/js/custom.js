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

/* 架構圖：Three.js 等角插畫風（參考 Backend Atlas 的 toon shading + 描邊做法） */
(function archDiagram() {
    var NODES = [
        { id: 'player',    kind: 'monitor', label: '玩家',         sub: 'JAVA 1.21.11',        y: 1.35,  x: -3.6,   color: 0xf2f4f6 },
        { id: 'tailscale', kind: 'ring',    label: 'Tailscale',    sub: '私人網路',             y: -0.45, x: -1.8,   color: 0x86cdff },
        { id: 'relay',     kind: 'rack',    label: '中繼 CT 103',  sub: '100.101.123.102',     y: 1.35,    x: 0,   color: 0xffd84d },
        { id: 'paper',     kind: 'cube',    label: 'Paper 伺服器', sub: '世界 · 插件 · 白名單', y: -0.45, x: 1.8,  color: 0x5dbb63 },
        { id: 'backup',    kind: 'cylinder',label: '每日備份',     sub: '保留最近 7 份',        y: 1.35, x: 3.6,   color: 0xb8c4d0 },
        { id: 'bot',       kind: 'sphere',  label: 'Discord Bot',  sub: 'LXC 104 · 狀態面板',   y: -2.0, x: 0, color: 0x8b9cf9 }
    ];
    var INTRO = {
        player: ['玩家', '原版 Java 1.21.11 客戶端，填上地址就能連，不用裝任何模組。'],
        tailscale: ['Tailscale', '邀請制私人網路。沒被邀請的人連伺服器的門都看不到。'],
        relay: ['中繼 CT 103', '跑在家裡 Proxmox 的小容器，負責把你的連線轉進伺服器。'],
        paper: ['Paper 伺服器', '世界本體：出生點半徑 2,000 格預生成地圖、Chunky、FastAsyncWorldEdit、TAB 延遲顯示與白名單。'],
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
    function init() {
        var el = document.getElementById('arch-scene');
        if (!el || el.dataset.archInit || typeof THREE === 'undefined') return;
        el.dataset.archInit = '1';
        el.style.position = 'relative';
        var intro = document.createElement('div');
        intro.className = 'arch-intro';
        intro.innerHTML = '<strong>點任一元件看介紹</strong><span>也可以拖曳旋轉場景</span>';
        el.appendChild(intro);
        var W = el.clientWidth || 560, H = 460;
        var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(W, H);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        el.appendChild(renderer.domElement);
        var scene = new THREE.Scene();
        var aspect = W / H, d = 3.05;
        var camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 0.1, 100);
        camera.position.set(2.6, 4.6, 11);
        camera.lookAt(0, -0.2, 0);
        scene.add(new THREE.AmbientLight(0xffffff, 0.5));
        var key = new THREE.DirectionalLight(0xfff2df, 0.95);
        key.position.set(5, 9, 6);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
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
        camera.zoom = 0.82;
        camera.updateProjectionMatrix();
        var clock = new THREE.Clock();
        (function animate() {
            if (!document.body.contains(el)) return;
            requestAnimationFrame(animate);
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
    init();
    document.addEventListener('pjax:complete', function () { setTimeout(init, 80); });
})();
