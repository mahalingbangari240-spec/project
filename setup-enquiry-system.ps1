# Enquiry Management System Setup for Windows
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Setting Up Enquiry Management System" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Create enquiry-manager.js
Write-Host "Creating enquiry-manager.js..." -ForegroundColor Yellow

$enquiryManagerContent = @'
// Unified Enquiry Management System
class EnquiryManager {
    constructor() {
        this.storageKey = 'userEnquiries';
        this.mysqlAvailable = false;
        this.init();
    }

    async init() {
        // Try to connect to MySQL backend
        this.mysqlAvailable = await this.checkMySQLConnection();
        console.log('Enquiry Manager initialized. MySQL available:', this.mysqlAvailable);
    }

    async checkMySQLConnection() {
        try {
            const response = await fetch('/api/check-db', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            return response.ok;
        } catch (error) {
            console.log('MySQL not available, using local storage');
            return false;
        }
    }

    // Save enquiry from any form
    async saveEnquiry(enquiryData, formType = 'general') {
        const enquiry = {
            id: Date.now(),
            formType: formType,
            ...enquiryData,
            status: 'new',
            agentAssigned: null,
            notes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.mysqlAvailable) {
            return await this.saveToMySQL(enquiry);
        } else {
            return this.saveToLocalMemory(enquiry);
        }
    }

    async saveToMySQL(enquiry) {
        try {
            const response = await fetch('/api/enquiries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(enquiry)
            });

            if (response.ok) {
                return { success: true, message: 'Enquiry saved to database', id: enquiry.id };
            } else {
                return this.saveToLocalMemory(enquiry);
            }
        } catch (error) {
            console.error('MySQL save failed:', error);
            return this.saveToLocalMemory(enquiry);
        }
    }

    saveToLocalMemory(enquiry) {
        try {
            const enquiries = this.getLocalEnquiries();
            enquiries.push(enquiry);
            localStorage.setItem(this.storageKey, JSON.stringify(enquiries));
            return { success: true, message: 'Enquiry saved locally', id: enquiry.id };
        } catch (error) {
            console.error('Local storage save failed:', error);
            return { success: false, message: 'Failed to save enquiry' };
        }
    }

    getLocalEnquiries() {
        const enquiries = localStorage.getItem(this.storageKey);
        return enquiries ? JSON.parse(enquiries) : [];
    }

    async getAllEnquiries(filters = {}) {
        if (this.mysqlAvailable) {
            return await this.getFromMySQL(filters);
        } else {
            return this.getFromLocalMemory(filters);
        }
    }

    async getFromMySQL(filters) {
        try {
            let url = '/api/enquiries';
            const params = new URLSearchParams(filters);
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await fetch(url);
            if (response.ok) {
                return await response.json();
            } else {
                return this.getFromLocalMemory(filters);
            }
        } catch (error) {
            console.error('MySQL fetch failed:', error);
            return this.getFromLocalMemory(filters);
        }
    }

    getFromLocalMemory(filters) {
        let enquiries = this.getLocalEnquiries();
        
        if (filters.status) {
            enquiries = enquiries.filter(e => e.status === filters.status);
        }
        if (filters.formType) {
            enquiries = enquiries.filter(e => e.formType === filters.formType);
        }
        if (filters.dateFrom) {
            enquiries = enquiries.filter(e => new Date(e.createdAt) >= new Date(filters.dateFrom));
        }
        if (filters.dateTo) {
            enquiries = enquiries.filter(e => new Date(e.createdAt) <= new Date(filters.dateTo));
        }
        
        return enquiries;
    }

    async updateEnquiry(enquiryId, updates) {
        if (this.mysqlAvailable) {
            return await this.updateInMySQL(enquiryId, updates);
        } else {
            return this.updateInLocalMemory(enquiryId, updates);
        }
    }

