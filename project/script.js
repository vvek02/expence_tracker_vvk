class ExpenseTracker {
    constructor() {
        this.expenses = this.loadExpenses();
        this.expenseIdToDelete = null;
        this.initializeEventListeners();
        this.setTodayDate();
        this.renderExpenses();
        this.updateSummary();
    }

    // Load expenses from localStorage
    loadExpenses() {
        const stored = localStorage.getItem('expenses');
        return stored ? JSON.parse(stored) : [];
    }

    // Save expenses to localStorage
    saveExpenses() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Form submission
        document.getElementById('expenseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });

        // Filter by category
        document.getElementById('filterCategory').addEventListener('change', () => {
            this.renderExpenses();
        });

        // Clear all expenses
        document.getElementById('clearAll').addEventListener('click', () => {
            this.clearAllExpenses();
        });

        // Modal event listeners
        document.getElementById('cancelDelete').addEventListener('click', () => {
            this.hideDeleteModal();
        });

        document.getElementById('confirmDelete').addEventListener('click', () => {
            this.confirmDeleteExpense();
        });

        // Close modal when clicking outside
        document.getElementById('deleteModal').addEventListener('click', (e) => {
            if (e.target.id === 'deleteModal') {
                this.hideDeleteModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideDeleteModal();
            }
        });
    }

    // Set today's date as default
    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }

    // Add new expense
    addExpense() {
        const description = document.getElementById('description').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        const date = document.getElementById('date').value;

        // Validation
        if (!description || !amount || !category || !date) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (amount <= 0) {
            this.showNotification('Amount must be greater than 0', 'error');
            return;
        }

        // Create expense object
        const expense = {
            id: Date.now().toString(),
            description,
            amount,
            category,
            date,
            timestamp: new Date().toISOString()
        };

        // Add to expenses array
        this.expenses.unshift(expense);
        
        // Save to localStorage
        this.saveExpenses();
        
        // Update UI
        this.renderExpenses();
        this.updateSummary();
        
        // Reset form
        document.getElementById('expenseForm').reset();
        this.setTodayDate();
        
        // Show success notification
        this.showNotification('Expense added successfully!', 'success');
    }

    // Show delete confirmation modal
    showDeleteModal(expenseId) {
        this.expenseIdToDelete = expenseId;
        document.getElementById('deleteModal').classList.add('show');
    }

    // Hide delete confirmation modal
    hideDeleteModal() {
        document.getElementById('deleteModal').classList.remove('show');
        this.expenseIdToDelete = null;
    }

    // Confirm and delete expense
    confirmDeleteExpense() {
        if (this.expenseIdToDelete) {
            this.deleteExpense(this.expenseIdToDelete);
            this.hideDeleteModal();
        }
    }

    // Delete expense
    deleteExpense(id) {
        const expenseElement = document.querySelector(`[data-id="${id}"]`);
        
        // Add slide out animation
        if (expenseElement) {
            expenseElement.classList.add('slide-out');
            
            setTimeout(() => {
                this.expenses = this.expenses.filter(expense => expense.id !== id);
                this.saveExpenses();
                this.renderExpenses();
                this.updateSummary();
                this.showNotification('Expense deleted', 'success');
            }, 300);
        }
    }

    // Clear all expenses
    clearAllExpenses() {
        if (this.expenses.length === 0) {
            this.showNotification('No expenses to clear', 'info');
            return;
        }

        if (confirm('Are you sure you want to delete all expenses? This action cannot be undone.')) {
            this.expenses = [];
            this.saveExpenses();
            this.renderExpenses();
            this.updateSummary();
            this.showNotification('All expenses cleared', 'success');
        }
    }

    // Get category emoji and name
    getCategoryInfo(category) {
        const categories = {
            food: { emoji: '🍔', name: 'Food & Dining' },
            transport: { emoji: '🚗', name: 'Transportation' },
            shopping: { emoji: '🛍️', name: 'Shopping' },
            entertainment: { emoji: '🎬', name: 'Entertainment' },
            bills: { emoji: '💡', name: 'Bills & Utilities' },
            healthcare: { emoji: '🏥', name: 'Healthcare' },
            education: { emoji: '📚', name: 'Education' },
            other: { emoji: '📋', name: 'Other' }
        };
        return categories[category] || categories.other;
    }

    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Get filtered expenses
    getFilteredExpenses() {
        const filterCategory = document.getElementById('filterCategory').value;
        
        if (!filterCategory) {
            return this.expenses;
        }
        
        return this.expenses.filter(expense => expense.category === filterCategory);
    }

    // Render expenses list
    renderExpenses() {
        const expensesList = document.getElementById('expensesList');
        const filteredExpenses = this.getFilteredExpenses();

        if (filteredExpenses.length === 0) {
            expensesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">💸</div>
                    <h3>No expenses found</h3>
                    <p>${document.getElementById('filterCategory').value ? 
                        'Try selecting a different category or clear the filter.' : 
                        'Add your first expense to get started tracking your spending!'}</p>
                </div>
            `;
            return;
        }

        expensesList.innerHTML = filteredExpenses.map(expense => {
            const categoryInfo = this.getCategoryInfo(expense.category);
            
            return `
                <div class="expense-item fade-in" data-id="${expense.id}">
                    <div class="expense-info">
                        <div class="expense-category ${expense.category}">
                            ${categoryInfo.emoji}
                        </div>
                        <div class="expense-details">
                            <h4>${expense.description}</h4>
                            <div class="expense-meta">
                                <span>${categoryInfo.name}</span>
                                <span>•</span>
                                <span>${this.formatDate(expense.date)}</span>
                            </div>
                        </div>
                    </div>
                    <div class="expense-actions">
                        <div class="expense-amount">-${this.formatCurrency(expense.amount)}</div>
                        <button class="delete-btn" onclick="expenseTracker.showDeleteModal('${expense.id}')">
                            Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Update summary cards
    updateSummary() {
        const filteredExpenses = this.getFilteredExpenses();
        const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        
        document.getElementById('totalAmount').textContent = this.formatCurrency(total);
        document.getElementById('expenseCount').textContent = filteredExpenses.length;
    }

    // Show notification (simple implementation)
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '16px 24px',
            borderRadius: '12px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1001',
            maxWidth: '300px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            animation: 'slideInRight 0.3s ease',
            fontSize: '0.9rem'
        });

        // Set background color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6'
        };
        notification.style.background = colors[type] || colors.info;

        // Add to DOM
        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Initialize the expense tracker when DOM is loaded
let expenseTracker;

document.addEventListener('DOMContentLoaded', () => {
    expenseTracker = new ExpenseTracker();
});

// Make sure the expenseTracker is available globally for onclick handlers
window.expenseTracker = expenseTracker;