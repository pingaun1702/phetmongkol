// ===============================
// Phet Mongkol Store - script.js
// ระบบสินค้า + ตะกร้า + สมาชิก + ออเดอร์ + แอดมิน
// Username Admin: admin
// Password Admin: 1234
// ===============================

// ---------- โหลดข้อมูลจาก localStorage ----------
let products = JSON.parse(localStorage.getItem("products")) || [
  {
    name: "ปูนซีเมนต์ปอร์ตแลนด์",
    price: 120,
    image:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
    usage: "ใช้สำหรับงานก่อสร้างทั่วไป",
    stock: 100,
  },
  {
    name: "เหล็กเส้นก่อสร้าง",
    price: 250,
    image:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80",
    usage: "ใช้เสริมโครงสร้างคอนกรีต",
    stock: 50,
  },
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let users = JSON.parse(localStorage.getItem("users")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];

// ---------- บันทึกข้อมูล ----------
function saveData() {
  localStorage.setItem("products", JSON.stringify(products));
  localStorage.setItem("cart", JSON.stringify(cart));
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("orders", JSON.stringify(orders));
}

// ---------- แสดงสินค้า ----------
function renderProducts() {
  const productList = document.getElementById("product-list");
  if (!productList) return;

  productList.innerHTML = "";

  products.forEach((product, index) => {
    productList.innerHTML += `
      <div class="card">
        <img
          class="product-img"
          src="${product.image}"
          alt="${product.name}"
          onerror="this.src='https://via.placeholder.com/400x250?text=No+Image'"
        >

        <h3>${product.name}</h3>
        <p><strong>ราคา:</strong> ฿${product.price.toLocaleString()}</p>
        <p><strong>สต็อก:</strong> ${product.stock}</p>
        <p>${product.usage}</p>

        <button class="btn" onclick="addToCart(${index})">
          เพิ่มลงตะกร้า
        </button>
      </div>
    `;
  });
}

// ---------- เพิ่มสินค้า (Admin) ----------
function addProduct() {
  const name = document.getElementById("name")?.value.trim();
  const price = Number(document.getElementById("price")?.value);
  const image = document.getElementById("image")?.value.trim();
  const usage = document.getElementById("usage")?.value.trim();
  const stock = Number(document.getElementById("stock")?.value);

  if (!name || !price || !usage || isNaN(stock)) {
    alert("กรุณากรอกข้อมูลให้ครบ");
    return;
  }

  products.push({
    name,
    price,
    image || "https://via.placeholder.com/400x250?text=Product",
    usage,
    stock,
  });

  saveData();
  alert("เพิ่มสินค้าเรียบร้อยแล้ว");

  // ล้างฟอร์ม
  ["name", "price", "image", "usage", "stock"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });

  // รีเฟรชหน้าหรือแสดงผลใหม่
  if (document.getElementById("product-list")) {
    renderProducts();
  } else {
    location.href = "products.html";
  }
}

// ---------- เพิ่มลงตะกร้า ----------
function addToCart(index) {
  const product = products[index];

  if (!product) return;

  if (product.stock <= 0) {
    alert("สินค้าหมด");
    return;
  }

  // ลดสต็อก
  product.stock--;

  // ตรวจว่ามีสินค้าในตะกร้าแล้วหรือไม่
  const existing = cart.find((item) => item.name === product.name);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  }

  saveData();
  alert("เพิ่มสินค้าลงตะกร้าแล้ว");

  renderProducts();
}

// ---------- แสดงตะกร้า ----------
function renderCart() {
  const cartBox = document.getElementById("cart-items");
  if (!cartBox) return;

  if (cart.length === 0) {
    cartBox.innerHTML = "<p>ยังไม่มีสินค้าในตะกร้า</p>";
    return;
  }

  let total = 0;
  cartBox.innerHTML = "";

  cart.forEach((item, index) => {
    const subtotal = item.price * item.qty;
    total += subtotal;

    cartBox.innerHTML += `
      <div class="card" style="margin-bottom: 20px;">
        <h3>${item.name}</h3>
        <p>ราคา ฿${item.price.toLocaleString()}</p>
        <p>จำนวน ${item.qty}</p>
        <p><strong>รวม ฿${subtotal.toLocaleString()}</strong></p>
        <button class="btn" onclick="removeFromCart(${index})">
          ลบสินค้า
        </button>
      </div>
    `;
  });

  cartBox.innerHTML += `
    <hr style="margin:20px 0;">
    <h2>ยอดรวมทั้งหมด ฿${total.toLocaleString()}</h2>
  `;
}

// ---------- ลบสินค้าออกจากตะกร้า ----------
function removeFromCart(index) {
  const item = cart[index];
  if (!item) return;

  // คืนสต็อก
  const product = products.find((p) => p.name === item.name);
  if (product) {
    product.stock += item.qty;
  }

  // ลบออกจากตะกร้า
  cart.splice(index, 1);

  saveData();
  renderCart();
  renderProducts();
}

