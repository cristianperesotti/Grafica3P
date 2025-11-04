// Simple cart implementation using localStorage
const PRODUCTS = [
  {"id":"p1","title":"Cartel A3 - Stock","price":12000,"stock":5,"desc":"Cartel A3 impreso en papel fotográfico."},
  {"id":"p2","title":"Vinilo adhesivo 50x70","price":8500,"stock":10,"desc":"Vinilo resistente para interior/exterior."},
  {"id":"p3","title":"Set accesorios impresión","price":4500,"stock":20,"desc":"Cinta, adhesivos y ganchos para montaje."},
  {"id":"p4","title":"Cartel premium 60x90","price":22000,"stock":2,"desc":"Cartel en PVC 5mm, laminado mate."}
];

function $(sel){return document.querySelector(sel)}
function $all(sel){return Array.from(document.querySelectorAll(sel))}

function formatMoney(n){ return Number(n).toLocaleString('es-AR') }

function loadCart(){ return JSON.parse(localStorage.getItem('cart_imprenta')) || {} }
function saveCart(cart){ localStorage.setItem('cart_imprenta', JSON.stringify(cart)); updateCartCount() }

function updateCartCount(){
  const cart = loadCart()
  const count = Object.values(cart).reduce((s,x)=>s+x,0)
  ['#cart-count','#cart-count-2','#cart-count-3'].forEach(id=>{
    const el = document.querySelector(id)
    if(el) el.textContent = count
  })
}

function openModal(modalId){ const m = document.getElementById(modalId); if(m) m.classList.remove('hidden'); m.setAttribute('aria-hidden','false') }
function closeModal(modalId){ const m = document.getElementById(modalId); if(m) m.classList.add('hidden'); m.setAttribute('aria-hidden','true') }

function renderProducts(){
  const container = document.getElementById('products')
  if(!container) return
  container.innerHTML = ''
  PRODUCTS.forEach(p=>{
    const div = document.createElement('div')
    div.className = 'product'
    div.innerHTML = `
      <div class="thumb">${p.title}</div>
      <h4>${p.title}</h4>
      <div class="price">$${formatMoney(p.price)}</div>
      <div class="desc">${p.desc}</div>
      <div style="margin-top:10px;">
        <button data-id="${p.id}" class="add-btn">Agregar al carrito</button>
      </div>
    `
    container.appendChild(div)
  })
  $all('.add-btn').forEach(b=>{
    b.addEventListener('click', ()=>{
      const id = b.getAttribute('data-id')
      addToCart(id)
    })
  })
}

function addToCart(id){
  const item = PRODUCTS.find(p=>p.id===id)
  if(!item) return alert('Producto no encontrado')
  const cart = loadCart()
  const current = cart[id] || 0
  if(current + 1 > item.stock) return alert('No hay más stock disponible')
  cart[id] = current + 1
  saveCart(cart)
  alert('Producto agregado al carrito')
}

function renderCart(modalPrefix=''){
  const cart = loadCart()
  const itemsContainer = document.getElementById(modalPrefix ? `cart-items-${modalPrefix}` : 'cart-items')
  const totalEl = document.getElementById(modalPrefix ? `cart-total-${modalPrefix}` : 'cart-total')
  if(!itemsContainer || !totalEl) return
  itemsContainer.innerHTML = ''
  let total = 0
  Object.keys(cart).forEach(id=>{
    const qty = cart[id]
    const product = PRODUCTS.find(p=>p.id===id)
    if(!product) return
    const line = document.createElement('div')
    line.className = 'cart-item'
    line.innerHTML = `
      <div>
        <div><strong>${product.title}</strong></div>
        <div class="meta">Precio: $${formatMoney(product.price)} × ${qty}</div>
      </div>
      <div>
        <div style="text-align:right">
          <button class="dec" data-id="${id}">-</button>
          <span style="padding:0 8px">${qty}</span>
          <button class="inc" data-id="${id}">+</button>
          <div style="margin-top:6px"><button class="rm" data-id="${id}">Eliminar</button></div>
        </div>
      </div>
    `
    itemsContainer.appendChild(line)
    total += product.price * qty
  })
  totalEl.textContent = formatMoney(total)
  // bind buttons
  $all('.inc').forEach(b=>b.onclick = ()=>{ changeQty(b.dataset.id, 1, modalPrefix) })
  $all('.dec').forEach(b=>b.onclick = ()=>{ changeQty(b.dataset.id, -1, modalPrefix) })
  $all('.rm').forEach(b=>b.onclick = ()=>{ removeItem(b.dataset.id, modalPrefix) })
}

function changeQty(id, delta, modalPrefix=''){
  const cart = loadCart()
  if(!cart[id]) return
  const product = PRODUCTS.find(p=>p.id===id)
  const newQty = cart[id] + delta
  if(newQty < 1) { delete cart[id] } 
  else if(newQty > product.stock) { return alert('Supera stock disponible') }
  else cart[id] = newQty
  saveCart(cart)
  renderCart(modalPrefix)
}

function removeItem(id, modalPrefix=''){ const cart = loadCart(); delete cart[id]; saveCart(cart); renderCart(modalPrefix) }

function clearCart(){ localStorage.removeItem('cart_imprenta'); updateCartCount(); renderCart(); renderCart('2'); renderCart('3') }

function checkout(){
  const cart = loadCart()
  if(Object.keys(cart).length===0) return alert('El carrito está vacío')
  // Simulate checkout: create a summary and open WhatsApp to contact (could be replaced with real checkout)
  const lines = []
  let total = 0
  Object.keys(cart).forEach(id=>{
    const p = PRODUCTS.find(x=>x.id===id)
    const qty = cart[id]
    lines.push(`${p.title} x${qty} - $${formatMoney(p.price*qty)}`)
    total += p.price*qty
  })
  lines.push(`TOTAL: $${formatMoney(total)}`)
  const message = encodeURIComponent("Hola! Quisiera comprar:\n" + lines.join("\n"))
  // open WhatsApp (user can edit) — fallback to alert if window.open blocked
  const url = `https://wa.me/5493510000000?text=${message}`
  window.open(url, '_blank')
}

document.addEventListener('DOMContentLoaded', ()=>{
  renderProducts()
  updateCartCount()

  // bind cart buttons across pages
  ['cart-btn','cart-btn-2','cart-btn-3'].forEach(id=>{
    const el = document.getElementById(id)
    if(!el) return
    el.addEventListener('click', ()=>{
      const suffix = id.endsWith('-2') ? '2' : (id.endsWith('-3') ? '3' : '')
      openModal(`cart-modal${suffix ? '-' + suffix : ''}`)
      renderCart(suffix)
    })
  })

  // close modals
  ['close-cart','close-cart-2','close-cart-3'].forEach(id=>{
    const el = document.getElementById(id)
    if(el) el.addEventListener('click', ()=> closeModal(el.id.replace('close-cart','cart-modal').replace('_','-')))
  })

  // clear cart buttons
  ['clear-cart','clear-cart-2','clear-cart-3'].forEach(id=>{
    const el = document.getElementById(id)
    if(el) el.addEventListener('click', ()=>{
      if(confirm('¿Vaciar el carrito?')){ clearCart() }
    })
  })

  // checkout buttons
  ['checkout','checkout-2','checkout-3'].forEach(id=>{
    const el = document.getElementById(id)
    if(el) el.addEventListener('click', checkout)
  })

  // ensure cart renders in case modal opened by other means
  document.addEventListener('click', (e)=>{
    if(e.target && e.target.matches('.add-btn')) renderCart()
  })
})
