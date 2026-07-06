let expenses = [];
let budget = 0;
let editIndex = -1;
let chart;

const budgetInput = document.getElementById("budgetInput");
const expenseNameInput = document.getElementById("name");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

load();
render();

document.getElementById("setBudget").onclick = () => {
  budget = Number(budgetInput.value);

  save();
  render();
};

document.getElementById("addExpense").onclick = () => {
  const expense = {
    name: expenseNameInput.value,
    amount: Number(amountInput.value),
    category: categoryInput.value,
    date: dateInput.value
  };

  if (editIndex == -1) {
    expenses.push(expense);
  } else {
    expenses[editIndex] = expense;
    editIndex = -1;
  }

  save();
  render();
  clearInputs();
};

function render() {
  const table = document.getElementById("expenseTable");
  const categoryTotals = {};
  let total = 0;

  table.innerHTML = "";

  expenses.forEach((e, index) => {
    total += e.amount;
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;

    table.innerHTML += `
      <tr>
        <td>${e.name}</td>
        <td><span class="category-pill">${e.category}</span></td>
        <td>\u20b9${e.amount}</td>
        <td>${e.date}</td>
        <td>
          <div class="action-group">
            <button class="ghost-button" onclick="editExpense(${index})">Edit</button>
            <button class="ghost-button danger-button" onclick="deleteExpense(${index})">Delete</button>
          </div>
        </td>
      </tr>
    `;
  });

  if (expenses.length === 0) {
    table.innerHTML = `
      <tr class="empty-row">
        <td colspan="5">No expenses added yet.</td>
      </tr>
    `;
  }

  document.getElementById("totalExpense").innerHTML = total;
  document.getElementById("budget").innerHTML = budget;
  document.getElementById("remaining").innerHTML = budget - total;
  document.getElementById("categoryCount").innerHTML = Object.keys(categoryTotals).length;

  drawChart();
}

function deleteExpense(index) {
  expenses.splice(index, 1);

  save();
  render();
}

function editExpense(index) {
  const e = expenses[index];

  expenseNameInput.value = e.name;
  amountInput.value = e.amount;
  categoryInput.value = e.category;
  dateInput.value = e.date;
  editIndex = index;
}

function save() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  localStorage.setItem("budget", budget);
}

function load() {
  expenses = JSON.parse(localStorage.getItem("expenses")) || [];
  budget = Number(localStorage.getItem("budget")) || 0;
}

function clearInputs() {
  expenseNameInput.value = "";
  amountInput.value = "";
  dateInput.value = "";
}

function drawChart() {
  const totals = {};

  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(document.getElementById("expenseChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(totals),
      datasets: [{
        data: Object.values(totals),
        backgroundColor: [
          "#47d7ac",
          "#f7c948",
          "#7c9cff",
          "#ff8f70",
          "#d383ff",
          "#ff6b7a"
        ],
        borderColor: "#141412",
        borderWidth: 3,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "#ebe6dc",
            boxWidth: 12,
            padding: 16
          }
        }
      }
    }
  });
}
