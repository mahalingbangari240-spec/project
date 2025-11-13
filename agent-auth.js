// Agent Authentication and Session Management
class AgentAuth {
    constructor() {
        this.storageKey = 'agentSession';
        this.agentsKey = 'registeredAgents';
        this.init();
    }

    init() {
        // Initialize with some demo agents if none exist
        if (!localStorage.getItem(this.agentsKey)) {
            const demoAgents = [
                {
                    id: 1,
                    name: 'John Doe',
                    email: 'agent@example.com',
                    password: 'password123' // In production, use hashed passwords
                }
            ];
            localStorage.setItem(this.agentsKey, JSON.stringify(demoAgents));
        }
    }

    login(email, password) {
        const agents = JSON.parse(localStorage.getItem(this.agentsKey) || '[]');
        const agent = agents.find(a => a.email === email && a.password === password);
        
        if (agent) {
            const session = {
                id: agent.id,
                name: agent.name,
                email: agent.email,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem(this.storageKey, JSON.stringify(session));
            sessionStorage.setItem('agentLoggedIn', 'true');
            return { success: true, agent: session };
        }
        
        return { success: false, message: 'Invalid credentials' };
    }

    logout() {
        localStorage.removeItem(this.storageKey);
        sessionStorage.removeItem('agentLoggedIn');
        window.location.href = 'agent-login.html';
    }

    getSession() {
        const session = localStorage.getItem(this.storageKey);
        return session ? JSON.parse(session) : null;
    }

    isAuthenticated() {
        return sessionStorage.getItem('agentLoggedIn') === 'true' && this.getSession() !== null;
    }

    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'agent-login.html';
            return false;
        }
        return true;
    }

    register(name, email, password) {
        const agents = JSON.parse(localStorage.getItem(this.agentsKey) || '[]');
        
        // Check if email already exists
        if (agents.find(a => a.email === email)) {
            return { success: false, message: 'Email already registered' };
        }

        const newAgent = {
            id: agents.length + 1,
            name: name,
            email: email,
            password: password // In production, hash this
        };

        agents.push(newAgent);
        localStorage.setItem(this.agentsKey, JSON.stringify(agents));
        
        return { success: true, message: 'Registration successful' };
    }
}

// Initialize auth
const auth = new AgentAuth();

// Login Form Handler
if (document.getElementById('agentLoginForm')) {
    document.getElementById('agentLoginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorMessage = document.getElementById('errorMessage');
        
        const result = auth.login(email, password);
        
        if (result.success) {
            window.location.href = 'agent-dashboard.html';
        } else {
            errorMessage.textContent = result.message;
            errorMessage.style.display = 'block';
        }
    });

    // Simple registration link handler (you can create a full registration page)
    document.getElementById('registerLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        const name = prompt('Enter your name:');
        const email = prompt('Enter your email:');
        const password = prompt('Enter your password:');
        
        if (name && email && password) {
            const result = auth.register(name, email, password);
            alert(result.message);
        }
    });
}