// ---------- สมัครสมาชิก ----------
function register() {
  const username = document.getElementById("reg-user")?.value.trim();
  const password = document.getElementById("reg-pass")?.value.trim();

  if (!username || !password) {
    alert("กรุณากรอกข้อมูลให้ครบ");
    return;
  }

  if (users.some((u) => u.username === username)) {
    alert("Username นี้ถูกใช้งานแล้ว");
    return;
  }

  users.push({ username, password });
  saveData();

  alert("สมัครสมาชิกสำเร็จ");
  location.href = "login.html";
}

// ---------- เข้าสู่ระบบสมาชิก ----------
function login() {
  const username = document.getElementById("login-user")?.value.trim();
  const password = document.getElementById("login-pass")?.value.trim();

  const found = users.find(
    (u) => u.username === username && u.password === password
  );

  if (!found) {
    alert("Username หรือ Password ไม่ถูกต้อง");
    return;
  }

  localStorage.setItem("currentUser", username);
  alert("เข้าสู่ระบบสำเร็จ");
  location.href = "products.html";
}

// ---------- Admin Login ----------
function adminLogin() {
  const username = document.getElementById("admin-user")?.value.trim();
  const password = document.getElementById("admin-pass")?.value.trim();

  if (username === "admin" && password === "1234") {
    localStorage.setItem("admin", "true");
    alert("เข้าสู่ระบบแอดมินสำเร็จ");
    location.href = "admin.html";
  } else {
    alert("Username หรือ Password ไม่ถูกต้อง");
  }
}

// ---------- ยืนยันการสั่งซื้อ ----------
function checkout() {
  if (cart.length === 0) {
    alert("ไม่มีสินค้าในตะกร้า");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const order = {
    id: "ORD" + Date.now(),
    user: localStorage.getItem("currentUser") || "Guest",
    items: [...cart],
    total,
    status: "รอดำเนินการ",
    date: new Date().toLocaleString("th-TH"),
  };

  orders.unshift(order);

  cart = [];

  saveData();

  alert("สั่งซื้อสำเร็จ");
  location.href = "orders.html";
}

// ---------- แสดงรายการออเดอร์ ----------
function renderOrders() {
  const ordersList = document.getElementById("orders-list");
  if (!ordersList) return;

  if (orders.length === 0) {
    ordersList.innerHTML = "<p>ยังไม่มีรายการสั่งซื้อ</p>";
    return;
  }

  ordersList.innerHTML = "";

  orders.forEach((order) => {
    const itemsHtml = order.items
      .map(
        (item) =>
          `<li>${item.name} × ${item.qty} = ฿${(
            item.price * item.qty
          ).toLocaleString()}</li>`
      )
      .join("");

    ordersList.innerHTML += `
      <div class="card" style="margin-bottom: 25px;">
        <h3>${order.id}</h3>
        <p><strong>ผู้สั่งซื้อ:</strong> ${order.user}</p>
        <p><strong>วันที่:</strong> ${order.date}</p>
        <p><strong>สถานะ:</strong> ${order.status}</p>
        <ul style="margin: 10px 0 10px 20px;">
          ${itemsHtml}
        </ul>
        <h4>ยอดรวม ฿${order.total.toLocaleString()}</h4>
      </div>
    `;
  });
}

// ---------- เรียกใช้งานอัตโนมัติ ----------
renderProducts();
renderCart();
renderOrders();

// บันทึกสินค้าเริ่มต้นครั้งแรก
saveData();

// Scroll Reveal Animation
function revealOnScroll() {
  const elements = document.querySelectorAll('.fade-up');

  elements.forEach((el) => {
    const top = el.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (top < windowHeight - 100) {
      el.classList.add('show');
    }
  });
}

window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// ==========================================
// Admin Login → ไปหน้า admin.html
// ใส่แทนฟังก์ชัน adminLogin() ใน script.js
// Username: admin
// Password: 1234
// ==========================================

function adminLogin() {
    const username = document.getElementById("admin-user")?.value.trim();
    const password = document.getElementById("admin-pass")?.value.trim();

    if (username === "admin" && password === "1234") {
        // บันทึกสถานะว่าเป็นแอดมิน
        localStorage.setItem("admin", "true");

        alert("เข้าสู่ระบบแอดมินสำเร็จ");

        // ไปยังหน้าจัดการระบบ
        window.location.href = "admin.html";
    } else {
        alert("Username หรือ Password ไม่ถูกต้อง");
    }
}

// ==========================================
// ป้องกันการเข้า admin.html โดยไม่ล็อกอิน
// วางไว้ท้ายไฟล์ script.js
// ==========================================

if (
    window.location.pathname.includes("admin.html") &&
    localStorage.getItem("admin") !== "true"
) {
    alert("กรุณาเข้าสู่ระบบแอดมินก่อน");
    window.location.href = "admin-login.html";
}