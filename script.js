// Storage keys
const STORAGE_KEYS = {
    BUDGET: 'expenseFlow_budget',
    EXPENSES: 'expenseFlow_expenses'
};

// Category colors for pie chart
const CATEGORY_COLORS = {
    Food: '#ff6b6b',
    Transportation: '#4ecdc4',
    Entertainment: '#ffe66d',
    Shopping: '#a8e6cf',
    Bills: '#ff8b94',
    Other: '#95a5a6'
};

// Application state
let budget = { amount: 0, updatedAt: null };
let expenses = [];
let pieChart = null;

// DOM elements
const budgetInput = document.getElementById('budgetInput');
const saveBudgetBtn = document.getElementById('saveBudgetBtn');
const expenseForm = document.getElementById('expenseForm');
const expenseName = document.getElementById('expenseName');
const expensePrice = document.getElementById('expensePrice');
const expenseCategory = document.getElementById('expenseCategory');
const expenseDescription = document.getElementById('expenseDescription');
const expensesList = document.getElementById('expensesList');

// Initialize application
function init() {
    loadData();
    setupEventListeners();
    updateStats();
    updatePieChart();
    renderExpensesList();
}

// Load data from localStorage
function loadData() {
    // Load budget
    const budgetData = localStorage.getItem(STORAGE_KEYS.BUDGET);
    if (budgetData) {
        budget = JSON.parse(budgetData);
        budgetInput.value = budget.amount;
    }

    // Load expenses
    const expensesData = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (expensesData) {
        expenses = JSON.parse(expensesData);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem(STORAGE_KEYS.BUDGET, JSON.stringify(budget));
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
}

// Setup event listeners
function setupEventListeners() {
    saveBudgetBtn.addEventListener('click', handleSaveBudget);
    expenseForm.addEventListener('submit', handleAddExpense);
}

// Handle budget save
function handleSaveBudget() {
    const amount = parseFloat(budgetInput.value);
    if (isNaN(amount) || amount < 0) {
        alert('Please enter a valid budget amount.');
        return;
    }

    budget = {
        amount: amount,
        updatedAt: Date.now()
    };

    saveData();
    updateStats();
    alert('Budget saved successfully!');
}

// Handle expense form submission
function handleAddExpense(e) {
    e.preventDefault();

    const name = expenseName.value.trim();
    const price = parseFloat(expensePrice.value);
    const category = expenseCategory.value;
    const description = expenseDescription.value.trim();

    // Validation
    if (!name) {
        alert('Please enter an expense name.');
        return;
    }

    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }

    if (!category) {
        alert('Please select a category.');
        return;
    }

    // Create expense object
    const expense = {
        id: Date.now().toString(),
        name: name,
        price: price,
        category: category,
        description: description,
        date: Date.now()
    };

    // Add to expenses array
    expenses.push(expense);

    // Save to localStorage
    saveData();

    // Reset form
    expenseForm.reset();

    // Update UI
    updateStats();
    updatePieChart();
    renderExpensesList();

    // Show success message
    alert('Expense added successfully!');
}

// Get current month expenses
function getCurrentMonthExpenses() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === currentMonth && 
               expenseDate.getFullYear() === currentYear;
    });
}

// Calculate statistics
function calculateStats() {
    const currentMonthExpenses = getCurrentMonthExpenses();
    const totalSpent = currentMonthExpenses.reduce((sum, expense) => sum + expense.price, 0);
    const remaining = budget.amount - totalSpent;
    const expenseCount = currentMonthExpenses.length;

    return {
        monthlyBudget: budget.amount,
        totalSpent: totalSpent,
        remaining: remaining,
        expenseCount: expenseCount
    };
}

// Update statistics display
function updateStats() {
    const stats = calculateStats();

    document.getElementById('monthlyBudget').textContent = formatCurrency(stats.monthlyBudget);
    document.getElementById('totalSpent').textContent = formatCurrency(stats.totalSpent);
    document.getElementById('remainingBudget').textContent = formatCurrency(stats.remaining);
    document.getElementById('expenseCount').textContent = stats.expenseCount;

    // Update remaining budget color based on value
    const remainingElement = document.getElementById('remainingBudget');
    if (stats.remaining < 0) {
        remainingElement.style.color = '#ff6b6b';
    } else if (stats.remaining < stats.monthlyBudget * 0.2) {
        remainingElement.style.color = '#ffa500';
    } else {
        remainingElement.style.color = '#667eea';
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(amount);
}

// Calculate category totals for current month
function getCategoryTotals() {
    const currentMonthExpenses = getCurrentMonthExpenses();
    const categoryTotals = {};

    currentMonthExpenses.forEach(expense => {
        if (categoryTotals[expense.category]) {
            categoryTotals[expense.category] += expense.price;
        } else {
            categoryTotals[expense.category] = expense.price;
        }
    });

    return categoryTotals;
}

// Update pie chart
function updatePieChart() {
    const categoryTotals = getCategoryTotals();
    const categories = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);
    const colors = categories.map(cat => CATEGORY_COLORS[cat] || CATEGORY_COLORS.Other);

    const ctx = document.getElementById('pieChart').getContext('2d');

    // Destroy existing chart if it exists
    if (pieChart) {
        pieChart.destroy();
    }

    // Create new chart
    if (categories.length === 0) {
        // Show empty state
        pieChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['No expenses'],
                datasets: [{
                    data: [1],
                    backgroundColor: ['#e0e0e0']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    }
                }
            }
        });
    } else {
        pieChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = formatCurrency(context.parsed);
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
}

// Render expenses list
function renderExpensesList() {
    const currentMonthExpenses = getCurrentMonthExpenses();
    
    // Sort by date (most recent first)
    const sortedExpenses = [...currentMonthExpenses].sort((a, b) => b.date - a.date);
    
    // Show last 10 expenses
    const recentExpenses = sortedExpenses.slice(0, 10);

    if (recentExpenses.length === 0) {
        expensesList.innerHTML = '<p class="empty-message">No expenses yet. Add your first expense above!</p>';
        return;
    }

    expensesList.innerHTML = recentExpenses.map(expense => {
        const date = new Date(expense.date);
        const formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        const formattedTime = date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
            <div class="expense-item">
                <div class="expense-info">
                    <div class="expense-name">${escapeHtml(expense.name)}</div>
                    <div class="expense-details">
                        <span class="expense-category category-${expense.category}">${escapeHtml(expense.category)}</span>
                        <span>${formattedDate} at ${formattedTime}</span>
                        ${expense.description ? `<span>${escapeHtml(expense.description)}</span>` : ''}
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="expense-price">${formatCurrency(expense.price)}</div>
                    <button class="delete-btn" onclick="deleteExpense('${expense.id}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Delete expense
function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(expense => expense.id !== id);
        saveData();
        updateStats();
        updatePieChart();
        renderExpensesList();
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make deleteExpense available globally for onclick handlers
window.deleteExpense = deleteExpense;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

