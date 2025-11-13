// Contact Storage with MySQL fallback to local memory
class ContactStorage {
    constructor() {
        this.storageKey = 'contactInquiries';
        this.useMySQLKey = 'useMySQLStorage';
        this.mysqlAvailable = false;
        this.init();
    }

    async init() {
        // Try to connect to MySQL backend
        this.mysqlAvailable = await this.checkMySQLConnection();
        localStorage.setItem(this.useMySQLKey, this.mysqlAvailable.toString());
    }

    async checkMySQLConnection() {
        try {
            // Attempt to connect to your MySQL backend API
            // Replace with your actual backend endpoint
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

    async saveContact(contactData) {
        const contact = {
            id: Date.now(),
            ...contactData,
            status: 'new',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.mysqlAvailable) {
            return await this.saveToMySQL(contact);
        } else {
            return this.saveToLocalMemory(contact);
        }
    }

    async saveToMySQL(contact) {
        try {
            const response = await fetch('/api/contacts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contact)
            });

            if (response.ok) {
                return { success: true, message: 'Contact saved to database' };
            } else {
                // Fallback to local storage if MySQL fails
                return this.saveToLocalMemory(contact);
            }
        } catch (error) {
            console.error('MySQL save failed:', error);
            return this.saveToLocalMemory(contact);
        }
    }

    saveToLocalMemory(contact) {
        try {
            const contacts = this.getLocalContacts();
            contacts.push(contact);
            localStorage.setItem(this.storageKey, JSON.stringify(contacts));
            return { success: true, message: 'Contact saved locally' };
        } catch (error) {
            console.error('Local storage save failed:', error);
            return { success: false, message: 'Failed to save contact' };
        }
    }

    getLocalContacts() {
        const contacts = localStorage.getItem(this.storageKey);
        return contacts ? JSON.parse(contacts) : [];
    }

    async getAllContacts(agentEmail = null) {
        if (this.mysqlAvailable) {
            return await this.getFromMySQL(agentEmail);
        } else {
            return this.getFromLocalMemory(agentEmail);
        }
    }

    async getFromMySQL(agentEmail) {
        try {
            const url = agentEmail 
                ? `/api/contacts?agent=${encodeURIComponent(agentEmail)}`
                : '/api/contacts';
            
            const response = await fetch(url);
            if (response.ok) {
                return await response.json();
            } else {
                return this.getFromLocalMemory(agentEmail);
            }
        } catch (error) {
            console.error('MySQL fetch failed:', error);
            return this.getFromLocalMemory(agentEmail);
        }
    }

    getFromLocalMemory(agentEmail) {
        let contacts = this.getLocalContacts();
        
        if (agentEmail) {
            contacts = contacts.filter(c => 
                c.agentEmail === agentEmail || !c.agentEmail
            );
        }
        
        return contacts;
    }

    async updateContactStatus(contactId, status) {
        if (this.mysqlAvailable) {
            return await this.updateInMySQL(contactId, { status });
        } else {
            return this.updateInLocalMemory(contactId, { status });
        }
    }

    async updateInMySQL(contactId, updates) {
        try {
            const response = await fetch(`/api/contacts/${contactId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...updates, updatedAt: new Date().toISOString() })
            });

            if (response.ok) {
                return { success: true };
            } else {
                return this.updateInLocalMemory(contactId, updates);
            }
        } catch (error) {
            console.error('MySQL update failed:', error);
            return this.updateInLocalMemory(contactId, updates);
        }
    }

    updateInLocalMemory(contactId, updates) {
        try {
            const contacts = this.getLocalContacts();
            const index = contacts.findIndex(c => c.id === contactId);
            
            if (index !== -1) {
                contacts[index] = { 
                    ...contacts[index], 
                    ...updates,
                    updatedAt: new Date().toISOString()
                };
                localStorage.setItem(this.storageKey, JSON.stringify(contacts));
                return { success: true };
            }
            
            return { success: false, message: 'Contact not found' };
        } catch (error) {
            console.error('Local storage update failed:', error);
            return { success: false, message: 'Failed to update contact' };
        }
    }
}

// Initialize storage
const storage = new ContactStorage();

// Contact Form Handler
if (document.getElementById('contactAgentForm')) {
    document.getElementById('contactAgentForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            clientName: document.getElementById('clientName').value,
            clientEmail: document.getElementById('clientEmail').value,
            clientPhone: document.getElementById('clientPhone').value,
            preferredTime: document.getElementById('preferredTime').value,
            propertyId: document.getElementById('propertyId').value,
            propertyName: document.getElementById('propertyName').value,
            propertyType: document.getElementById('propertyType').value,
            inquiryType: document.getElementById('inquiryType').value,
            agentEmail: document.getElementById('agentEmail').value,
            message: document.getElementById('message').value
        };

        const result = await storage.saveContact(formData);
        
        const successMessage = document.getElementById('successMessage');
        const errorMessage = document.getElementById('errorMessage');
        
        if (result.success) {
            successMessage.textContent = 'Your inquiry has been submitted successfully! An agent will contact you soon.';
            successMessage.style.display = 'block';
            errorMessage.style.display = 'none';
            document.getElementById('contactAgentForm').reset();
            
            // Hide success message after 5 seconds
            setTimeout(() => {
                successMessage.style.display = 'none';
            }, 5000);
        } else {
            errorMessage.textContent = result.message || 'Failed to submit inquiry. Please try again.';
            errorMessage.style.display = 'block';
            successMessage.style.display = 'none';
        }
    });
}