    async updateInMySQL(enquiryId, updates) {
        try {
            const response = await fetch(`/api/enquiries/${enquiryId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...updates, updatedAt: new Date().toISOString() })
            });

            if (response.ok) {
                return { success: true };
            } else {
                return this.updateInLocalMemory(enquiryId, updates);
            }
        } catch (error) {
            console.error('MySQL update failed:', error);
            return this.updateInLocalMemory(enquiryId, updates);
        }
    }

    updateInLocalMemory(enquiryId, updates) {
        try {
            const enquiries = this.getLocalEnquiries();
            const index = enquiries.findIndex(e => e.id === enquiryId);
            
            if (index !== -1) {
                enquiries[index] = { 
                    ...enquiries[index], 
                    ...updates,
                    updatedAt: new Date().toISOString()
                };
                localStorage.setItem(this.storageKey, JSON.stringify(enquiries));
                return { success: true };
            }
            
            return { success: false, message: 'Enquiry not found' };
        } catch (error) {
            console.error('Local storage update failed:', error);
            return { success: false, message: 'Failed to update enquiry' };
        }
    }

    async deleteEnquiry(enquiryId) {
        if (this.mysqlAvailable) {
            return await this.deleteFromMySQL(enquiryId);
        } else {
            return this.deleteFromLocalMemory(enquiryId);
        }
    }

    async deleteFromMySQL(enquiryId) {
        try {
            const response = await fetch(`/api/enquiries/${enquiryId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                return { success: true };
            } else {
                return this.deleteFromLocalMemory(enquiryId);
            }
        } catch (error) {
            console.error('MySQL delete failed:', error);
            return this.deleteFromLocalMemory(enquiryId);
        }
    }

    deleteFromLocalMemory(enquiryId) {
        try {
            const enquiries = this.getLocalEnquiries();
            const filtered = enquiries.filter(e => e.id !== enquiryId);
            localStorage.setItem(this.storageKey, JSON.stringify(filtered));
            return { success: true };
        } catch (error) {
            console.error('Local storage delete failed:', error);
            return { success: false, message: 'Failed to delete enquiry' };
        }
    }

    getStats() {
        const enquiries = this.getLocalEnquiries();
        return {
            total: enquiries.length,
            new: enquiries.filter(e => e.status === 'new').length,
            inProgress: enquiries.filter(e => e.status === 'in-progress').length,
            contacted: enquiries.filter(e => e.status === 'contacted').length,
            closed: enquiries.filter(e => e.status === 'closed').length,
            today: enquiries.filter(e => {
                const today = new Date().toISOString().split('T')[0];
                const enquiryDate = new Date(e.createdAt).toISOString().split('T')[0];
                return today === enquiryDate;
            }).length
        };
    }
}

// Initialize global instance
const enquiryManager = new EnquiryManager();
'@

Set-Content -Path "enquiry-manager.js" -Value $enquiryManagerContent
Write-Host "[OK] Created enquiry-manager.js" -ForegroundColor Green

# Create updated-agent-dashboard.js
Write-Host "Creating updated-agent-dashboard.js..." -ForegroundColor Yellow

$dashboardContent = @'
// Enhanced Agent Dashboard with All Enquiries
class EnhancedAgentDashboard {
    constructor() {
        this.enquiryManager = new EnquiryManager();
        this.auth = new AgentAuth();
        this.currentFilters = {
            status: 'all',
            formType: 'all',
            dateFrom: null,
            dateTo: null,
            searchTerm: ''
        };
        this.init();
    }

    async init() {
        if (!this.auth.requireAuth()) {
            return;
        }

        const session = this.auth.getSession();
        const agentNameEl = document.getElementById('agentName');
        if (agentNameEl) {
            agentNameEl.textContent = session.name;
        }

        this.setupEventListeners();
        await this.loadAllEnquiries();
        setInterval(() => this.loadAllEnquiries(), 30000);
    }

