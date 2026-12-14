// CONFIGURAÇÃO: coloque o WhatsApp do estabelecimento com código do país e DDD.
 // Exemplo: 5511999999999 (55 = Brasil, 11 = DDD, depois o número).
const WHATSAPP_NUMBER = "5511915017182";

const menu = [
  {id:"cafta",category:"especiais",name:"Cafta",price:12},
  {id:"cafta-mussarela",category:"especiais",name:"Cafta com mussarela",price:14},
  {id:"cafta-bacon",category:"especiais",name:"Cafta com bacon",price:14},
  {id:"medalhao-mussarela",category:"especiais",name:"Medalhão com mussarela",price:14},
  {id:"medalhao-cheddar",category:"especiais",name:"Medalhão com cheddar",price:14},
  {id:"medalhao-azeitona",category:"especiais",name:"Medalhão mussarela e azeitona",price:14},
  {id:"linguica-apimentada",category:"especiais",name:"Linguiça apimentada",price:12},
  {id:"carne",category:"espetinhos",name:"Espetinho de carne",price:10},
  {id:"misto",category:"espetinhos",name:"Espetinho misto",price:10},
  {id:"linguica",category:"espetinhos",name:"Espetinho de linguiça",price:10},
  {id:"frango",category:"espetinhos",name:"Espetinho de frango",price:10},
  {id:"vinagrete",category:"acompanhamentos",name:"Vinagrete",price:10},
  {id:"queijo-coalho",category:"acompanhamentos",name:"Queijo coalho",price:10},
  {id:"batata",category:"acompanhamentos",name:"Batata em conserva",price:10},
  {id:"pao-alho",category:"acompanhamentos",name:"Pão de alho",price:10},
  {id:"jantinha-p",category:"jantinhas",name:"Jantinha P — arroz, vinagrete, farofa, batata em conserva e 1 espeto",price:15},
  {id:"jantinha-g",category:"jantinhas",name:"Jantinha G — arroz, vinagrete, farofa, batata em conserva e 2 espetos",price:25},
  {id:"coca",category:"bebidas",name:"Coca-Cola lata",price:6},
  {id:"guarana",category:"bebidas",name:"Guaraná lata",price:6},
  {id:"delvalle-laranja",category:"bebidas",name:"Del Valle de laranja",price:6},
  {id:"delvalle-uva",category:"bebidas",name:"Del Valle de uva",price:6},
  {id:"agua",category:"bebidas",name:"Água",price:3}
];
const categoryNames = {
  especiais:"Espetinhos especiais",espetinhos:"Espetinhos",
  acompanhamentos:"Acompanhamentos",jantinhas:"Jantinhas",bebidas:"Bebidas"
};
const cart = {};
const money = value => value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

function renderMenu(){
  const root=document.getElementById("menu-list");
  root.innerHTML=Object.keys(categoryNames).map(category=>{
    const products=menu.filter(p=>p.category===category);
    return `<section class="menu-category" id="${category}">
      <h3 class="category-title">${categoryNames[category]}</h3>
      <div class="product-grid">${products.map(p=>`
        <article class="product-card">
          <div><h4>${p.name}</h4><p>${money(p.price)}</p></div>
          <button class="add-btn" data-add="${p.id}" aria-label="Adicionar ${p.name}">+</button>
        </article>`).join("")}</div></section>`;
  }).join("");
  root.addEventListener("click",e=>{
    const button=e.target.closest("[data-add]");
    if(button){changeQuantity(button.dataset.add,1);button.textContent="✓";setTimeout(()=>button.textContent="+",650);}
  });
}
function changeQuantity(id,amount){
  cart[id]=(cart[id]||0)+amount;
  if(cart[id]<=0)delete cart[id];
  renderCart();
}
function renderCart(){
  const entries=Object.entries(cart);
  const count=entries.reduce((sum,[,qty])=>sum+qty,0);
  const total=entries.reduce((sum,[id,qty])=>sum+menu.find(p=>p.id===id).price*qty,0);
  document.getElementById("cart-count").textContent=count;
  document.getElementById("cart-total").textContent=money(total);
  document.getElementById("checkout-btn").disabled=count===0;
  document.getElementById("cart-items").innerHTML=entries.length?entries.map(([id,qty])=>{
    const p=menu.find(item=>item.id===id);
    return `<div class="cart-row"><div><strong>${p.name}</strong><small>${money(p.price)} cada · ${money(p.price*qty)}</small></div>
      <div class="quantity"><button data-change="${id}" data-amount="-1" aria-label="Diminuir">−</button><b>${qty}</b><button data-change="${id}" data-amount="1" aria-label="Aumentar">+</button></div></div>`;
  }).join(""):`<div class="empty-cart">Seu carrinho está vazio.<br><span>Escolha algo delicioso no cardápio!</span></div>`;
}
document.getElementById("cart-items").addEventListener("click",e=>{
  const b=e.target.closest("[data-change]");
  if(b)changeQuantity(b.dataset.change,Number(b.dataset.amount));
});
const drawer=document.getElementById("cart-drawer"),overlay=document.getElementById("cart-overlay");
function openCart(){drawer.classList.add("open");overlay.classList.add("show");drawer.setAttribute("aria-hidden","false");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show");drawer.setAttribute("aria-hidden","true");}
document.getElementById("open-cart").addEventListener("click",openCart);
document.getElementById("close-cart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.getElementById("checkout-btn").addEventListener("click",()=>{
  closeCart();document.getElementById("checkout-modal").classList.add("show");
});
document.getElementById("close-modal").addEventListener("click",()=>document.getElementById("checkout-modal").classList.remove("show"));
document.getElementById("checkout-modal").addEventListener("click",e=>{
  if(e.target.id==="checkout-modal")e.currentTarget.classList.remove("show");
});
document.querySelectorAll('input[name="delivery"]').forEach(input=>input.addEventListener("change",()=>{
  const isDelivery=document.querySelector('input[name="delivery"]:checked').value==="Entrega";
  document.getElementById("customer-address").required=isDelivery;
  document.getElementById("customer-address").placeholder=isDelivery?"Rua, número, bairro e complemento":"Não é necessário para retirada";
}));
document.getElementById("checkout-form").addEventListener("submit",e=>{
  e.preventDefault();
  if(WHATSAPP_NUMBER==="5511999999999"){
    alert("Antes de publicar, configure o número de WhatsApp do estabelecimento no arquivo script.js.");
    return;
  }
  const data=new FormData(e.currentTarget);
  const items=Object.entries(cart).map(([id,qty])=>{
    const p=menu.find(item=>item.id===id);
    return `• ${qty}x ${p.name} — ${money(p.price*qty)}`;
  });
  const total=Object.entries(cart).reduce((sum,[id,qty])=>sum+menu.find(p=>p.id===id).price*qty,0);
  const delivery=data.get("delivery");
  const lines=[
    "🔥 *NOVO PEDIDO — ESPETINHÔ DOS BROTHERS*","",
    `*Nome:* ${data.get("name")}`,`*Telefone:* ${data.get("phone")}`,
    `*Recebimento:* ${delivery}`,
    ...(delivery==="Entrega"?[`*Endereço:* ${data.get("address")}`]:[]),
    "","*ITENS DO PEDIDO:*",...items,"",
    `*Subtotal: ${money(total)}*`,
    ...(data.get("notes")?[`*Observações:* ${data.get("notes")}`]:[]),
    "","Aguardo a confirmação do pedido. Obrigado!"
  ];
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`,"_blank","noopener");
});
document.getElementById("year").textContent=new Date().getFullYear();
renderMenu();renderCart();