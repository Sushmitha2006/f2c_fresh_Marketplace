const defaultProducts = [
 {id:1,name:"Fresh Tomato",category:"Vegetables",price:35,stock:40,seller:"Green Valley Farm",location:"Coimbatore",emoji:"🍅",unit:"kg",sellerType:"Farmer"},
 {id:2,name:"Carrot",category:"Vegetables",price:50,stock:25,seller:"Kumar Farms",location:"Ooty",emoji:"🥕",unit:"kg",sellerType:"Farmer"},
 {id:3,name:"Fresh Spinach",category:"Vegetables",price:25,stock:30,seller:"Green Valley Farm",location:"Coimbatore",emoji:"🥬",unit:"bunch",sellerType:"Farmer"},
 {id:4,name:"Banana",category:"Fruits",price:45,stock:35,seller:"Raja Fruit Farm",location:"Trichy",emoji:"🍌",unit:"kg",sellerType:"Farmer"},
 {id:5,name:"Mango",category:"Fruits",price:90,stock:20,seller:"Raja Fruit Farm",location:"Salem",emoji:"🥭",unit:"kg",sellerType:"Farmer"},
 {id:6,name:"Vanjaram Fish",category:"Fish & Seafood",price:650,stock:12,seller:"Coastal Catch",location:"Chennai",emoji:"🐟",unit:"kg",sellerType:"Fisherman"},
 {id:7,name:"Rohu Fish",category:"Fish & Seafood",price:220,stock:18,seller:"Fresh Net Fisheries",location:"Pondicherry",emoji:"🐠",unit:"kg",sellerType:"Fisherman"},
 {id:8,name:"Prawns",category:"Fish & Seafood",price:380,stock:10,seller:"Coastal Catch",location:"Chennai",emoji:"🦐",unit:"kg",sellerType:"Fisherman"},
 {id:9,name:"Country Chicken",category:"Meat & Poultry",price:340,stock:15,seller:"Farm Fresh Poultry",location:"Erode",emoji:"🍗",unit:"kg",sellerType:"Meat seller"},
 {id:10,name:"Mutton Curry Cut",category:"Meat & Poultry",price:780,stock:8,seller:"Village Meat Store",location:"Salem",emoji:"🥩",unit:"kg",sellerType:"Meat seller"}
];
let products = JSON.parse(localStorage.getItem("f2c_products") || "null") || defaultProducts;
let cart = JSON.parse(localStorage.getItem("f2c_cart") || "[]");
let orders = JSON.parse(localStorage.getItem("f2c_orders") || "[]");
let currentCategory = "All";
const money = n => "₹" + Number(n).toFixed(2);
const save = () => {localStorage.setItem("f2c_products",JSON.stringify(products));localStorage.setItem("f2c_cart",JSON.stringify(cart));localStorage.setItem("f2c_orders",JSON.stringify(orders));};
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function showPage(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
 document.getElementById(page+"Page").classList.remove("hidden");
 if(page==="cart")renderCart(); if(page==="checkout")renderCheckout(); if(page==="orders")renderOrders(); if(page==="seller")renderSellerOrders();
 window.scrollTo({top:0,behavior:"smooth"});
}
function renderProducts(list=products){
 const grid=document.getElementById("productGrid");
 grid.innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image">${p.image?`<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}">`:p.emoji||"🧺"}</div><div class="product-info"><h3>${escapeHTML(p.name)}</h3><div class="price">${money(p.price)} <small>/ ${escapeHTML(p.unit||"kg")}</small></div><p class="seller">Seller: ${escapeHTML(p.seller)}</p><p class="detail">📍 ${escapeHTML(p.location)} · ${p.stock} kg available</p><div class="product-actions"><button class="add" onclick="addToCart(${p.id})">Add to Cart</button><button class="buy" onclick="buyNow(${p.id})">Buy Now</button></div></div></article>`).join(""):"<p>No products found in this category.</p>";
}
function filterCategory(category,button){
 currentCategory=category;document.querySelectorAll(".category").forEach(b=>b.classList.remove("active"));if(button)button.classList.add("active");
 document.getElementById("productHeading").textContent=category==="All"?"Popular products":category;
 renderProducts(category==="All"?products:products.filter(p=>p.category===category));
}
function searchProducts(){
 const q=document.getElementById("searchInput").value.trim().toLowerCase();
 showPage("home");document.getElementById("productHeading").textContent=q?`Search results for "${q}"`:"Popular products";
 renderProducts(products.filter(p=>(p.name+" "+p.category+" "+p.seller+" "+p.location).toLowerCase().includes(q)));
 document.getElementById("productsSection").scrollIntoView({behavior:"smooth"});
}
function addToCart(id){
 const p=products.find(x=>x.id===id);if(!p)return;
 const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});
 save();updateCartCount();alert(p.name+" added to cart!");
}
function buyNow(id){const p=products.find(x=>x.id===id);if(!p)return;cart=[{id,qty:1}];save();updateCartCount();showPage("checkout");}
function updateCartCount(){document.getElementById("cartCount").textContent=cart.reduce((n,x)=>n+x.qty,0);}
function cartTotal(){return cart.reduce((sum,item)=>{const p=products.find(x=>x.id===item.id);return sum+(p?p.price*item.qty:0)},0);}
function renderCart(){
 const box=document.getElementById("cartItems");
 if(!cart.length){box.innerHTML="<h3>Your cart is empty</h3><p class='muted'>Browse products and add your favourites.</p><button class='primary' onclick=\"showPage('home')\">Continue shopping</button>";document.getElementById("cartSummary").innerHTML="";return;}
 box.innerHTML=cart.map(item=>{const p=products.find(x=>x.id===item.id);if(!p)return "";return `<div class="cart-row"><div class="cart-thumb">${p.emoji||"🧺"}</div><div><h3>${escapeHTML(p.name)}</h3><div class="muted">${money(p.price)} / ${p.unit||"kg"}</div><div class="qty"><button onclick="changeQty(${p.id},-1)">−</button><b>${item.qty}</b><button onclick="changeQty(${p.id},1)">+</button><button class="remove" onclick="removeCart(${p.id})">Remove</button></div></div><strong>${money(p.price*item.qty)}</strong></div>`}).join("");
 document.getElementById("cartSummary").innerHTML=`<h2>Price details</h2><div class="sum-line"><span>Subtotal</span><b>${money(cartTotal())}</b></div><div class="sum-line"><span>Delivery</span><b>Calculated by seller</b></div><div class="sum-line sum-total"><span>Total</span><b>${money(cartTotal())}</b></div><button class="primary full" onclick="showPage('checkout')">Proceed to Checkout</button>`;
}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<1)cart=cart.filter(x=>x.id!==id);save();updateCartCount();renderCart();}
function removeCart(id){cart=cart.filter(x=>x.id!==id);save();updateCartCount();renderCart();}
function renderCheckout(){
 if(!cart.length){document.getElementById("checkoutSummary").innerHTML="<p>Your cart is empty.</p>";return;}
 document.getElementById("checkoutSummary").innerHTML=`<h2>Order summary</h2>${cart.map(i=>{const p=products.find(x=>x.id===i.id);return p?`<div class="sum-line"><span>${escapeHTML(p.name)} × ${i.qty}</span><b>${money(p.price*i.qty)}</b></div>`:""}).join("")}<div class="sum-line sum-total"><span>Total</span><b>${money(cartTotal())}</b></div><p class="muted">Products from different sellers will be grouped into separate seller orders.</p>`;
}
document.getElementById("checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();if(!cart.length){alert("Your cart is empty.");return;}
 const form=new FormData(e.target), orderId="F2C"+Date.now();
 const items=cart.map(i=>{const p=products.find(x=>x.id===i.id);return p?{...p,qty:i.qty}:null}).filter(Boolean);
 orders.unshift({orderId,date:new Date().toLocaleString(),customer:form.get("name"),phone:form.get("phone"),address:form.get("address"),payment:form.get("payment"),items,total:items.reduce((s,p)=>s+p.price*p.qty,0),status:"Order placed"});
 items.forEach(item=>{const p=products.find(x=>x.id===item.id);if(p)p.stock=Math.max(0,p.stock-item.qty)});
 cart=[];save();updateCartCount();e.target.reset();showPage("success");
});
function renderOrders(){
 const box=document.getElementById("ordersList");
 box.innerHTML=orders.length?orders.map(o=>`<div class="order-card"><h3>Order ${escapeHTML(o.orderId)}</h3><p class="muted">${escapeHTML(o.date)} · ${escapeHTML(o.status)}</p>${o.items.map(i=>`<div class="order-item"><span>${escapeHTML(i.name)} × ${i.qty} kg</span><b>${money(i.price*i.qty)}</b></div>`).join("")}<hr><b>Total: ${money(o.total)}</b><p class="muted">Delivery to: ${escapeHTML(o.address)}</p></div>`).join(""):"<div class='panel'>No orders yet. Your orders will appear here.</div>";
}
document.getElementById("productForm").addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.target),name=f.get("name");
 const emojiMap={"Vegetables":"🥦","Fruits":"🍎","Fish & Seafood":"🐟","Meat & Poultry":"🍗"};
 products.unshift({id:Date.now(),name,category:f.get("category"),price:Number(f.get("price")),stock:Number(f.get("stock")),seller:f.get("seller"),sellerType:f.get("sellerType"),location:f.get("location"),image:f.get("image"),emoji:emojiMap[f.get("category")],unit:"kg"});
 save();e.target.reset();renderProducts(currentCategory==="All"?products:products.filter(p=>p.category===currentCategory));alert("Product added successfully!");renderSellerOrders();
});
function renderSellerOrders(){
 const box=document.getElementById("sellerOrders");
 const rows=orders.flatMap(o=>o.items.map(i=>({o,i})));
 box.innerHTML=rows.length?rows.map(({o,i})=>`<div class="order-card"><b>${escapeHTML(i.name)}</b><p class="muted">Order ${escapeHTML(o.orderId)} · ${i.qty} kg · ${money(i.price*i.qty)}</p><p class="muted">Customer: ${escapeHTML(o.customer)} · ${escapeHTML(o.phone)}</p><p class="muted">Address: ${escapeHTML(o.address)}</p><b>Status: ${escapeHTML(o.status)}</b></div>`).join(""):"<p class='muted'>No orders received yet.</p>";
}
renderProducts();updateCartCount();