    setupEventListeners() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.auth.logout();
            });
        }

        const filterStatus = document.getElementById('filterStatus');
        if (filterStatus) {
            filterStatus.addEventListener('change', (e) => {
                this.currentFilters.status = e.target.value;
                this.loadAllEnquiries();
            });
        }

        const filterType = document.getElementById('filterFormType');
        if (filterType) {
            filterType.addEventListener('change', (e) => {
                this.currentFilters.formType = e.target.value;
                this.loadAllEnquiries();
            });
        }

        const filterDate = document.getElementById('filterDate');
        if (filterDate) {
            filterDate.addEventListener('change', (e) => {
                this.currentFilters.dateFrom = e.target.value;
                this.loadAllEnquiries();
            });
        }

        const searchInput = document.getElementById('searchEnquiries');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentFilters.searchTerm = e.target.value.toLowerCase();
                this.loadAllEnquiries();
            });
        }

        const exportBtn = document.getElementById('exportEnquiries');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportToCSV());
        }
    }

    async loadAllEnquiries() {
        let enquiries = await this.enquiryManager.getAllEnquiries();
        enquiries = this.applyFilters(enquiries);
        this.updateStats();
        this.displayEnquiries(enquiries);
    }

    applyFilters(enquiries) {
        return enquiries.filter(enquiry => {
            if (this.currentFilters.status !== 'all' && enquiry.status !== this.currentFilters.status) {
                return false;
            }

            if (this.currentFilters.formType !== 'all' && enquiry.formType !== this.currentFilters.formType) {
                return false;
            }

            if (this.currentFilters.dateFrom) {
                const enquiryDate = new Date(enquiry.createdAt).toISOString().split('T')[0];
                if (enquiryDate !== this.currentFilters.dateFrom) {
                    return false;
                }
            }

            if (this.currentFilters.searchTerm) {
                const searchableText = `${enquiry.name} ${enquiry.email} ${enquiry.phone} ${enquiry.message || ''}`.toLowerCase();
                if (!searchableText.includes(this.currentFilters.searchTerm)) {
                    return false;
                }
            }

            return true;
        });
    }

    updateStats() {
        const stats = this.enquiryManager.getStats();
        
        const totalEl = document.getElementById('totalEnquiries');
        const newEl = document.getElementById('newEnquiries');
        const contactedEl = document.getElementById('contactedEnquiries');
        const todayEl = document.getElementById('todayEnquiries');

        if (totalEl) totalEl.textContent = stats.total;
        if (newEl) newEl.textContent = stats.new;
        if (contactedEl) contactedEl.textContent = stats.contacted;
        if (todayEl) todayEl.textContent = stats.today;
    }

    displayEnquiries(enquiries) {
        const container = document.getElementById('enquiriesList');
        if (!container) return;

        if (enquiries.length === 0) {
            container.innerHTML = '<div class="no-enquiries">No enquiries found</div>';
            return;
        }

        enquiries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        container.innerHTML = enquiries.map(enquiry => this.createEnquiryCard(enquiry)).join('');
        this.attachActionListeners();
    }

    createEnquiryCard(enquiry) {
        const date = new Date(enquiry.createdAt).toLocaleString();
        const statusClass = `status-${enquiry.status}`;
        const formTypeLabel = this.getFormTypeLabel(enquiry.formType);

        return `
            <div class="enquiry-card ${enquiry.status === 'new' ? 'enquiry-new' : ''}" data-id="${enquiry.id}">
                <div class="enquiry-header">
                    <div class="enquiry-meta">
                        <span class="enquiry-badge ${statusClass}">${enquiry.status.toUpperCase().replace('-', ' ')}</span>
                        <span class="enquiry-type-badge">${formTypeLabel}</span>
                        <span class="enquiry-date">${date}</span>
                    </div>
                    <div class="enquiry-actions">
                        ${enquiry.status === 'new' ? `
                            <button class="btn-small btn-mark-contacted" data-id="${enquiry.id}" title="Mark as Contacted">
                                <ion-icon name="call-outline"></ion-icon> Contacted
                            </button>
                        ` : ''}
                        ${enquiry.status !== 'closed' ? `
                            <button class="btn-small btn-mark-progress" data-id="${enquiry.id}" title="Mark In Progress">
                                <ion-icon name="time-outline"></ion-icon> In Progress
                            </button>
                            <button class="btn-small btn-mark-closed" data-id="${enquiry.id}" title="Mark as Closed">
                                <ion-icon name="checkmark-circle-outline"></ion-icon> Close
                            </button>
                        ` : ''}
                        <button class="btn-small btn-delete" data-id="${enquiry.id}" title="Delete">
                            <ion-icon name="trash-outline"></ion-icon>
                        </button>
                    </div>
                </div>
                
                <div class="enquiry-body">
                    <h3>${enquiry.name || 'Anonymous'}</h3>
                    <div class="enquiry-details">
                        <p><strong>Email:</strong> <a href="mailto:${enquiry.email}">${enquiry.email}</a></p>
                        <p><strong>Phone:</strong> <a href="tel:${enquiry.phone}">${enquiry.phone}</a></p>
                        ${enquiry.subject ? `<p><strong>Subject:</strong> ${enquiry.subject}</p>` : ''}
                        ${enquiry.propertyId ? `<p><strong>Property ID:</strong> ${enquiry.propertyId}</p>` : ''}
                    </div>
                    
                    ${enquiry.message ? `
                        <div class="enquiry-message">
                            <strong>Message:</strong>
                            <p>${enquiry.message}</p>
                        </div>
                    ` : ''}

                    ${enquiry.notes ? `
                        <div class="enquiry-notes">
                            <strong>Notes:</strong>
                            <p>${enquiry.notes}</p>
                        </div>
                    ` : ''}

                    <div class="enquiry-add-notes">
                        <textarea class="notes-input" data-id="${enquiry.id}" placeholder="Add notes..." rows="2">${enquiry.notes || ''}</textarea>
                        <button class="btn-small btn-save-notes" data-id="${enquiry.id}">
                            <ion-icon name="save-outline"></ion-icon> Save Notes
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    getFormTypeLabel(formType) {
        const labels = {
            'general': 'General Enquiry',
            'contact': 'Contact Form',
            'makeEnquiry': 'Make Enquiry',
            'property': 'Property Inquiry',
            'contactAgent': 'Contact Agent'
        };
        return labels[formType] || formType;
    }

    attachActionListeners() {
        document.querySelectorAll('.btn-mark-contacted').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                await this.updateStatus(id, 'contacted');
            });
        });

        document.querySelectorAll('.btn-mark-progress').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                await this.updateStatus(id, 'in-progress');
            });
        });

        document.querySelectorAll('.btn-mark-closed').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                if (confirm('Are you sure you want to close this enquiry?')) {
                    await this.updateStatus(id, 'closed');
                }
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                if (confirm('Are you sure you want to delete this enquiry?')) {
                    await this.deleteEnquiry(id);
                }
            });
        });

        document.querySelectorAll('.btn-save-notes').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                const notesInput = document.querySelector(`.notes-input[data-id="${id}"]`);
                const notes = notesInput.value;
                await this.saveNotes(id, notes);
            });
        });
    }

    async updateStatus(id, status) {
        const result = await this.enquiryManager.updateEnquiry(id, { status });
        if (result.success) {
            await this.loadAllEnquiries();
            this.showNotification(`Enquiry marked as ${status}`, 'success');
        } else {
            this.showNotification('Failed to update status', 'error');
        }
    }

    async deleteEnquiry(id) {
        const result = await this.enquiryManager.deleteEnquiry(id);
        if (result.success) {
            await this.loadAllEnquiries();
            this.showNotification('Enquiry deleted successfully', 'success');
        } else {
            this.showNotification('Failed to delete enquiry', 'error');
        }
    }

    async saveNotes(id, notes) {
        const result = await this.enquiryManager.updateEnquiry(id, { notes });
        if (result.success) {
            this.showNotification('Notes saved successfully', 'success');
        } else {
            this.showNotification('Failed to save notes', 'error');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            border-radius: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    async exportToCSV() {
        const enquiries = await this.enquiryManager.getAllEnquiries();
        
        if (enquiries.length === 0) {
            this.showNotification('No enquiries to export', 'info');
            return;
        }

        const headers = ['ID', 'Date', 'Name', 'Email', 'Phone', 'Type', 'Status', 'Message', 'Notes'];
        const rows = enquiries.map(e => [
            e.id,
            new Date(e.createdAt).toLocaleString(),
            e.name || '',
            e.email || '',
            e.phone || '',
            this.getFormTypeLabel(e.formType),
            e.status,
            (e.message || '').replace(/,/g, ';'),
            (e.notes || '').replace(/,/g, ';')
        ]);

        let csv = headers.join(',') + '\n';
        rows.forEach(row => {
            csv += row.map(cell => `"${cell}"`).join(',') + '\n';
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `enquiries-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        this.showNotification('Enquiries exported successfully', 'success');
    }
}

