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
            console.log('Enquiry saved locally:', enquiry);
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