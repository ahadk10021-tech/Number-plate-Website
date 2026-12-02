/* UK 3D Plates — Lightweight Dual-Mode Database (IndexedDB + localStorage + Optional Local JSON API) */
(function (global) {
  'use strict';

  const DB_NAME = 'uk3d_plates_db';
  const DB_VERSION = 1;
  const LS_KEY = 'uk3d_plates_backup_v1';

  const DEFAULT_PLATES = [
    {
      id: 'ict-blue-band',
      name: 'ICT Islamabad Blue Band',
      region: 'Islamabad (ICT)',
      category: 0,
      sampleNo: 'IDL-676',
      image: '2.jpeg',
      gallery: ['2.jpeg', '4.jpeg', '9.jpeg'],
      description: 'Signature Islamabad Capital Territory 3D embossed plate featuring the royal blue Faisal Mosque side band and national emblem.',
      chips: ['3D Embossed', 'Faisal Mosque Band', 'Car & Bike'],
      specs: {
        Province: 'Islamabad (ICT)',
        Style: 'Blue Faisal Mosque Strip',
        Finish: '3D Raised Gloss Letters',
        Base: 'Heavy-Duty Aluminum',
        Fitment: 'Car & Bike Available',
        Delivery: 'All Pakistan'
      },
      highlights: ['Weatherproof UV print', 'Raised 3D acrylic digits', 'Front & rear pair ready'],
      status: 'Ready to Order'
    },
    {
      id: 'balochistan-quetta-pair',
      name: 'Balochistan Quetta 3D Pair',
      region: 'Balochistan · Quetta',
      category: 2,
      sampleNo: 'QA-9999',
      image: 'WhatsApp Image 2026-11-30 at 5.44.14 AM.jpeg',
      gallery: ['WhatsApp Image 2026-11-30 at 5.44.14 AM.jpeg', '5.jpeg', '9.jpeg'],
      description: 'Hand-crafted Quetta Balochistan 3D embossed number plate pair with the official green provincial crest and crisp black raised border.',
      chips: ['Quetta Special', '3D Embossed', 'Provincial Crest'],
      specs: {
        Province: 'Balochistan (Quetta)',
        Style: 'White Base + Green Crest',
        Finish: 'Deep 3D Embossed',
        Base: 'Rust-Proof Aluminum',
        Fitment: 'Car & Bike Available',
        Delivery: 'Quetta Same-Day & Nationwide'
      },
      highlights: ['Authentic Quetta lettering', 'Scratch-resistant coating', 'Custom registration digits'],
      status: 'Ready to Order'
    },
    {
      id: 'punjab-etnc-pair',
      name: 'Punjab ET&NC 3D Pair',
      region: 'Punjab (ET&NC)',
      category: 1,
      sampleNo: 'AXC-328',
      image: 'WhatsApp Image 2026-11-30 at 5.44.15 AM.jpeg',
      gallery: ['WhatsApp Image 2026-11-30 at 5.44.15 AM.jpeg', '10.jpeg', '9.jpeg'],
      description: 'Clean Punjab Excise, Taxation & Narcotics Control style 3D plate pair with crisp embossed digits and official corner insignia.',
      chips: ['Punjab ET&NC', '3D Raised', 'Twin Pair'],
      specs: {
        Province: 'Punjab',
        Style: 'ET&NC Standard White',
        Finish: '3D Embossed Matte/Gloss',
        Base: 'Reinforced Alloy',
        Fitment: 'Car & Bike Available',
        Delivery: 'All Pakistan'
      },
      highlights: ['High-contrast black digits', 'Clean stamped rim', 'Long-lasting 3D finish'],
      status: 'Ready to Order'
    },
    {
      id: 'sindh-ajrak-white',
      name: 'Sindh Ajrak White Edition',
      region: 'Sindh',
      category: 1,
      sampleNo: 'AFR-2024',
      image: '6.jpeg',
      gallery: ['6.jpeg', '7.jpeg', '8.jpeg'],
      description: 'Iconic white Sindh registration plate crowned with traditional crimson-and-black Ajrak motif and provincial seal for cars and motorcycles.',
      chips: ['Ajrak Border', 'Car & Bike', '3D Finish'],
      specs: {
        Province: 'Sindh',
        Style: 'White + Vertical Ajrak',
        Finish: '3D Embossed Letters',
        Base: 'Reflective Aluminum',
        Fitment: 'Car & Bike Set',
        Delivery: 'All Pakistan'
      },
      highlights: ['Traditional Ajrak artwork', 'Fade-proof ink', 'Available in car & bike format'],
      status: 'Ready to Order'
    },
    {
      id: 'sindh-ajrak-yellow',
      name: 'Sindh Ajrak Yellow Edition',
      region: 'Sindh',
      category: 1,
      sampleNo: 'AFR-2024',
      image: '7.jpeg',
      gallery: ['7.jpeg', '8.jpeg', '6.jpeg'],
      description: 'High-visibility amber-yellow Sindh Ajrak plate crafted with deep 3D raised lettering and authentic heritage border pattern.',
      chips: ['Amber Yellow', 'Ajrak Trim', 'High Visibility'],
      specs: {
        Province: 'Sindh',
        Style: 'Yellow + Vertical Ajrak',
        Finish: '3D Embossed Gloss',
        Base: 'Heavy-Duty Aluminum',
        Fitment: 'Car & Bike Set',
        Delivery: 'All Pakistan'
      },
      highlights: ['Vibrant yellow reflective coat', 'Sharp 3D shadow depth', 'Custom number ready'],
      status: 'Ready to Order'
    },
    {
      id: 'ict-classic-white',
      name: 'ICT Islamabad Classic',
      region: 'Islamabad (ICT)',
      category: 0,
      sampleNo: 'LC-594',
      image: '4.jpeg',
      gallery: ['4.jpeg', '2.jpeg', '9.jpeg'],
      description: 'Minimalist all-white ICT Islamabad number plate with centered ICT header, crisp embossed registration code, and clean black rim.',
      chips: ['Minimal Classic', 'ICT Header', '3D Embossed'],
      specs: {
        Province: 'Islamabad (ICT)',
        Style: 'Clean White Classic',
        Finish: '3D Embossed',
        Base: 'Heavy-Duty Aluminum',
        Fitment: 'Car & Bike Available',
        Delivery: 'All Pakistan'
      },
      highlights: ['Clean timeless layout', 'Precision molded border', 'Rust & peel resistant'],
      status: 'Ready to Order'
    },
    {
      id: 'balochistan-quetta-studio',
      name: 'Balochistan Quetta Custom',
      region: 'Balochistan · Quetta',
      category: 2,
      sampleNo: 'AFR-024',
      image: '5.jpeg',
      gallery: ['5.jpeg', 'WhatsApp Image 2026-11-30 at 5.44.14 AM.jpeg', '9.jpeg'],
      description: 'Custom Quetta Balochistan single or twin plate featuring the camel-and-mountains provincial seal and bold 3D registration digits.',
      chips: ['Quetta Custom', 'Center Seal', 'Bold Digits'],
      specs: {
        Province: 'Balochistan (Quetta)',
        Style: 'Classic Quetta Crest',
        Finish: '3D Gloss Embossed',
        Base: 'Aluminum Plate',
        Fitment: 'Car & Bike Available',
        Delivery: 'All Pakistan'
      },
      highlights: ['Bold high-legibility font', 'Waterproof sealed finish', 'Tailored to your digits'],
      status: 'Ready to Order'
    },
    {
      id: 'sindh-top-ajrak',
      name: 'Sindh Top-Band Ajrak',
      region: 'Sindh',
      category: 1,
      sampleNo: 'AFR-024',
      image: '8.jpeg',
      gallery: ['8.jpeg', '7.jpeg', '6.jpeg'],
      description: 'Full-width top Ajrak crown design on golden-yellow Sindh plate with centered provincial emblem and bold 3D registration font.',
      chips: ['Top Ajrak Crown', 'Golden Yellow', '3D Raised'],
      specs: {
        Province: 'Sindh',
        Style: 'Top Ajrak Band',
        Finish: '3D Raised Gloss',
        Base: 'Aluminum Plate',
        Fitment: 'Car & Bike Available',
        Delivery: 'All Pakistan'
      },
      highlights: ['Full horizontal Ajrak strip', 'Crisp embossed rim', 'Custom digits supported'],
      status: 'Ready to Order'
    },
    {
      id: 'punjab-etnc-classic',
      name: 'Punjab ET&NC Single & Pair',
      region: 'Punjab (ET&NC)',
      category: 0,
      sampleNo: 'AFR-024',
      image: '10.jpeg',
      gallery: ['10.jpeg', 'WhatsApp Image 2026-11-30 at 5.44.15 AM.jpeg', '9.jpeg'],
      description: 'Precision-cut Punjab ET&NC white plate with official provincial emblem on the top left and razor-sharp 3D raised lettering.',
      chips: ['Punjab Excise', 'Crisp 3D Font', 'Weatherproof'],
      specs: {
        Province: 'Punjab',
        Style: 'Classic White + Crest',
        Finish: '3D Embossed',
        Base: 'Heavy-Duty Aluminum',
        Fitment: 'Car & Bike Available',
        Delivery: 'All Pakistan'
      },
      highlights: ['Precision laser alignment', 'Fade-proof black coating', 'Fast dispatch'],
      status: 'Ready to Order'
    },
    {
      id: 'pakistan-custom-collection',
      name: 'All-Pakistan Custom Lineup',
      region: 'Nationwide Custom',
      category: 2,
      sampleNo: 'CUSTOM',
      image: '9.jpeg',
      gallery: ['9.jpeg', '2.jpeg', 'WhatsApp Image 2026-11-30 at 5.44.14 AM.jpeg'],
      description: 'Choose any regional style across Punjab, Sindh, Balochistan, or Islamabad—custom crafted in UK 3D finish for cars and motorbikes.',
      chips: ['All Provinces', 'Custom Build', 'Fleet & Single'],
      specs: {
        Province: 'All Pakistan',
        Style: 'Multi-Province Selection',
        Finish: 'UK 3D Premium Finish',
        Base: 'Aluminum / Acrylic',
        Fitment: 'Car, Bike & Combo',
        Delivery: 'Nationwide Courier'
      },
      highlights: ['Mix & match styles', 'Built by Usman Khan', 'Direct WhatsApp confirmation'],
      status: 'Ready to Order'
    }
  ];

  const DEFAULT_ORDERS = [
    {
      id: 'UK3D-1001',
      createdAt: '2026-11-30T10:15:00Z',
      customerName: 'Tariq Mahmood',
      phone: '03001234567',
      city: 'Quetta',
      address: 'Jinnah Road, Quetta',
      notes: 'Front & rear pair with clean border',
      status: 'In Production',
      items: [
        {
          plateId: 'balochistan-quetta-pair',
          plateName: 'Balochistan Quetta 3D Pair',
          plateNumber: 'QA-9999',
          vehicleType: 'Car',
          packType: 'Front & Rear Pair',
          finish: '3D Embossed Gloss',
          quantity: 1
        }
      ]
    },
    {
      id: 'UK3D-1002',
      createdAt: '2026-12-01T14:40:00Z',
      customerName: 'Bilal Ahmed',
      phone: '03219876543',
      city: 'Islamabad',
      address: 'Sector F-10/3, Islamabad',
      notes: 'Urgent courier delivery',
      status: 'Ready',
      items: [
        {
          plateId: 'ict-blue-band',
          plateName: 'ICT Islamabad Blue Band',
          plateNumber: 'IDL-676',
          vehicleType: 'Car',
          packType: 'Front & Rear Pair',
          finish: '3D Embossed Gloss',
          quantity: 1
        }
      ]
    }
  ];

  let apiAvailable = false;
  let idbInstance = null;

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function readLS() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function writeLS(data) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function openIDB() {
    if (idbInstance) return Promise.resolve(idbInstance);
    if (!global.indexedDB) return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('plates')) {
            db.createObjectStore('plates', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('orders')) {
            const os = db.createObjectStore('orders', { keyPath: 'id' });
            os.createIndex('createdAt', 'createdAt', { unique: false });
          }
        };
        req.onsuccess = (e) => {
          idbInstance = e.target.result;
          resolve(idbInstance);
        };
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  function idbGetAll(storeName) {
    return openIDB().then((db) => {
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readonly');
          const req = tx.objectStore(storeName).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    });
  }

  function idbPutAll(storeName, records, clearFirst) {
    return openIDB().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          if (clearFirst) store.clear();
          records.forEach((rec) => store.put(rec));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    });
  }

  function idbPutOne(storeName, record) {
    return openIDB().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(record);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    });
  }

  function idbDeleteOne(storeName, id) {
    return openIDB().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).delete(id);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    });
  }

  async function probeApi() {
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
      apiAvailable = false;
      return false;
    }
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      apiAvailable = res.ok;
      return apiAvailable;
    } catch (_) {
      apiAvailable = false;
      return false;
    }
  }

  const UK3D_DB = {
    mode: 'Browser IndexedDB',

    async init() {
      const hasApi = await probeApi();
      if (hasApi) {
        try {
          const res = await fetch('/api/db', { cache: 'no-store' });
          if (res.ok) {
            const serverData = await res.json();
            const plates = serverData.plates && serverData.plates.length ? serverData.plates : clone(DEFAULT_PLATES);
            const orders = Array.isArray(serverData.orders) ? serverData.orders : clone(DEFAULT_ORDERS);
            await idbPutAll('plates', plates, true);
            await idbPutAll('orders', orders, true);
            writeLS({ plates, orders });
            this.mode = 'Local Server (db.json) + IndexedDB';
            return { plates, orders, mode: this.mode };
          }
        } catch (_) {}
      }

      let plates = await idbGetAll('plates');
      let orders = await idbGetAll('orders');
      const ls = readLS();

      if (!plates || !plates.length) {
        plates = ls && ls.plates && ls.plates.length ? ls.plates : clone(DEFAULT_PLATES);
        await idbPutAll('plates', plates, true);
      }

      if (orders === null) {
        orders = ls && Array.isArray(ls.orders) ? ls.orders : clone(DEFAULT_ORDERS);
      } else if (!orders.length && (!ls || !ls.initialized)) {
        orders = clone(DEFAULT_ORDERS);
        await idbPutAll('orders', orders, true);
      }

      writeLS({ initialized: true, plates, orders });
      this.mode = idbInstance ? 'Browser IndexedDB + Backup' : 'Browser LocalStorage';
      return { plates, orders: sortOrders(orders), mode: this.mode };
    },

    async getPlates() {
      const plates = await idbGetAll('plates');
      if (plates && plates.length) return plates;
      const ls = readLS();
      return (ls && ls.plates) || clone(DEFAULT_PLATES);
    },

    async getOrders() {
      if (apiAvailable) {
        try {
          const res = await fetch('/api/orders', { cache: 'no-store' });
          if (res.ok) {
            const orders = await res.json();
            await idbPutAll('orders', orders, true);
            const ls = readLS() || { plates: clone(DEFAULT_PLATES) };
            writeLS({ initialized: true, plates: ls.plates, orders });
            return sortOrders(orders);
          }
        } catch (_) {}
      }
      const orders = await idbGetAll('orders');
      if (orders) return sortOrders(orders);
      const ls = readLS();
      return sortOrders((ls && ls.orders) || []);
    },

    async createOrder(payload) {
      const orders = await this.getOrders();
      const maxNum = orders.reduce((acc, o) => {
        const m = String(o.id || '').match(/(\d+)$/);
        return m ? Math.max(acc, parseInt(m[1], 10)) : acc;
      }, 1000);
      const order = {
        id: 'UK3D-' + (maxNum + 1),
        createdAt: new Date().toISOString(),
        customerName: String(payload.customerName || '').trim(),
        phone: String(payload.phone || '').trim(),
        city: String(payload.city || '').trim(),
        address: String(payload.address || '').trim(),
        notes: String(payload.notes || '').trim(),
        status: 'Pending',
        items: clone(payload.items || [])
      };

      if (apiAvailable) {
        try {
          const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
          });
          if (res.ok) {
            const saved = await res.json();
            await idbPutOne('orders', saved);
            const all = [saved, ...orders.filter((x) => x.id !== saved.id)];
            writeLS({ initialized: true, plates: await this.getPlates(), orders: all });
            return saved;
          }
        } catch (_) {}
      }

      await idbPutOne('orders', order);
      const next = [order, ...orders];
      writeLS({ initialized: true, plates: await this.getPlates(), orders: next });
      return order;
    },

    async updateOrderStatus(orderId, status) {
      const orders = await this.getOrders();
      const target = orders.find((o) => o.id === orderId);
      if (!target) return null;
      target.status = status;

      if (apiAvailable) {
        try {
          await fetch('/api/orders/' + encodeURIComponent(orderId), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
          });
        } catch (_) {}
      }

      await idbPutOne('orders', target);
      writeLS({ initialized: true, plates: await this.getPlates(), orders });
      return target;
    },

    async deleteOrder(orderId) {
      if (apiAvailable) {
        try {
          await fetch('/api/orders/' + encodeURIComponent(orderId), { method: 'DELETE' });
        } catch (_) {}
      }
      await idbDeleteOne('orders', orderId);
      const orders = (await this.getOrders()).filter((o) => o.id !== orderId);
      writeLS({ initialized: true, plates: await this.getPlates(), orders });
      return orders;
    },

    async resetDemoData() {
      const plates = clone(DEFAULT_PLATES);
      const orders = clone(DEFAULT_ORDERS);
      if (apiAvailable) {
        try {
          await fetch('/api/reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ plates, orders })
          });
        } catch (_) {}
      }
      await idbPutAll('plates', plates, true);
      await idbPutAll('orders', orders, true);
      writeLS({ initialized: true, plates, orders });
      return { plates, orders: sortOrders(orders) };
    },

    async exportJSON() {
      const plates = await this.getPlates();
      const orders = await this.getOrders();
      return JSON.stringify(
        {
          meta: {
            brand: 'UK 3D Plates by Usman Khan',
            location: 'Quetta, Pakistan',
            whatsapp: '03371210008',
            exportedAt: new Date().toISOString()
          },
          plates,
          orders
        },
        null,
        2
      );
    }
  };

  function sortOrders(list) {
    return [...(list || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  global.UK3D_DB = UK3D_DB;
})(window);