if (document.getElementById('enquiriesList')) {
    document.addEventListener('DOMContentLoaded', () => {
        new EnhancedAgentDashboard();
    });
}
'@

Set-Content -Path "updated-agent-dashboard.js" -Value $dashboardContent
Write-Host "[OK] Created updated-agent-dashboard.js" -ForegroundColor Green

# Create homepage integration
Write-Host "Creating homepage-enquiry-integration.js..." -ForegroundColor Yellow

$homepageIntegrationContent = @'
// Homepage Enquiry Integration
document.addEventListener('DOMContentLoaded', function() {
    const enquiryManager = new EnquiryManager();

    // Handle Make Enquiry Form
    const makeEnquiryBtn = document.getElementById('makeEnquiryBtn');
    const enquiryModal = document.getElementById('enquiryModal');
    const enquiryForm = document.getElementById('enquiryForm');
    const enquiryCloseBtn = document.getElementById('enquiryCloseBtn');
    const enquiryCancelBtn = document.getElementById('enquiryCancelBtn');

    if (makeEnquiryBtn && enquiryModal) {
        makeEnquiryBtn.addEventListener('click', () => {
            enquiryModal.setAttribute('aria-hidden', 'false');
        });
    }

    if (enquiryCloseBtn) {
        enquiryCloseBtn.addEventListener('click', () => {
            enquiryModal.setAttribute('aria-hidden', 'true');
        });
    }

    if (enquiryCancelBtn) {
        enquiryCancelBtn.addEventListener('click', () => {
            enquiryModal.setAttribute('aria-hidden', 'true');
        });
    }

    if (enquiryForm) {
        enquiryForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                name: this.name.value,
                email: this.email.value,
                phone: this.phone.value,
                message: this.message.value
            };

            const result = await enquiryManager.saveEnquiry(formData, 'makeEnquiry');
            
            if (result.success) {
                alert('Thank you for your enquiry! We will get back to you soon.');
                enquiryForm.reset();
                enquiryModal.setAttribute('aria-hidden', 'true');
            } else {
                alert('Failed to submit enquiry. Please try again.');
            }
        });
    }

    // Handle Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                name: this.name.value,
                email: this.email.value,
                phone: this.phone.value,
                subject: this.subject.value,
                message: this.message.value
            };

            const result = await enquiryManager.saveEnquiry(formData, 'contact');
            
            if (result.success) {
                alert('Thank you for contacting us! We will respond shortly.');
                contactForm.reset();
            } else {
                alert('Failed to send message. Please try again.');
            }
        });
    }
});
'@

