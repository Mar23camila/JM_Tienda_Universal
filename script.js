/* ==========================================================
   JM Tienda Universal NEW — app.js
   Incluye soporte de localStorage para carrito y favoritos
   ========================================================== */

let catalogoOriginal = '';

const categorias = [
  { nombre: 'Accesorios', 
        icon: '💍', color: '#fde9a2' 
  },
  { nombre: 'Cuidado facial', 
    icon: '✨', color: '#fcd5b0' 
  },
  { nombre: 'Cuerpo',      
      icon: '🧴', color: '#b8ead6' 
  },
  { nombre: 'Cabello',   
         icon: '💇', color: '#f9c6d0' 
  },
  { nombre: 'Maquillaje', 
        icon: '💄', color: '#d5c8f0' 
  },
  { nombre: 'Bolsos',    
         icon: '👜', color: '#b8daf5' 
  },
];

const productos = [
  { id:1,  nombre:'Serum vitamina C',      cat:'Cuidado facial', precio:45000, antes:58000,  icon:'✨', color:'#fcd5b0', oferta:true,  featured:true  },
  { id:2,  nombre:'Collar dorado delicado',cat:'Accesorios',     precio:32000, antes:null,   icon:'💍', color:'#fde9a2', oferta:false, featured:true  },
  { id:3,  nombre:'Crema corporal lavanda',cat:'Cuerpo',         precio:28000, antes:38000,  icon:'🧴', color:'#b8ead6', oferta:true,  featured:true  },
  { id:4,  nombre:'Bolso mini rosado',     cat:'Bolsos',         precio:89000, antes:120000, icon:'👜', color:'#b8daf5', oferta:true,  featured:true  },
  { id:5,  nombre:'Labial satinado rosa',  cat:'Maquillaje',     precio:22000, antes:null,   icon:'💄', color:'#d5c8f0', oferta:false, featured:false },
  { id:6,  nombre:'Mascarilla capilar',    cat:'Cabello',        precio:35000, antes:46000,  icon:'💇', color:'#f9c6d0', oferta:true,  featured:false },
  { id:7,  nombre:'Aceite esencial rosas', cat:'Cuerpo',         precio:42000, antes:null,   icon:'🌹', color:'#b8ead6', oferta:false, featured:false },
  { id:8,  nombre:'Aretes perlas vintage', cat:'Accesorios',     precio:27000, antes:35000,  icon:'💫', color:'#fde9a2', oferta:true,  featured:false },
  { id:9,  nombre:'Set brochas maquillaje',cat:'Maquillaje',     precio:55000, antes:75000,  icon:'🪮', color:'#d5c8f0', oferta:true,  featured:false },
  { id:10, nombre:'Toalla turbante',       cat:'Cabello',        precio:18000, antes:null,   icon:'🌀', color:'#f9c6d0', oferta:false, featured:false },
  { id:11, nombre:'Pulsera charms',        cat:'Accesorios',     precio:24000, antes:30000,  icon:'📿', color:'#fde9a2', oferta:true,  featured:false },
  { id:12, nombre:'Gel limpiador suave',   cat:'Cuidado facial', precio:31000, antes:null,   icon:'🫧', color:'#fcd5b0', oferta:false, featured:false },
];

/* ──────────────────────────────────────────
   PERSISTENCIA — localStorage (carrito/favoritos)
   ────────────────────────────────────────── */
function getCartKey() {
  const user = getSession();
  return `jm_carrito_${user || 'anon'}`;
}

function getFavKey() {
  const user = getSession();
  return `jm_favoritos_${user || 'anon'}`;
}

function loadCarrito() {
  try {
    return JSON.parse(localStorage.getItem(getCartKey())) || [];
  } catch { return []; }
}

function saveCarrito() {
  localStorage.setItem(getCartKey(), JSON.stringify(carrito));
}

function loadFavs() {
  try {
    return JSON.parse(localStorage.getItem(getFavKey())) || [];
  } catch { return []; }
}

function saveFavs() {
  localStorage.setItem(getFavKey(), JSON.stringify(favoritos));
}

/* Estado global (se inicializa vacío, luego se carga con reloadUserData) */
let carrito   = [];
let favoritos = [];
let filtroActivo = 'Todos';

/* ──────────────────────────────────────────
   HELPERS
   ────────────────────────────────────────── */
function isFav(id) { return favoritos.includes(id); }

function toggleFav(id) {
  if (isFav(id)) {
    favoritos = favoritos.filter(f => f !== id);
  } else {
    favoritos.push(id);
  }
  saveFavs();
}

