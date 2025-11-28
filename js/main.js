const API_URL = "https://69288512b35b4ffc5015fc51.mockapi.io/db"
let orders = []
let editingOrderId = null
let confirmingDeleteId = null

document.addEventListener("DOMContentLoaded", () => {
  loadOrders()
  setupEventListeners()
})

function setupEventListeners() {
  const form = document.getElementById("orderForm")
  const searchInput = document.getElementById("searchInput")

  form.addEventListener("submit", handleFormSubmit)
  searchInput.addEventListener("input", handleSearch)

  document.getElementById("cancelBtn").addEventListener("click", clearForm)
  document.getElementById("cancelDeleteBtn").addEventListener("click", closeConfirmModal)
  document.getElementById("confirmDeleteBtn").addEventListener("click", confirmDelete)
}

// Cargar pedidos
async function loadOrders() {
  try {
    const response = await fetch(API_URL)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    orders = await response.json()
    renderTable()
    updateStats()
  } catch (error) {
    console.error("Error al cargar pedidos:", error)
    showAlert("error", "Error al cargar los pedidos")
  }
}

// Crear o actualizar pedido
async function handleFormSubmit(e) {
  e.preventDefault()

  const formData = {
    order_id: Number(document.getElementById("orderId").value),
    customer_id: Number(document.getElementById("customerId").value),
    order_date: document.getElementById("orderDate").value,
    product_id: document.getElementById("productId").value,
    product_name: document.getElementById("productName").value,
    product_category: document.getElementById("productCategory").value,
    price: Number(document.getElementById("price").value),
    quantity: Number(document.getElementById("quantity").value),
    order_total: Number(document.getElementById("orderTotal").value),
    payment_method: document.getElementById("paymentMethod").value,
    discount_applied: document.getElementById("discountApplied").value === "true",
    discount_amount: Number(document.getElementById("discountAmount").value) || 0,
    promo_code_used: document.getElementById("promoCode").value,
    customer_age_group: document.getElementById("customerAgeGroup").value,
    customer_gender: document.getElementById("customerGender").value,
    customer_region: document.getElementById("customerRegion").value,
    marketing_channel: document.getElementById("marketingChannel").value,
    device_used: document.getElementById("deviceUsed").value,
    repeat_customer: document.getElementById("repeatCustomer").value === "true",
  }

  try {
    if (editingOrderId) {
      await fetch(`${API_URL}/${editingOrderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      showAlert("success", "Pedido actualizado")
    } else {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      showAlert("success", "Pedido creado")
    }
    clearForm()
    await loadOrders()
  } catch (error) {
    console.error("Error al guardar:", error)
    showAlert("error", "Error al guardar los datos")
  }
}

// Editar pedido
function editOrder(id) {
  const order = orders.find(o => o.id === id)
  if (!order) return showAlert("error", "Pedido no encontrado")

  editingOrderId = id

  document.getElementById("orderId").value = order.order_id ?? ""
  document.getElementById("customerId").value = order.customer_id ?? ""
  document.getElementById("orderDate").value = order.order_date ?? ""
  document.getElementById("productId").value = order.product_id ?? ""
  document.getElementById("productName").value = order.product_name ?? ""
  document.getElementById("productCategory").value = order.product_category ?? ""
  document.getElementById("price").value = order.price ?? ""
  document.getElementById("quantity").value = order.quantity ?? ""
  document.getElementById("orderTotal").value = order.order_total ?? ""
  document.getElementById("discountApplied").value = order.discount_applied ? "true" : "false"
  document.getElementById("discountAmount").value = order.discount_amount ?? ""
  document.getElementById("promoCode").value = order.promo_code_used ?? ""
  document.getElementById("paymentMethod").value = order.payment_method ?? ""
  document.getElementById("deviceUsed").value = order.device_used ?? ""
  document.getElementById("customerAgeGroup").value = order.customer_age_group ?? ""
  document.getElementById("customerGender").value = order.customer_gender ?? ""
  document.getElementById("customerRegion").value = order.customer_region ?? ""
  document.getElementById("marketingChannel").value = order.marketing_channel ?? ""
  document.getElementById("repeatCustomer").value = order.repeat_customer ? "true" : "false"

  document.getElementById("submitBtn").textContent = "Actualizar Pedido"
  document.getElementById("cancelBtn").style.display = "inline-block"
}

// Abrir modal de eliminar
function deleteOrder(id) {
  confirmingDeleteId = id
  document.getElementById("confirmModal").classList.add("active")
}

// Confirmar eliminación
async function confirmDelete() {
  if (!confirmingDeleteId) return
  try {
    await fetch(`${API_URL}/${confirmingDeleteId}`, { method: "DELETE" })
    showAlert("success", "Pedido eliminado")
    await loadOrders()
  } catch (error) {
    console.error("Error al eliminar:", error)
    showAlert("error", "Error al eliminar")
  }
  closeConfirmModal()
}

// Cerrar modal
function closeConfirmModal() {
  confirmingDeleteId = null
  document.getElementById("confirmModal").classList.remove("active")
}

// Limpiar formulario
function clearForm() {
  document.getElementById("orderForm").reset()
  editingOrderId = null
  document.getElementById("submitBtn").textContent = "Guardar Pedido"
  document.getElementById("cancelBtn").style.display = "none"
}

// Renderizar tabla
function renderTable(list = orders) {
  const tbody = document.getElementById("ordersTableBody")
  tbody.innerHTML = ""

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-message">No hay pedidos registrados</td></tr>`
    return
  }

  list.forEach(order => {
    tbody.innerHTML += `
      <tr>
        <td>#${order.order_id ?? ""}</td>
        <td>${order.product_name ?? ""}</td>
        <td>${order.customer_id ?? ""}</td>
        <td>$${Number(order.order_total || 0).toFixed(2)}</td>
        <td>${order.order_date ?? ""}</td>
        <td>${order.customer_region ?? ""}</td>
        <td>${order.marketing_channel ?? ""}</td>
        <td class="action-buttons">
          <button class="btn btn-edit" onclick="editOrder('${order.id}')">Editar</button>
          <button class="btn btn-danger" onclick="deleteOrder('${order.id}')">Eliminar</button>
        </td>
      </tr>
    `
  })
}

// Buscar pedidos
function handleSearch(e) {
  const q = e.target.value.toLowerCase()
  const filtered = orders.filter(o =>
    (o.product_name ?? "").toLowerCase().includes(q) ||
    (o.customer_region ?? "").toLowerCase().includes(q) ||
    String(o.order_id ?? "").includes(q)
  )
  renderTable(filtered)
}

// Actualizar estadísticas
function updateStats() {
  const totalOrders = orders.length
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.order_total || 0), 0)
  const average = totalOrders ? totalRevenue / totalOrders : 0

  document.getElementById("totalOrders").textContent = totalOrders
  document.getElementById("totalRevenue").textContent = `$${totalRevenue.toFixed(2)}`
  document.getElementById("averageOrder").textContent = `$${average.toFixed(2)}`
}

// Alertas
function showAlert(type, msg) {
  const alert = document.getElementById(`${type}Alert`)
  alert.textContent = msg
  alert.style.display = "block"
  setTimeout(() => alert.style.display = "none", 3000)
}