Set-Content -Path "homepage-enquiry-integration.js" -Value $homepageIntegrationContent
Write-Host "[OK] Created homepage-enquiry-integration.js" -ForegroundColor Green

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Files Created:" -ForegroundColor Yellow
Write-Host "[OK] enquiry-manager.js" -ForegroundColor Green
Write-Host "[OK] updated-agent-dashboard.js" -ForegroundColor Green
Write-Host "[OK] homepage-enquiry-integration.js" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Backup your current agent-dashboard.js" -ForegroundColor White
Write-Host "2. Rename updated-agent-dashboard.js to agent-dashboard.js" -ForegroundColor White
Write-Host "3. Add to index.html before </body>:" -ForegroundColor White
Write-Host "   <script src='enquiry-manager.js'></script>" -ForegroundColor Cyan
Write-Host "   <script src='homepage-enquiry-integration.js'></script>" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
'@

Set-Content -Path "setup-enquiry-system.ps1" -Value $psScript
Write-Host "[OK] Created setup-enquiry-system.ps1" -ForegroundColor Green

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "All Files Created Successfully!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To run the setup:" -ForegroundColor Yellow
Write-Host "powershell -ExecutionPolicy Bypass -File setup-enquiry-system.ps1" -ForegroundColor Cyan
Write-Host ""