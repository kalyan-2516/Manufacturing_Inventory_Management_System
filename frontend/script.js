let stockChart;

const API = "http://localhost:5000/api/inventory";

const form = document.getElementById("inventoryForm");
const table = document.getElementById("inventoryTable");
const insights = document.getElementById("insights");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("itemId").value;

  const item = {
    name: document.getElementById("name").value,
    category: document.getElementById("category").value,
    quantity: Number(document.getElementById("quantity").value),
    threshold: Number(document.getElementById("threshold").value),
    supplier: document.getElementById("supplier").value
  };

  if (id) {
    await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    });
  } else {
    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    });
  }

  form.reset();
  document.getElementById("itemId").value = "";
  loadData();
});

async function loadData() {
  try {
    const res = await fetch(API);
    const data = await res.json();

    table.innerHTML = "";

    let totalStock = 0;
    let lowCount = 0;

    data.forEach(item => {
      totalStock += item.quantity;
      if (item.quantity < item.threshold) lowCount++;

      table.innerHTML += `
        <tr>
          <td>${item.name}</td>
          <td>${item.category}</td>
          <td class="${item.quantity < item.threshold ? 'low' : ''}">
            ${item.quantity}
          </td>
          <td>${item.threshold}</td>
          <td>${item.supplier || '-'}</td>
          <td>
            <button onclick="editItem('${item._id}')">Edit</button>
            <button onclick="deleteItem('${item._id}')">Delete</button>
          </td>
        </tr>
      `;
    });

    insights.innerHTML = `
      <p><strong>Total Items:</strong> ${data.length}</p>
      <p><strong>Total Quantity:</strong> ${totalStock}</p>
      <p><strong>Low Stock Items:</strong> ${lowCount}</p>
    `;

    // 🔥 Chart Section (Correct Version)
    const canvas = document.getElementById("stockChart");

    if (canvas && typeof Chart !== "undefined") {
      const ctx = canvas.getContext("2d");

      const labels = data.map(item => item.name);
      const quantities = data.map(item => item.quantity);

      if (stockChart) {
        stockChart.destroy();
      }

      stockChart = new Chart(ctx, {
        type: "bar",
        data: {
          labels: labels,
          datasets: [{
            label: "Stock Quantity",
            data: quantities,
            backgroundColor: "rgba(44, 62, 80, 0.7)"
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    }

    // 🔔 Fetch Low Stock Alerts
const alertList = document.getElementById("alertList");

if (alertList) {
  const alertRes = await fetch(`${API}/alerts/low-stock`);
  const alerts = await alertRes.json();

  alertList.innerHTML = "";

  if (alerts.length === 0) {
    alertList.innerHTML = "<li>No low stock items</li>";
  } else {
    alerts.forEach(item => {
      alertList.innerHTML += `
        <li style="color:red;">
          ${item.name} is below threshold!
        </li>
      `;
    });
  }
}

  } catch (error) {
    console.error("Error loading data:", error);
  }
}

async function editItem(id) {
  const res = await fetch(`${API}/${id}`);
  const item = await res.json();

  document.getElementById("itemId").value = item._id;
  document.getElementById("name").value = item.name;
  document.getElementById("category").value = item.category;
  document.getElementById("quantity").value = item.quantity;
  document.getElementById("threshold").value = item.threshold;
  document.getElementById("supplier").value = item.supplier;
}

async function deleteItem(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadData();
}

loadData();