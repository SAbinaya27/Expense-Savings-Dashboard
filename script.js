
// ==================================
// EXPENSE & SAVINGS DASHBOARD
// ==================================

// Get HTML Elements
const transactionForm = document.getElementById("transactionForm");
const goalForm = document.getElementById("goalForm");

// Load saved data
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let goals = JSON.parse(localStorage.getItem("goals")) || [];

// Save data
function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
    localStorage.setItem("goals", JSON.stringify(goals));
}

// Format Indian Rupees
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}

// ==================================
// ADD TRANSACTION
// ==================================

transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid transaction details!");
        return;
    }

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveData();
    transactionForm.reset();

    updateDashboard();

    alert("Transaction added successfully!");
});

// ==================================
// UPDATE DASHBOARD
// ==================================

function updateDashboard() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalSavings = totalIncome - totalExpense;

    const savingsRate = totalIncome > 0
        ? (totalSavings / totalIncome) * 100
        : 0;

    document.getElementById("totalIncome").textContent =
        formatMoney(totalIncome);

    document.getElementById("totalExpense").textContent =
        formatMoney(totalExpense);

    document.getElementById("totalSavings").textContent =
        formatMoney(totalSavings);

    document.getElementById("savingsRate").textContent =
        savingsRate.toFixed(1) + "%";

    displayTransactions();
    updateCharts();
    displayGoals();
}

// ==================================
// DISPLAY TRANSACTIONS
// ==================================

function displayTransactions() {

    const transactionList = document.getElementById("transactionList");

    transactionList.innerHTML = "";

    const sortedTransactions = [...transactions].sort(
        (a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id
    );

    if (sortedTransactions.length === 0) {
        transactionList.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center">
                    No transactions yet. Add your first transaction!
                </td>
            </tr>
        `;
        return;
    }

    sortedTransactions.forEach(item => {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = item.category;

        const typeCell = document.createElement("td");
        typeCell.textContent = item.type.toUpperCase();
        typeCell.style.color =
            item.type === "income" ? "green" : "red";

        const dateCell = document.createElement("td");
        dateCell.textContent = item.date;

        const amountCell = document.createElement("td");
        amountCell.textContent = formatMoney(item.amount);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        actionCell.appendChild(deleteButton);

        row.append(
            descriptionCell,
            categoryCell,
            typeCell,
            dateCell,
            amountCell,
            actionCell
        );

        transactionList.appendChild(row);
    });
}

// ==================================
// DELETE TRANSACTION
// ==================================

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    transactions = transactions.filter(item => item.id !== id);

    saveData();
    updateDashboard();
}

// ==================================
// CHARTS
// ==================================

let incomeExpenseChart;
let categoryChart;

function updateCharts() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    // Income vs Expense Chart
    const incomeCanvas = document.getElementById("incomeExpenseChart");

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    incomeExpenseChart = new Chart(incomeCanvas, {
        type: "bar",

        data: {
            labels: ["Income", "Expenses"],

            datasets: [{
                label: "Amount (₹)",
                data: [totalIncome, totalExpense],
                backgroundColor: ["#16a34a", "#dc2626"],
                borderRadius: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Category Chart
    const categoryTotals = {};

    transactions
        .filter(item => item.type === "expense")
        .forEach(item => {

            categoryTotals[item.category] =
                (categoryTotals[item.category] || 0) + item.amount;

        });

    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);

    const categoryCanvas = document.getElementById("categoryChart");

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(categoryCanvas, {
        type: "doughnut",

        data: {
            labels: categories.length ? categories : ["No Expenses"],

            datasets: [{
                data: amounts.length ? amounts : [1],

                backgroundColor: [
                    "#2563eb",
                    "#16a34a",
                    "#f59e0b",
                    "#9333ea",
                    "#ec4899",
                    "#06b6d4",
                    "#ef4444",
                    "#64748b"
                ]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// ==================================
// SAVINGS GOALS
// ==================================

goalForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("goalName").value.trim();
    const amount = Number(document.getElementById("goalAmount").value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid savings goal!");
        return;
    }

    const goal = {
        id: Date.now(),
        name,
        amount
    };

    goals.push(goal);

    saveData();
    goalForm.reset();

    displayGoals();

    alert("Savings goal created successfully!");
});

// Display Savings Goals
function displayGoals() {

    const goalList = document.getElementById("goalList");

    goalList.innerHTML = "";

    if (goals.length === 0) {
        goalList.textContent = "No savings goals created yet.";
        return;
    }

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const availableSavings = Math.max(0, totalIncome - totalExpense);

    goals.forEach(goal => {

        const progress = Math.min(
            100,
            (availableSavings / goal.amount) * 100
        );

        const goalDiv = document.createElement("div");
        goalDiv.className = "goal-item";

        const heading = document.createElement("h3");
        heading.textContent = goal.name;

        const details = document.createElement("p");
        details.textContent =
            formatMoney(availableSavings) + " / " +
            formatMoney(goal.amount) +
            " available savings";

        const progressBar = document.createElement("div");
        progressBar.className = "progress-bar";

        const progressFill = document.createElement("div");
        progressFill.className = "progress";
        progressFill.style.width = progress + "%";

        const percentage = document.createElement("p");
        percentage.textContent = progress.toFixed(1) + "% completed";

        progressBar.appendChild(progressFill);

        goalDiv.append(
            heading,
            details,
            progressBar,
            percentage
        );

        goalList.appendChild(goalDiv);
    });
}

// ==================================
// WHAT-IF SIMULATOR
// ==================================

document.getElementById("simulateBtn").addEventListener("click", function() {

    const reduction = Number(
        document.getElementById("expenseReduction").value
    );

    if (!Number.isFinite(reduction) || reduction < 0) {
        alert("Please enter a valid reduction amount!");
        return;
    }

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const currentSavings = totalIncome - totalExpense;

    const futureSavings = currentSavings + reduction;

    document.getElementById("simulationResult").textContent =
        "Current Savings: " + formatMoney(currentSavings) +
        " | Estimated Savings: " + formatMoney(futureSavings);
});

// ==================================
// INITIALIZE DASHBOARD
// ==================================

updateDashboard();
