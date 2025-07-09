class MemoryGame {
    constructor() {
        this.currentCategory = 'locations';
        this.memories = {
            locations: [
                { id: 1, title: 'The Crimson Spire', strength: 'Strong', type: 'remembered', description: 'A towering red structure that pierces the clouds' },
                { id: 2, title: 'Whispering Woods', strength: 'Fading', type: 'fading', description: 'Ancient forest where secrets are traded' },
                { id: 3, title: 'The Nexus City', strength: 'False', type: 'false', description: 'A memory that may not be real' },
                { id: 4, title: 'Sunken Ruins', strength: 'Forgotten', type: 'forgotten', description: 'Lost beneath the waves of time' }
            ],
            people: [
                { id: 5, title: 'Elder Kassandra', strength: 'Strong', type: 'remembered', description: 'The keeper of ancient wisdom' },
                { id: 6, title: 'Shadow Walker', strength: 'Disputed', type: 'disputed', description: 'Some say they never existed' },
                { id: 7, title: 'The Forgotten King', strength: 'Fading', type: 'fading', description: 'His name slips from memory' }
            ],
            events: [
                { id: 8, title: 'The Memory War', strength: 'Strong', type: 'remembered', description: 'The war that shattered reality' },
                { id: 9, title: 'The Great Forgetting', strength: 'Fading', type: 'fading', description: 'When half the world vanished' },
                { id: 10, title: 'The False Dawn', strength: 'False', type: 'false', description: 'A day that never happened' }
            ],
            lore: [
                { id: 11, title: 'The Memory Codex', strength: 'Strong', type: 'remembered', description: 'Ancient laws governing memory' },
                { id: 12, title: 'Song of Remembrance', strength: 'Fading', type: 'fading', description: 'A melody that preserves truth' }
            ]
        };
        
        this.worldLocations = [
            { id: 1, name: 'The Crimson Spire', x: 60, y: 30, type: 'remembered' },
            { id: 2, name: 'Whispering Woods', x: 20, y: 60, type: 'fading' },
            { id: 3, name: 'The Nexus City', x: 80, y: 70, type: 'disputed' },
            { id: 4, name: 'Sunken Ruins', x: 40, y: 80, type: 'forgotten' }
        ];
        
        this.players = [
            { name: 'Void Walker', status: 'Online', memories: 87 },
            { name: 'Truth Seeker', status: 'In Duel', memories: 92 },
            { name: 'Memory Thief', status: 'Offline', memories: 45 }
        ];
        
        this.conflicts = [
            { title: 'The Nexus Paradox', sides: 'Believers vs Skeptics' },
            { title: 'Elder War Records', sides: 'Historians vs Revisionists' }
        ];
        
        this.init();
    }
    
    init() {
        this.renderMemories();
        this.renderWorldMap();
        this.renderPlayers();
        this.renderConflicts();
        this.bindEvents();
        this.startAnimations();
    }
    
    bindEvents() {
        // Category switching
        document.querySelectorAll('.category').forEach(cat => {
            cat.addEventListener('click', (e) => {
                document.querySelectorAll('.category').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                this.currentCategory = e.target.dataset.category;
                this.renderMemories();
            });
        });
        
        // Memory interactions
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('memory-item')) {
                this.showMemoryDetails(e.target.dataset.id);
            }
        });
        
        // Action buttons
        document.getElementById('forge-memory').addEventListener('click', () => this.forgeMemory());
        document.getElementById('trade-memory').addEventListener('click', () => this.tradeMemory());
        document.getElementById('memory-duel').addEventListener('click', () => this.startMemoryDuel());
        
        // Modal
        document.querySelector('.close').addEventListener('click', () => {
            document.getElementById('memory-modal').style.display = 'none';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('memory-modal')) {
                document.getElementById('memory-modal').style.display = 'none';
            }
        });
    }
    
    renderMemories() {
        const memoryList = document.getElementById('memory-list');
        const memories = this.memories[this.currentCategory];
        
        memoryList.innerHTML = memories.map(memory => `
            <div class="memory-item ${memory.type}" data-id="${memory.id}">
                <div class="memory-title">${memory.title}</div>
                <div class="memory-strength">Strength: ${memory.strength}</div>
            </div>
        `).join('');
    }
    
    renderWorldMap() {
        const worldMap = document.getElementById('world-map');
        
        worldMap.innerHTML = this.worldLocations.map(location => `
            <div class="world-location ${location.type}" 
                 style="left: ${location.x}%; top: ${location.y}%"
                 title="${location.name}">
            </div>
        `).join('');
    }
    
    renderPlayers() {
        const playerList = document.getElementById('player-list');
        
        playerList.innerHTML = this.players.map(player => `
            <div class="player-item">
                <div class="player-name-item">${player.name}</div>
                <div class="player-status">${player.status} • ${player.memories} memories</div>
            </div>
        `).join('');
    }
    
    renderConflicts() {
        const conflictList = document.getElementById('conflict-list');
        
        conflictList.innerHTML = this.conflicts.map(conflict => `
            <div class="conflict-item">
                <div class="conflict-title">${conflict.title}</div>
                <div class="conflict-sides">${conflict.sides}</div>
            </div>
        `).join('');
    }
    
    showMemoryDetails(memoryId) {
        const memory = this.findMemoryById(memoryId);
        if (!memory) return;
        
        const modal = document.getElementById('memory-modal');
        const modalTitle = document.getElementById('modal-title');
        const modalBody = document.getElementById('modal-body');
        
        modalTitle.textContent = memory.title;
        modalBody.innerHTML = `
            <p><strong>Type:</strong> ${memory.type.charAt(0).toUpperCase() + memory.type.slice(1)}</p>
            <p><strong>Strength:</strong> ${memory.strength}</p>
            <p><strong>Description:</strong> ${memory.description}</p>
            <div style="margin-top: 1rem;">
                <button class="action-btn" onclick="game.reinforceMemory(${memory.id})">Reinforce</button>
                <button class="action-btn" onclick="game.forgetMemory(${memory.id})">Forget</button>
            </div>
        `;
        
        modal.style.display = 'block';
    }
    
    findMemoryById(id) {
        for (const category in this.memories) {
            const memory = this.memories[category].find(m => m.id == id);
            if (memory) return memory;
        }
        return null;
    }
    
    reinforceMemory(id) {
        const memory = this.findMemoryById(id);
        if (memory) {
            memory.strength = 'Strong';
            memory.type = 'remembered';
            this.renderMemories();
            this.updateWorldLocation(memory.title, 'remembered');
            this.showNotification(`Memory "${memory.title}" reinforced!`);
        }
        document.getElementById('memory-modal').style.display = 'none';
    }
    
    forgetMemory(id) {
        const memory = this.findMemoryById(id);
        if (memory) {
            memory.strength = 'Forgotten';
            memory.type = 'forgotten';
            this.renderMemories();
            this.updateWorldLocation(memory.title, 'forgotten');
            this.showNotification(`Memory "${memory.title}" forgotten...`);
        }
        document.getElementById('memory-modal').style.display = 'none';
    }
    
    updateWorldLocation(name, type) {
        const location = this.worldLocations.find(loc => loc.name === name);
        if (location) {
            location.type = type;
            this.renderWorldMap();
        }
    }
    
    forgeMemory() {
        const newMemory = {
            id: Date.now(),
            title: 'Forged Memory',
            strength: 'Artificial',
            type: 'false',
            description: 'A memory created from imagination'
        };
        
        this.memories[this.currentCategory].push(newMemory);
        this.renderMemories();
        this.showNotification('New memory forged!');
    }
    
    tradeMemory() {
        this.showNotification('Memory trading initiated... (Feature coming soon)');
    }
    
    startMemoryDuel() {
        this.showNotification('Entering memory duel... (Feature coming soon)');
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(45deg, #4ecdc4, #45b7d1);
            color: #000;
            padding: 1rem;
            border-radius: 8px;
            z-index: 1001;
            font-weight: bold;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    startAnimations() {
        // Simulate memory decay
        setInterval(() => {
            const fadingMemories = [];
            Object.values(this.memories).forEach(category => {
                category.forEach(memory => {
                    if (memory.type === 'fading' && Math.random() < 0.1) {
                        fadingMemories.push(memory);
                    }
                });
            });
            
            fadingMemories.forEach(memory => {
                if (Math.random() < 0.5) {
                    memory.type = 'forgotten';
                    memory.strength = 'Forgotten';
                } else {
                    memory.type = 'remembered';
                    memory.strength = 'Strong';
                }
            });
            
            this.renderMemories();
        }, 5000);
        
        // Simulate world changes
        setInterval(() => {
            this.worldLocations.forEach(location => {
                if (Math.random() < 0.05) {
                    const types = ['remembered', 'fading', 'disputed', 'forgotten'];
                    location.type = types[Math.floor(Math.random() * types.length)];
                }
            });
            this.renderWorldMap();
        }, 3000);
    }
}

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);

// Initialize the game
const game = new MemoryGame();