/* ──────────────────────────────────────────
   RENDER — TARJETA DE PRODUCTO
   ────────────────────────────────────────── */
function prodCard(p, badge = false) {
  const desc = p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0;
  const fav  = isFav(p.id) ? '❤️' : '🤍';
  return `
    <div class="prod-card" onclick="showProduct(${p.id})">
      <div class="prod-img" style="background:${p.color}40">
        ${badge && p.oferta ? `<span class="prod-badge">-${desc}%</span>` : ''}
        <span style="font-size:54px">${p.icon}</span>
        <button class="prod-fav" onclick="event.stopPropagation();handleFav(this,${p.id})">${fav}</button>
      </div>
      <div class="prod-info">
        <div class="prod-cat">${p.cat}</div>
        <div class="prod-name">${p.nombre}</div>
        <div class="prod-footer">
          <div>
            <span class="prod-price">$${p.precio.toLocaleString('es-CO')}</span>
            ${p.antes ? `<span class="prod-old">$${p.antes.toLocaleString('es-CO')}</span>` : ''}
          </div>
          <div class="prod-actions">
            <button class="add-btn" onclick="event.stopPropagation();addToCart(${p.id})">+</button>
            
          </div>
        </div>
      </div>
    </div>`;
}

function buildFavoritos() {
  const cont = document.getElementById("favoritos-grid");

  if (!cont) return;
                                                            
  const lista = productos.filter(p => favoritos.includes(p.id));

  if (!lista.length) {
    cont.innerHTML = `<p style="text-align:center;">No tienes favoritos aún 💔</p>`;
    return;
  }

  cont.innerHTML = lista.map(p => prodCard(p, true)).join('');
}

function showProduct(id) {

  const p = productos.find(x => x.id === id);
  if (!p) return;

  const pageCatalogo = document.getElementById('page-catalogo');

  // 🔥 GUARDAR catálogo original (solo una vez)
  if (!catalogoOriginal) {
    catalogoOriginal = pageCatalogo.innerHTML;
  }

  const detailHtml = `
    <div class="product-detail-card">
      <button class="close-detail" onclick="cerrarDetalle()">✕</button>
      <div class="prod-img" style="background:${p.color}40">${p.icon}</div>
      <div class="prod-detail-title">${p.nombre}</div>
      <div class="prod-cat">${p.cat}</div>
      <div class="prod-price">$${p.precio.toLocaleString('es-CO')}</div>
      ${p.antes ? `<div class="prod-old">$${p.antes.toLocaleString('es-CO')}</div>` : ''}
      <p class="prod-desc">Este producto es ideal para tu cuidado personal y estilo diario.</p>
      <button class="add-btn" onclick="addToCart(${p.id})">Agregar al carrito</button>
    </div>`;

  pageCatalogo.innerHTML = `
    <div class="productos" style="padding-top:2.5rem">
      <div class="sec-head">
        <h2>Detalle del producto</h2>
        <p>Información completa del producto seleccionado</p>
      </div>
      ${detailHtml}
    </div>`;

  document.getElementById('page-catalogo').classList.add('active');
}


function handleFav(btn, id) {
  toggleFav(id);
  btn.textContent = isFav(id) ? '❤️' : '🤍';
  buildFavoritos();
}

/* ──────────────────────────────────────────
   BUILD PAGES
   ────────────────────────────────────────── */
function buildHome() {
  document.getElementById('cat-grid').innerHTML = categorias.map(c =>
    `<div class="cat-card" style="background:${c.color}55" onclick="filterAndGo('${c.nombre}')">
       <span class="cat-icon">${c.icon}</span>
       <div class="cat-name">${c.nombre}</div>
     </div>`
  ).join('');

  document.getElementById('featured-grid').innerHTML =
    productos.filter(p => p.featured).map(p => prodCard(p, true)).join('');
}

function buildCatalogo() {
  const cats = ['Todos', ...new Set(productos.map(p => p.cat))];
  document.getElementById('filtros').innerHTML = cats.map(f =>
    `<button class="filtro-btn ${f === filtroActivo ? 'active' : ''}" onclick="setFiltro('${f}')">${f}</button>`
  ).join('');

  const lista = filtroActivo === 'Todos' ? productos : productos.filter(p => p.cat === filtroActivo);
  document.getElementById('catalogo-grid').innerHTML = lista.map(p => prodCard(p, true)).join('');
}

