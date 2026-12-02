(function () {
  'use strict';

  const WHATSAPP_NUMBER = '923371210008';
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const imgSrc = (name) => encodeURI(name);

  let PLATES = [];
  let ORDERS = [];
  let N = 0;

  let els = [];
  let dots = [];
  let W, H, R, CX, CY, RI, IW, IH, DELTA, SEG, heroTop, mob;
  let posS = 0,
    pos = 0,
    cur = -1,
    dpr = Math.min(2, window.devicePixelRatio || 1),
    lastRot = 1e9,
    vel = 0;

  let cd0, cr, g0, g1, itemsEl;
  let tw = 0,
    raf = 0,
    snapT,
    acc = 0,
    lock = 0;
  let drag = 0,
    dx0 = 0,
    p0 = 0,
    moved = 0,
    lx = 0,
    lt = 0,
    dv = 0;

  // Drawer & Bag state
  let drawerIdx = -1;
  let dVehicle = 'Car';
  let dPack = 'Front & Rear Pair';
  let dFinish = '3D Embossed Gloss';
  let dNumber = '';
  let dQty = 1;
  let bag = loadBag();
  let lastCreatedOrder = null;

  function loadBag() {
    try {
      const raw = localStorage.getItem('uk3d_order_bag_v1');
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem('uk3d_order_bag_v1', JSON.stringify(bag));
    } catch (_) {}
  }

  function im(file, cls = '') {
    return `<img class="${cls}" src="${imgSrc(file)}" alt="" onerror="this.style.opacity='.25'">`;
  }

  // Toast
  let tt;
  function toast(img, msg) {
    const tImg = $('#tsi');
    tImg.style.display = img ? '' : 'none';
    if (img) tImg.src = imgSrc(img);
    $('#tst').textContent = msg;
    $('#ts').classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => $('#ts').classList.remove('on'), 3200);
  }

  // Scroller geometry & canvas
  function size() {
    if (!N) return;
    W = innerWidth;
    H = innerHeight;
    mob = W < 860;
    SEG = 0.72 * H;
    if (mob) {
      R = 1.5 * W;
      CX = 0.5 * W;
      CY = 0.52 * H + R;
      IW = 0.68 * W;
      RI = R - 0.19 * H;
      DELTA = (0.9 * W) / RI;
    } else {
      R = 1.45 * W;
      CX = 0.62 * W;
      CY = 0.3 * H + R;
      IW = 0.27 * W;
      RI = R - 0.25 * H;
      DELTA = (0.44 * W) / RI;
    }
    IH = IW * 0.72;
    $('#hero').style.height = H + (N - 1) * SEG + 'px';
    heroTop = $('#hero').offsetTop;
    for (const c of [cd0, cr]) {
      c.width = W * dpr;
      c.height = H * dpr;
    }
    $('#idx').style.top = (mob ? CY - R - 42 : CY - R - 46) + 'px';
    els.forEach((e) => {
      e.style.width = IW + 'px';
      e.style.height = IH + 'px';
    });
    disc();
    lastRot = 1e9;
    tick(true);
  }

  function disc() {
    const g = g0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    // Translucent dark-glass curved stage so Usman Khan's background banner shines through
    g.save();
    g.shadowColor = 'rgba(47,116,255,.3)';
    g.shadowBlur = 90;
    g.shadowOffsetY = -20;
    g.fillStyle = 'rgba(10,13,20,0.52)';
    g.beginPath();
    g.arc(CX, CY, R, 0, 7);
    g.fill();
    g.restore();

    const gr = g.createRadialGradient(CX, CY, R * 0.65, CX, CY, R);
    gr.addColorStop(0, 'rgba(10,13,20,0.38)');
    gr.addColorStop(1, 'rgba(18,22,32,0.68)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(CX, CY, R, 0, 7);
    g.fill();

    g.strokeStyle = 'rgba(245,197,66,0.34)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(CX, CY, R, 0, 7);
    g.stroke();

    g.strokeStyle = 'rgba(255,255,255,0.14)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(CX, CY, R - 4, 0, 7);
    g.stroke();
  }

  const T1 = 'UK 3D PLATES · BY USMAN KHAN · QUETTA, PAKISTAN · WHATSAPP 0337-1210008 · ';
  const T2 = 'CAR & BIKE NUMBER PLATES · CUSTOM 3D EMBOSSED FINISH · NATIONWIDE DELIVERY · ';

  function ring(rot) {
    const g = g1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.translate(CX, CY);
    const A = -Math.PI / 2,
      half = Math.min(0.6, (W * 0.65) / R),
      a0 = A - half - rot,
      a1 = A + half - rot;

    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = 1;
    g.beginPath();
    const st = 5.5 / R;
    for (let a = Math.floor(a0 / st) * st; a < a1; a += st) {
      const c = Math.cos(a + rot),
        s = Math.sin(a + rot);
      g.moveTo(c * (R - 2), s * (R - 2));
      g.lineTo(c * (R - 14), s * (R - 14));
    }
    g.stroke();

    const fs = Math.max(12, innerWidth * 0.0115);
    const drawTxt = (T, r, col, sz) => {
      g.font = `600 ${sz}px 'Barlow Condensed'`;
      g.fillStyle = col;
      g.textAlign = 'center';
      const adv = sz * 0.8 + sz * 0.36;
      const da = adv / r;
      for (let i = Math.floor(a0 / da); i * da < a1; i++) {
        const ch = T[((i % T.length) + T.length) % T.length];
        const a = i * da + rot;
        g.save();
        g.rotate(a);
        g.translate(r, 0);
        g.rotate(Math.PI / 2);
        g.fillText(ch, 0, 0);
        g.restore();
      }
    };
    drawTxt(T1, R - 34, 'rgba(245,197,66,0.48)', fs);
    drawTxt(T2, R - 62, 'rgba(255,255,255,0.28)', fs * 0.9);
  }

  function setCopy(i, first) {
    const c = PLATES[i];
    if (!c) return;
    const fill = () => {
      $('#ti').textContent = c.name;
      $('#sb').textContent = `${c.region} · Sample ${c.sampleNo}`;
      $('#cd').textContent = c.description;
      $('#ch').innerHTML = c.chips.map((x) => `<span>${esc(x)}</span>`).join('');
      $('#in').textContent = String(i + 1).padStart(2, '0');
      $('#tot').textContent = String(N).padStart(2, '0');
      $('#bar').style.width = ((i + 1) / N) * 100 + '%';
      $('#ap').textContent = c.sampleNo;
    };
    if (first) {
      fill();
      return;
    }
    const ti = $('#ti'),
      bl = ['#sb', '#cd', '#ch', '#by'].map($);
    ti.style.transition = 'transform .5s var(--io)';
    ti.style.transform = 'translateY(-108%)';
    bl.forEach((b) => b.classList.add('o'));
    setTimeout(() => {
      fill();
      ti.style.transition = 'none';
      ti.style.transform = 'translateY(108%)';
      ti.offsetWidth;
      ti.style.transition = 'transform .5s var(--io)';
      ti.style.transform = 'none';
      bl.forEach((b, k) => setTimeout(() => b.classList.remove('o'), k * 60));
    }, 240);
  }

  function tick(force) {
    if (!N) return;
    const sy = scrollY;
    pos = clamp((sy - heroTop) / SEG, 0, N - 1);
    const dt = 0.016,
      prev = posS;
    posS += (pos - posS) * (1 - Math.exp(-dt * 11));
    if (Math.abs(pos - posS) < 0.0005) posS = pos;
    vel = (posS - prev) / dt;
    const rot = -posS * DELTA;

    if (Math.abs(rot - lastRot) > 1e-5 || force) {
      lastRot = rot;
      ring(rot);
      const bl = Math.min(5, Math.abs(vel) * 2),
        q = Math.round(bl * 2) / 2;
      els.forEach((e, i) => {
        const d = i - posS,
          a = -Math.PI / 2 + d * DELTA,
          hide = Math.abs(d) > 2.05;
        if (hide) {
          e.style.display = 'none';
          return;
        }
        e.style.display = '';
        const x = CX + RI * Math.cos(a) - IW / 2;
        const y = CY + RI * Math.sin(a) - IH / 2;
        e.style.transform = `translate(${x}px,${y}px) rotate(${a + Math.PI / 2}rad)`;
        e.style.opacity = 1 - Math.min(0.64, Math.abs(d) * 0.45);
        e.style.zIndex = (10 - Math.abs(d) * 2) | 0;
        const cm = e.firstChild;
        cm.style.filter = q ? `blur(${q}px)` : '';
      });
    }

    const active = Math.round(posS);
    if (active !== cur) {
      const first = cur < 0;
      cur = active;
      setCopy(active, first);
      dots.forEach((d, i) => d.classList.toggle('a', i === active));
      els.forEach((e, i) => e.classList.toggle('active-card', i === active));
    }
  }

  function hint(v) {
    $('#hint').style.opacity = v;
  }

  function goTo(i, ms = 720) {
    i = clamp(i, 0, N - 1);
    const from = scrollY,
      to = heroTop + i * SEG,
      t0 = performance.now();
    tw = 1;
    const f = (t) => {
      const k = clamp((t - t0) / ms, 0, 1);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      scrollTo(0, from + (to - from) * e);
      if (k < 1) requestAnimationFrame(f);
      else setTimeout(() => (tw = 0), 60);
    };
    requestAnimationFrame(f);
    hint(0);
  }

  function rq() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function loop() {
    raf = 0;
    if (scrollY > heroTop + H + (N - 1) * SEG) return;
    tick();
    if (Math.abs(pos - posS) > 0.0005 || tw || drag) rq();
  }

  // Catalog rendering (no prices)
  function renderCatalog() {
    const cols = [[], [], []];
    const names = ['Islamabad & Punjab', 'Sindh & Ajrak Series', 'Balochistan & Custom Lineup'];
    PLATES.forEach((c, i) => {
      cols[c.category % 3].push(`
        <div class="row" data-i="${i}">
          <div class="th">${im(c.image)}</div>
          <div>
            <div class="rn">${esc(c.name)}</div>
            <div class="rs">${esc(c.region)} · ${esc(c.sampleNo)}</div>
          </div>
          <div class="rp"><span class="tg">${esc(c.status)}</span></div>
        </div>`);
    });
    $('#cols').innerHTML = cols.map((c, k) => `<div><h3>${names[k]}</h3>${c.join('')}</div>`).join('');
  }

  // Drawer customizer (no prices, no height/dimension measures)
  function openDrawer(i) {
    drawerIdx = i;
    const c = PLATES[i];
    if (!c) return;
    dVehicle = 'Car';
    dPack = 'Front & Rear Pair';
    dFinish = '3D Embossed Gloss';
    dNumber = c.sampleNo === 'CUSTOM' ? 'QTA-2026' : c.sampleNo;
    dQty = 1;

    const specsHtml = Object.entries(c.specs)
      .map(([k, v]) => `<div><span>${esc(k)}</span><b style="font-weight:500">${esc(v)}</b></div>`)
      .join('');

    const parts = [
      `<div class="l" style="color:var(--gold);margin-bottom:4px">${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')} · ${esc(c.region)}</div>`,
      `<div class="plate-stage" id="pt">${im(c.image)}</div>`,
      `<h3>${esc(c.name)}</h3><p style="color:#cfd5e0;margin:10px 0 16px">${esc(c.description)}</p>`,
      `<div class="l" style="color:var(--mute)">Plate Details</div><div class="sg">${specsHtml}</div>`,
      `<div class="l" style="color:var(--mute)">Craftsmanship</div><div class="cc">${c.highlights.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`,
      `<div class="l" style="color:var(--mute);margin-bottom:6px">Customize Your Plate</div>
       <div class="two-col" style="margin-bottom:12px">
         <label>Registration Number<input id="dNumInput" maxlength="14" value="${esc(dNumber)}" placeholder="e.g. QA-9999"></label>
         <label>Quantity<input id="dQtyInput" type="number" min="1" max="20" value="1"></label>
       </div>
       <div class="live-plate ${c.id.includes('yellow') ? 'yellow' : ''}" id="dLivePlate">
         <div class="lp-top">${esc(c.region)}</div>
         <div class="lp-num" id="dLiveNum">${esc(dNumber)}</div>
         <div class="lp-sub" id="dLiveSub">${esc(dVehicle)} · ${esc(dPack)} · ${esc(dFinish)}</div>
       </div>`,
      `<div class="l" style="color:var(--mute);margin-top:14px">Vehicle Type</div>
       <div class="kit" id="dVehBtns">
         <button type="button" class="kb a" data-v="Car"><b>Car Plates</b>Standard automotive fit</button>
         <button type="button" class="kb" data-v="Motorbike"><b>Bike Plates</b>Compact two-wheeler fit</button>
       </div>`,
      `<div class="l" style="color:var(--mute)">Set Option</div>
       <div class="kit" id="dPackBtns">
         <button type="button" class="kb a" data-p="Front & Rear Pair"><b>Front &amp; Rear Pair</b>Complete 2-plate set</button>
         <button type="button" class="kb" data-p="Single Plate"><b>Single Plate</b>1 custom plate only</button>
       </div>`,
      `<div class="l" style="color:var(--mute)">3D Finish</div>
       <div class="kit" id="dFinBtns">
         <button type="button" class="kb a" data-f="3D Embossed Gloss"><b>3D Gloss</b>High-shine raised letters</button>
         <button type="button" class="kb" data-f="3D Embossed Matte"><b>3D Matte</b>Stealth satin finish</button>
       </div>`,
      `<div class="l" style="color:var(--mute);margin-top:8px">Gallery Views</div>
       <div class="shots">${c.gallery.map((g) => `<img data-s="${esc(g)}" src="${imgSrc(g)}" alt="">`).join('')}</div>`
    ];

    $('#db').innerHTML = parts.join('');
    $('#add').className = '';
    $('#add').textContent = 'Add to Order Bag';
    $('#sc').classList.add('on');
    $('#dr').classList.add('on');
    $('#ct').classList.remove('on');

    const pt = $('#pt');
    pt.onmousemove = (e) => {
      const r = pt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      pt.firstChild.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 14}deg)`;
    };
    pt.onmouseleave = () => (pt.firstChild.style.transform = '');

    const syncLive = () => {
      dNumber = ($('#dNumInput').value || c.sampleNo).toUpperCase();
      dQty = Math.max(1, parseInt($('#dQtyInput').value || '1', 10) || 1);
      $('#dLiveNum').textContent = dNumber || 'YOUR-NO';
      $('#dLiveSub').textContent = `${dVehicle} · ${dPack} · ${dFinish} · Qty ${dQty}`;
    };

    $('#dNumInput').oninput = syncLive;
    $('#dQtyInput').oninput = syncLive;

    $('#db').onclick = (e) => {
      const vb = e.target.closest('[data-v]');
      if (vb) {
        dVehicle = vb.dataset.v;
        document.querySelectorAll('#dVehBtns .kb').forEach((b) => b.classList.toggle('a', b === vb));
        syncLive();
      }
      const pb = e.target.closest('[data-p]');
      if (pb) {
        dPack = pb.dataset.p;
        document.querySelectorAll('#dPackBtns .kb').forEach((b) => b.classList.toggle('a', b === pb));
        syncLive();
      }
      const fb = e.target.closest('[data-f]');
      if (fb) {
        dFinish = fb.dataset.f;
        document.querySelectorAll('#dFinBtns .kb').forEach((b) => b.classList.toggle('a', b === fb));
        syncLive();
      }
      const s = e.target.closest('[data-s]');
      if (s) {
        $('#lbi').src = imgSrc(s.dataset.s);
        $('#lbc').textContent = c.name.toUpperCase();
        $('#lb').classList.add('on');
      }
    };
  }

  function closeDrawer() {
    drawerIdx = -1;
    $('#sc').classList.remove('on');
    $('#dr').classList.remove('on');
  }

  // Bag rendering (both header popover & #order section)
  function renderBag() {
    const totalQty = bag.reduce((s, item) => s + (item.quantity || 1), 0);
    $('#bd').textContent = totalQty;

    if (!bag.length) {
      $('#ct').innerHTML = `<p style="color:var(--mute);margin-bottom:10px">Your order bag is empty.</p><button class="btn btn-gold l" style="width:100%" onclick="document.getElementById('order').scrollIntoView({behavior:'smooth'});document.getElementById('ct').classList.remove('on');">Create Custom Order</button>`;
    } else {
      $('#ct').innerHTML =
        bag
          .map(
            (item, idx) => `
          <div class="cl">
            <img src="${imgSrc(item.image)}" alt="">
            <div>
              <b>${esc(item.plateName)}</b>
              <small>${esc(item.plateNumber)} · ${esc(item.vehicleType)} · ${esc(item.packType)} (×${item.quantity})</small>
            </div>
            <button data-r="${idx}" aria-label="Remove">✕</button>
          </div>`
          )
          .join('') +
        `<div class="cl" style="border:0"><div>Total Plates</div><b>${totalQty} ${totalQty === 1 ? 'Set' : 'Sets'}</b></div>
         <button class="btn btn-gold l" id="co" style="width:100%">Complete Order →</button>`;
    }

    const bagList = $('#bagList');
    if (bagList) {
      if (!bag.length) {
        bagList.innerHTML = `<div style="padding:14px;border:1px dashed var(--line);border-radius:12px;color:var(--mute);font-size:13.5px">No plates in bag yet. Add a plate below or pick one from the scroller above.</div>`;
      } else {
        bagList.innerHTML = bag
          .map(
            (item, idx) => `
          <div class="bag-item">
            <img src="${imgSrc(item.image)}" alt="">
            <div class="bag-item-info">
              <b>${esc(item.plateName)}</b>
              <span class="plate-badge">${esc(item.plateNumber)}</span>
              <small>${esc(item.vehicleType)} · ${esc(item.packType)} · ${esc(item.finish)} · Qty ${item.quantity}</small>
            </div>
            <button type="button" class="btn btn-ghost" style="padding:7px 11px;font-size:12px" data-bag-remove="${idx}">Remove</button>
          </div>`
          )
          .join('');
      }
    }
    saveBag();
  }

  function addBagItem(item) {
    bag.push(item);
    renderBag();
    const b = $('#bd');
    b.classList.add('b');
    setTimeout(() => b.classList.remove('b'), 380);
  }

  // Quick builder inside #order section
  function initQuickBuilder() {
    const sel = $('#qbPlate');
    sel.innerHTML = PLATES.map((p, idx) => `<option value="${idx}">${esc(p.name)} (${esc(p.region)})</option>`).join('');

    const updatePreview = () => {
      const p = PLATES[+sel.value] || PLATES[0];
      if (!p) return;
      const num = ($('#qbNumber').value || p.sampleNo).toUpperCase();
      const veh = $('#qbVehicle').value;
      const pack = $('#qbPack').value;
      const fin = $('#qbFinish').value;
      const qty = Math.max(1, parseInt($('#qbQty').value || '1', 10) || 1);
      const pv = $('#qbPreview');
      pv.classList.toggle('yellow', p.id.includes('yellow'));
      pv.querySelector('.lp-top').textContent = p.region;
      pv.querySelector('.lp-num').textContent = num;
      pv.querySelector('.lp-sub').textContent = `${veh} · ${pack} · ${fin} · Qty ${qty}`;
    };

    ['#qbPlate', '#qbNumber', '#qbVehicle', '#qbPack', '#qbFinish', '#qbQty'].forEach((id) => {
      $(id).addEventListener('input', updatePreview);
      $(id).addEventListener('change', updatePreview);
    });
    updatePreview();

    $('#qbAdd').onclick = () => {
      const p = PLATES[+sel.value] || PLATES[0];
      const num = ($('#qbNumber').value.trim() || p.sampleNo).toUpperCase();
      const qty = Math.max(1, parseInt($('#qbQty').value || '1', 10) || 1);
      addBagItem({
        plateId: p.id,
        plateName: p.name,
        image: p.image,
        plateNumber: num,
        vehicleType: $('#qbVehicle').value,
        packType: $('#qbPack').value,
        finish: $('#qbFinish').value,
        quantity: qty
      });
      toast(p.image, `${p.name} (${num}) added to order bag`);
    };
  }

  function buildWhatsAppUrl(order) {
    const lines = [
      `*NEW ORDER - UK 3D PLATES (BY USMAN KHAN)*`,
      `Order ID: ${order.id}`,
      `Customer: ${order.customerName}`,
      `Phone: ${order.phone}`,
      `City: ${order.city}`,
      `Address: ${order.address}`,
      order.notes ? `Notes: ${order.notes}` : '',
      ``,
      `*Plate Items:*`,
      ...order.items.map(
        (it, i) =>
          `${i + 1}. ${it.plateName} | Number: ${it.plateNumber} | ${it.vehicleType} | ${it.packType} | ${it.finish} | Qty: ${it.quantity}`
      )
    ].filter(Boolean);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  // Orders Database Table & Controls
  function renderDatabase() {
    $('#dbMode').textContent = UK3D_DB.mode;
    const total = ORDERS.length;
    const pending = ORDERS.filter((o) => o.status === 'Pending').length;
    const prod = ORDERS.filter((o) => o.status === 'In Production').length;
    const done = ORDERS.filter((o) => ['Ready', 'Dispatched', 'Completed'].includes(o.status)).length;

    $('#statTotal').textContent = total;
    $('#statPending').textContent = pending;
    $('#statProd').textContent = prod;
    $('#statDone').textContent = done;

    const q = ($('#dbSearch').value || '').trim().toLowerCase();
    const stFilter = $('#dbFilter').value;

    const filtered = ORDERS.filter((o) => {
      if (stFilter !== 'ALL' && o.status !== stFilter) return false;
      if (!q) return true;
      const hay = [
        o.id,
        o.customerName,
        o.phone,
        o.city,
        o.address,
        ...(o.items || []).map((it) => `${it.plateName} ${it.plateNumber} ${it.vehicleType}`)
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const statuses = ['Pending', 'In Production', 'Ready', 'Dispatched', 'Completed'];
    const tbody = $('#dbBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--mute);padding:26px">No matching orders found in the database.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((o) => {
        const dt = new Date(o.createdAt);
        const dateStr = isNaN(dt) ? o.createdAt : dt.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
        const stClass = 'st-' + String(o.status || 'Pending').replace(/\s+/g, '');
        const itemsHtml = (o.items || [])
          .map(
            (it) =>
              `<div style="margin-bottom:4px"><span class="plate-badge">${esc(it.plateNumber)}</span> <strong>${esc(it.plateName)}</strong><br><small style="color:var(--mute)">${esc(it.vehicleType)} · ${esc(it.packType)} · ${esc(it.finish)} ×${it.quantity}</small></div>`
          )
          .join('');
        return `
        <tr>
          <td><strong>${esc(o.id)}</strong><br><small style="color:var(--mute)">${esc(dateStr)}</small></td>
          <td><strong>${esc(o.customerName)}</strong><br><small style="color:var(--mute)">${esc(o.phone)}</small></td>
          <td><strong>${esc(o.city)}</strong><br><small style="color:var(--mute)">${esc(o.address)}</small></td>
          <td>${itemsHtml}</td>
          <td>
            <span class="status-pill ${stClass}" style="margin-bottom:6px">${esc(o.status)}</span><br>
            <select class="status-select" data-status-id="${esc(o.id)}">
              ${statuses.map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <a class="btn btn-wa" style="padding:6px 10px;font-size:11.5px" target="_blank" rel="noopener" href="${buildWhatsAppUrl(o)}">WhatsApp</a>
              <button type="button" class="btn btn-ghost" style="padding:6px 10px;font-size:11.5px" data-del-id="${esc(o.id)}">Delete</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  function initEvents() {
    // Scroll & wheel & drag for curved scroller
    addEventListener(
      'scroll',
      () => {
        $('#hd').classList.toggle('s', scrollY > 40);
        clearTimeout(snapT);
        snapT = setTimeout(() => {
          if (!tw && scrollY >= heroTop - 5 && scrollY <= heroTop + (N - 1) * SEG + 5 && !drag) {
            goTo(Math.round((scrollY - heroTop) / SEG), 360);
          }
        }, 170);
        rq();
      },
      { passive: true }
    );

    addEventListener(
      'wheel',
      (e) => {
        if (drawerIdx >= 0 || scrollY < heroTop - 5 || scrollY > heroTop + (N - 1) * SEG + 5) return;
        hint(0);
        const i = Math.round((scrollY - heroTop) / SEG),
          dir = Math.sign(e.deltaY);
        if ((dir > 0 && i >= N - 1 && !tw) || (dir < 0 && i <= 0 && !tw)) return;
        e.preventDefault();
        if (lock) return;
        acc += e.deltaY;
        if (Math.abs(acc) > 24) {
          const n = i + Math.sign(acc);
          acc = 0;
          lock = 1;
          goTo(n);
          setTimeout(() => (lock = 0), 560);
        }
      },
      { passive: false }
    );

    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        $('#lb').classList.remove('on');
      }
      if (drawerIdx >= 0) return;
      if (scrollY < heroTop - 5 || scrollY > heroTop + (N - 1) * SEG + 5) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      const i = Math.round(posS);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        goTo(i + 1);
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        goTo(i - 1);
      }
      if (e.key === 'Enter') openDrawer(i);
    });

    $('#stage').addEventListener('pointerdown', (e) => {
      if (e.target.closest('button,#copy,#dots')) return;
      drag = 1;
      moved = 0;
      dx0 = e.clientX;
      p0 = posS;
      lx = e.clientX;
      lt = performance.now();
      dv = 0;
      hint(0);
    });

    addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - dx0;
      if (Math.abs(dx) > 4) moved = 1;
      if (!moved) return;
      const n = performance.now();
      dv = (e.clientX - lx) / Math.max(1, n - lt);
      lx = e.clientX;
      lt = n;
      scrollTo(0, heroTop + clamp(p0 - dx / (RI * DELTA), 0, N - 1) * SEG);
    });

    addEventListener('pointerup', () => {
      if (!drag) return;
      drag = 0;
      if (moved) {
        const t = clamp(posS - (dv * 1000 * 0.2) / (RI * DELTA), posS - 1.2, posS + 1.2);
        goTo(Math.round(t), 540);
      }
    });

    itemsEl.addEventListener('click', (e) => {
      if (moved) {
        moved = 0;
        return;
      }
      const it = e.target.closest('.it');
      if (!it) return;
      const i = els.indexOf(it);
      i === cur ? openDrawer(i) : goTo(i);
    });

    itemsEl.addEventListener('pointermove', (e) => {
      const it = e.target.closest('.it'),
        i = it ? els.indexOf(it) : -1;
      els.forEach((x, k) => x.classList.toggle('hv', k === i && i === cur));
      const pl = $('#pl');
      pl.style.opacity = i === cur ? 1 : 0;
      pl.style.transform = `translate(${e.clientX + 16}px,${e.clientY + 16}px)`;
    });

    itemsEl.addEventListener('pointerleave', () => {
      $('#pl').style.opacity = 0;
      els.forEach((x) => x.classList.remove('hv'));
    });

    $('#vb').onclick = () => openDrawer(Math.max(0, cur));
    $('#vb2').onclick = () => document.getElementById('order').scrollIntoView({ behavior: 'smooth' });

    $('#cols').onclick = (e) => {
      const r = e.target.closest('.row');
      if (r && r.dataset.i) openDrawer(+r.dataset.i);
    };

    $('#x').onclick = $('#sc').onclick = closeDrawer;
    $('#lb').onclick = () => $('#lb').classList.remove('on');

    $('#add').onclick = () => {
      if (drawerIdx < 0 || $('#add').classList.contains('g')) return;
      const c = PLATES[drawerIdx];
      const num = ($('#dNumInput').value.trim() || c.sampleNo).toUpperCase();
      const qty = Math.max(1, parseInt($('#dQtyInput').value || '1', 10) || 1);
      addBagItem({
        plateId: c.id,
        plateName: c.name,
        image: c.image,
        plateNumber: num,
        vehicleType: dVehicle,
        packType: dPack,
        finish: dFinish,
        quantity: qty
      });
      $('#add').textContent = 'Added to Order Bag ✓';
      $('#add').className = 'g';
      setTimeout(() => {
        closeDrawer();
        toast(c.image, `${c.name} (${num}) added to bag`);
      }, 650);
    };

    $('#ct').onclick = (e) => {
      const r = e.target.closest('[data-r]');
      if (r) {
        bag.splice(+r.dataset.r, 1);
        renderBag();
      }
      if (e.target.id === 'co') {
        $('#ct').classList.remove('on');
        document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
      }
    };

    $('#cb').onclick = (e) => {
      e.stopPropagation();
      $('#ct').classList.toggle('on');
    };

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#ct,#cb')) $('#ct').classList.remove('on');
    });

    $('#bagList').onclick = (e) => {
      const btn = e.target.closest('[data-bag-remove]');
      if (btn) {
        bag.splice(+btn.dataset.bagRemove, 1);
        renderBag();
      }
    };

    // Submit Order -> Save to Database
    $('#orderForm').onsubmit = async (e) => {
      e.preventDefault();
      let itemsToOrder = [...bag];
      if (!itemsToOrder.length) {
        const p = PLATES[+$('#qbPlate').value] || PLATES[0];
        const num = ($('#qbNumber').value.trim() || p.sampleNo).toUpperCase();
        const qty = Math.max(1, parseInt($('#qbQty').value || '1', 10) || 1);
        itemsToOrder = [
          {
            plateId: p.id,
            plateName: p.name,
            image: p.image,
            plateNumber: num,
            vehicleType: $('#qbVehicle').value,
            packType: $('#qbPack').value,
            finish: $('#qbFinish').value,
            quantity: qty
          }
        ];
      }

      const btn = $('#submitOrder');
      btn.disabled = true;
      btn.textContent = 'Saving Order to Database...';

      try {
        const saved = await UK3D_DB.createOrder({
          customerName: $('#custName').value,
          phone: $('#custPhone').value,
          city: $('#custCity').value,
          address: $('#custAddr').value,
          notes: $('#custNotes').value,
          items: itemsToOrder
        });
        lastCreatedOrder = saved;
        ORDERS = await UK3D_DB.getOrders();
        bag = [];
        renderBag();
        renderDatabase();

        $('#okId').textContent = saved.id;
        $('#okSummary').textContent = `${saved.customerName} · ${saved.city} · ${saved.items.length} item(s) saved to database`;
        $('#waBtn').href = buildWhatsAppUrl(saved);
        $('#ok').classList.add('on');
        toast(itemsToOrder[0].image, `Order ${saved.id} saved to database`);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Confirm & Save Order';
      }
    };

    $('#newOrderBtn').onclick = () => {
      $('#ok').classList.remove('on');
      $('#orderForm').reset();
    };

    // Database table events
    $('#dbSearch').oninput = renderDatabase;
    $('#dbFilter').onchange = renderDatabase;

    $('#dbBody').onchange = async (e) => {
      const sel = e.target.closest('[data-status-id]');
      if (!sel) return;
      await UK3D_DB.updateOrderStatus(sel.dataset.statusId, sel.value);
      ORDERS = await UK3D_DB.getOrders();
      renderDatabase();
      toast(null, `Order ${sel.dataset.statusId} marked as ${sel.value}`);
    };

    $('#dbBody').onclick = async (e) => {
      const del = e.target.closest('[data-del-id]');
      if (!del) return;
      const id = del.dataset.delId;
      ORDERS = await UK3D_DB.deleteOrder(id);
      renderDatabase();
      toast(null, `Order ${id} removed from database`);
    };

    $('#exportJsonBtn').onclick = async () => {
      const json = await UK3D_DB.exportJSON();
      downloadFile('uk3d-plates-database.json', json, 'application/json');
      toast(null, 'Database exported as JSON');
    };

    $('#exportCsvBtn').onclick = () => {
      const rows = [['Order ID', 'Date', 'Customer', 'Phone', 'City', 'Address', 'Status', 'Plates']];
      ORDERS.forEach((o) => {
        const platesStr = (o.items || [])
          .map((it) => `${it.plateName} [${it.plateNumber}] (${it.vehicleType}/${it.packType}/x${it.quantity})`)
          .join('; ');
        rows.push([o.id, o.createdAt, o.customerName, o.phone, o.city, o.address, o.status, platesStr]);
      });
      const csv = rows.map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
      downloadFile('uk3d-orders.csv', csv, 'text/csv;charset=utf-8;');
      toast(null, 'Orders exported as CSV');
    };

    $('#resetDbBtn').onclick = async () => {
      const res = await UK3D_DB.resetDemoData();
      PLATES = res.plates;
      ORDERS = res.orders;
      renderDatabase();
      toast(null, 'Sample database restored');
    };

    // Smooth nav
    document.querySelectorAll('[data-t]').forEach((a) => {
      a.onclick = () => {
        const target = document.getElementById(a.dataset.t);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      };
    });

    // Reveal observer
    const so = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            so.unobserve(e.target);
          }
        }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.rv').forEach((s) => so.observe(s));

    addEventListener('resize', size);
  }

  async function boot() {
    cd0 = $('#cd0');
    cr = $('#cr');
    g0 = cd0.getContext('2d');
    g1 = cr.getContext('2d');
    itemsEl = $('#items');

    const initData = await UK3D_DB.init();
    PLATES = initData.plates;
    ORDERS = initData.orders;
    N = PLATES.length;

    els = PLATES.map((c) => {
      const e = document.createElement('div');
      e.className = 'it';
      e.innerHTML = `${im(c.image, 'cam')}<span class="it-tag">${esc(c.sampleNo)}</span>`;
      itemsEl.appendChild(e);
      return e;
    });

    $('#dots').innerHTML = PLATES.map((_, i) => `<button aria-label="Plate ${i + 1}"></button>`).join('');
    dots = [...document.querySelectorAll('#dots button')];
    dots.forEach((d, i) => (d.onclick = () => goTo(i)));

    renderCatalog();
    initQuickBuilder();
    renderBag();
    renderDatabase();
    initEvents();
    size();
    rq();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