function buildOfertas() {
  document.getElementById('ofertas-grid').innerHTML = productos
    .filter(p => p.oferta)
    .map(p => {
      const desc = p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0;
      return `
        <div class="oferta-card">
          <div class="prod-img" style="background:${p.color}50;position:relative">
            <span style="font-size:54px">${p.icon}</span>
            <span class="descuento-tag">-${desc}%</span>
          </div>
          <div class="prod-info">
            <div class="prod-cat">${p.cat}</div>
            <div class="prod-name">${p.nombre}</div>
            <div class="prod-footer">
              <div>
                <span class="prod-price">$${p.precio.toLocaleString('es-CO')}</span>
                ${p.antes ? `<span class="prod-old">$${p.antes.toLocaleString('es-CO')}</span>` : ''}
              </div>
              <button class="add-btn" onclick="addToCart(${p.id})">+</button>
            </div>
          </div>
        </div>`;
    }).join('');
}

function buildCarrito() {
  const el = document.getElementById('carrito-content');

  if (!carrito.length) {
    el.innerHTML = `
      <div class="carrito-empty">
        <span class="empty-icon">🛍️</span>
        <p>Tu carrito está vacío</p>
        <button class="btn-primary" onclick="showPage('catalogo')">Ver productos</button>
      </div>`;
    return;
  }

  const subtotal = carrito.reduce((s, i) => s + i.precio * i.qty, 0);
  const envio    = 8000;
  const total    = subtotal + envio;

  // 🔥 TIEMPO AUTOMÁTICO (simple)
  let tiempoEnvio = 2;
  if (carrito.length > 3) tiempoEnvio = 3;
  if (carrito.length > 6) tiempoEnvio = 4;

  el.innerHTML = `
    <div class="carrito-items">
      ${carrito.map(i => `
        <div class="carrito-item">
          <div class="ci-icon" style="background:${i.color}40">${i.icon}</div>
          <div class="ci-info">
            <div class="ci-name">${i.nombre}</div>
            <div class="ci-cat">${i.cat}</div>
          </div>
          <div class="ci-controls">
            <button class="qty-btn" onclick="updateQty(${i.id},-1)">−</button>
            <span class="qty-num">${i.qty}</span>
            <button class="qty-btn" onclick="updateQty(${i.id},1)">+</button>
          </div>
          <span class="ci-price">$${(i.precio * i.qty).toLocaleString('es-CO')}</span>
          <button class="ci-del" onclick="removeItem(${i.id})">✕</button>
        </div>
      `).join('')}
    </div>

    <div class="carrito-total">

      <div class="total-row">
        <span>Subtotal</span>
        <span>$${subtotal.toLocaleString('es-CO')}</span>
      </div>

      <div class="total-row">
        <span>Envío</span>
        <span>$${envio.toLocaleString('es-CO')}</span>
      </div>

      <div class="total-final">
        <span>Total</span>
        <span>$${total.toLocaleString('es-CO')}</span>
      </div>

      <!-- 💳 MÉTODO DE PAGO -->
      <div style="margin-top:15px;">
        <h4>💳 Método de pago</h4>
        <select id="metodo-pago" style="width:100%;padding:8px;border-radius:8px;">
          <option value="efectivo">Efectivo</option>
          <option value="tarjeta">Tarjeta</option>
        </select>
      </div>

      <!-- 🚚 TIEMPO AUTOMÁTICO -->
      <div style="margin-top:15px;">
        <h4>🚚 Tiempo de envío estimado</h4>
        <p style="font-weight:bold;">${tiempoEnvio} días</p>
      </div>

      <!-- BOTÓN FINAL -->
      <button class="checkout-btn" onclick="finalizarCompra(${tiempoEnvio})">
        💬 Finalizar pedido →
      </button>

    </div>
  `;
}

function finalizarCompra(tiempoEnvio) {
  const metodo = document.getElementById('metodo-pago').value;

  let mensaje = "Hola! Quiero hacer un pedido:%0A";

  carrito.forEach(p => {
    mensaje += `• ${p.nombre} x${p.qty}%0A`;
  });

  mensaje += `%0A💳 Pago: ${metodo}`;
  mensaje += `%0A🚚 Envío: ${tiempoEnvio} días`;

  window.open(`https://wa.me/573001234567?text=${mensaje}`, '_blank');
}



/* ──────────────────────────────────────────
   ACCIONES CARRITO
   ────────────────────────────────────────── */
function addToCart(id) {
  const p  = productos.find(x => x.id === id);
  const ex = carrito.find(x => x.id === id);
  ex ? ex.qty++ : carrito.push({ ...p, qty: 1 });
  saveCarrito();
  updateCartCount();
  showToast();
}

function updateQty(id, d) {
  const it = carrito.find(x => x.id === id);
  if (!it) return;
  it.qty += d;
  if (it.qty <= 0) carrito = carrito.filter(x => x.id !== id);
  saveCarrito();
  updateCartCount();
  buildCarrito();
}

function removeItem(id) {
  carrito = carrito.filter(x => x.id !== id);
  saveCarrito();
  updateCartCount();
  buildCarrito();
}

function updateCartCount() {
  const countEl = document.getElementById('cart-count');
  if (countEl) {
    countEl.textContent = carrito.reduce((s, i) => s + i.qty, 0);
  }
}

/* ──────────────────────────────────────────
   UI HELPERS
   ────────────────────────────────────────── */
function showToast() {
  const t = document.getElementById('toast');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

function setFiltro(f) {
  filtroActivo = f;
  buildCatalogo();
}

function filterAndGo(cat) {
  filtroActivo = cat;
  showPage('catalogo');
}

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const page = document.getElementById('page-' + name);
  if (page) page.classList.add('active');
  const lnk = document.getElementById('link-' + name);
  if (lnk) lnk.classList.add('active');
  if (name === 'catalogo') buildCatalogo();
  if (name === 'ofertas')  buildOfertas();
  if (name === 'carrito')  buildCarrito();
  if (name === 'favoritos') buildFavoritos();
  window.scrollTo(0, 0);
}

/* ──────────────────────────────────────────
   COUNTDOWN
   ────────────────────────────────────────── */
function tick() {
  let h = +document.getElementById('cd-h').textContent;
  let m = +document.getElementById('cd-m').textContent;
  let s = +document.getElementById('cd-s').textContent;
  s--;
  if (s < 0) { s = 59; m--; }
  if (m < 0) { m = 59; h--; }
  if (h < 0)   h = 23;
  document.getElementById('cd-h').textContent = String(h).padStart(2, '0');
  document.getElementById('cd-m').textContent = String(m).padStart(2, '0');
  document.getElementById('cd-s').textContent = String(s).padStart(2, '0');
}

setInterval(tick, 1000);

/* ==================== CONSTANTES DE AUTENTICACIÓN ==================== */
const AUTH_USER_KEY = 'jmtienda_users';     // array de usuarios
const AUTH_SESSION_KEY = 'jmtienda_session';

/* ==================== FUNCIONES DE USUARIO ==================== */
function saveUser(user) {
  let users = JSON.parse(localStorage.getItem(AUTH_USER_KEY)) || [];
  const index = users.findIndex(u => u.email === user.email);
  if (index !== -1) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(users));
}

function getUser() {
  const sessionEmail = getSession();
  if (!sessionEmail) return null;
  const users = JSON.parse(localStorage.getItem(AUTH_USER_KEY)) || [];
  return users.find(u => u.email === sessionEmail) || null;
}

function setSession(email) {
  localStorage.setItem(AUTH_SESSION_KEY, email);
}

function clearSession() {
  localStorage.removeItem(AUTH_SESSION_KEY);
}

function getSession() {
  return localStorage.getItem(AUTH_SESSION_KEY);
}

/* ──────────────────────────────────────────
   RECARGAR DATOS DEL USUARIO ACTUAL (carrito y favoritos)
   ────────────────────────────────────────── */
function reloadUserData() {
  carrito = loadCarrito();
  favoritos = loadFavs();
  updateCartCount();
  // Refrescar páginas que muestran datos del usuario
  if (document.getElementById('page-favoritos') && document.getElementById('page-favoritos').classList.contains('active')) {
    buildFavoritos();
  }
  if (document.getElementById('page-carrito') && document.getElementById('page-carrito').classList.contains('active')) {
    buildCarrito();
  }
}

/* ──────────────────────────────────────────
   MOSTRAR/OCULTAR PÁGINAS DE AUTENTICACIÓN
   ────────────────────────────────────────── */
function showAuthPage() {
  const nav = document.querySelector('nav');
  if (nav) nav.style.display = 'none';
  showPage('auth');
}

function showMainApp() {
  const nav = document.querySelector('nav');
  if (nav) nav.style.display = 'flex';
  reloadUserData();  // Cargar datos del usuario logueado
  showPage('inicio');
  buildHome();       // Asegurar que el home se construya
}

function logout() {
  clearSession();
  carrito = [];
  favoritos = [];
  updateCartCount();
  showAuthPage();
}

function checkAuth() {
  const sessionEmail = getSession();
  const user = getUser();
  if (sessionEmail && user && user.email === sessionEmail) {
    showMainApp();
  } else {
    showAuthPage();
  }
}

/* ──────────────────────────────────────────
   INICIALIZACIÓN DE EVENTOS (DOMContentLoaded)
   ────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Configurar pestañas de registro/login
  const btnReg = document.getElementById('btn-tab-reg');
  const btnLogin = document.getElementById('btn-tab-login');
  const formReg = document.getElementById('form-reg');
  const formLogin = document.getElementById('form-login');

  if (btnReg && btnLogin && formReg && formLogin) {
    btnReg.addEventListener('click', () => {
      formReg.classList.remove('hidden');
      formLogin.classList.add('hidden');
      btnReg.classList.add('active');
      btnLogin.classList.remove('active');
    });

    btnLogin.addEventListener('click', () => {
      formLogin.classList.remove('hidden');
      formReg.classList.add('hidden');
      btnLogin.classList.add('active');
      btnReg.classList.remove('active');
    });
  }

  // Registro
  const regForm = document.getElementById('form-reg');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const firstName = document.getElementById('reg-first-name').value;
      const lastName = document.getElementById('reg-last-name').value;
      const email = document.getElementById('reg-email').value.toLowerCase();
      const pass = document.getElementById('reg-pass').value;
      saveUser({ firstName, lastName, email, pass });
      setSession(email);
      const msg = document.getElementById('auth-msg');
      if (msg) msg.textContent = 'Registro exitoso';
      setTimeout(() => {
        showMainApp();
      }, 500);
    });
  }

  // Login (corregido)
  const loginForm = document.getElementById('form-login');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.toLowerCase();
      const pass = document.getElementById('login-pass').value;
      const users = JSON.parse(localStorage.getItem(AUTH_USER_KEY)) || [];
      const user = users.find(u => u.email === email && u.pass === pass);
      const msg = document.getElementById('auth-msg');
      if (!user) {
        if (msg) msg.textContent = 'Credenciales incorrectas';
        return;
      }
      setSession(email);
      if (msg) msg.textContent = 'Bienvenido!';
      setTimeout(() => {
        showMainApp();
      }, 500);
    });
  }

  // Buscador
  const buscador = document.getElementById('global-search');
  if (buscador) {
    buscador.addEventListener('input', buscarEnVivo);
  }
  document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      buscarProducto();
    }
  });

  // Verificar autenticación al cargar
  checkAuth();
});

/* ──────────────────────────────────────────
   FUNCIONES DE BÚSQUEDA Y DETALLE
   ────────────────────────────────────────── */
function cerrarDetalle() {
  const pageCatalogo = document.getElementById('page-catalogo');
  if (catalogoOriginal) {
    pageCatalogo.innerHTML = catalogoOriginal;
  }
  showPage('catalogo');
}

function buscarProducto() {
  const texto = document.getElementById('global-search').value.toLowerCase();
  if (!texto) {
    buildCatalogo();
    return;
  }
  const resultados = productos.filter(p =>
    p.nombre.toLowerCase().includes(texto) ||
    p.cat.toLowerCase().includes(texto)
  );
  const cont = document.getElementById('catalogo-grid');
  if (!resultados.length) {
    cont.innerHTML = `<p style="text-align:center;">No se encontraron productos 😢</p>`;
  } else {
    cont.innerHTML = resultados.map(p => prodCard(p, true)).join('');
  }
  showPage('catalogo');
}

function buscarEnVivo() {
  const texto = document.getElementById('global-search').value.toLowerCase().trim();
  const cont = document.getElementById('catalogo-grid');
  if (!texto) {
    buildCatalogo();
    return;
  }
  const producto = productos.find(p =>
    p.nombre.toLowerCase().includes(texto)
  );
  if (!producto) {
    cont.innerHTML = `<p style="text-align:center;">No se encontró el producto 😢</p>`;
  } else {
    cont.innerHTML = prodCard(producto, true);
  }
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-catalogo').classList.add('active');
}

/* ──────────────────────────────────────────
   INIT (se llama desde showMainApp, pero la dejamos por compatibilidad)
   ────────────────────────────────────────── */
function initApp() {
  // No es necesario llamarla directamente porque showMainApp ya construye el home
  console.log('app lista');
}