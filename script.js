import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

class MemoryWorld3D {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true });
        this.controls = new PointerLockControls(this.camera, document.body);
        
        this.moveState = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            sprint: false
        };
        
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.memories = [];
        this.players = [];
        this.worldLocations = [];
        this.interactableObjects = [];
        this.currentInteractable = null;
        
        this.memoryData = {
            locations: [
                { title: 'The Crimson Spire', strength: 'Strong', type: 'remembered', description: 'A towering red structure that pierces the clouds', position: [20, 0, 10] },
                { title: 'Whispering Woods', strength: 'Fading', type: 'fading', description: 'Ancient forest where secrets are traded', position: [-30, 0, 20] },
                { title: 'The Nexus City', strength: 'False', type: 'false', description: 'A memory that may not be real', position: [0, 0, -40] },
                { title: 'Sunken Ruins', strength: 'Forgotten', type: 'forgotten', description: 'Lost beneath the waves of time', position: [40, -5, -20] }
            ],
            people: [
                { title: 'Elder Kassandra', strength: 'Strong', type: 'remembered', description: 'The keeper of ancient wisdom', position: [10, 0, 5] },
                { title: 'Shadow Walker', strength: 'Disputed', type: 'disputed', description: 'Some say they never existed', position: [-20, 0, -10] },
                { title: 'The Forgotten King', strength: 'Fading', type: 'fading', description: 'His name slips from memory', position: [15, 0, -25] }
            ],
            events: [
                { title: 'The Memory War', strength: 'Strong', type: 'remembered', description: 'The war that shattered reality', position: [-10, 5, 15] },
                { title: 'The Great Forgetting', strength: 'Fading', type: 'fading', description: 'When half the world vanished', position: [25, 0, 30] },
                { title: 'The False Dawn', strength: 'False', type: 'false', description: 'A day that never happened', position: [-35, 0, -15] }
            ]
        };
        
        this.init();
    }
    
    init() {
        this.setupRenderer();
        this.setupLighting();
        this.setupWorld();
        this.setupMemories();
        this.setupControls();
        this.setupEventListeners();
        this.animate();
    }
    
    setupRenderer() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000511);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.fog = new THREE.Fog(0x000511, 50, 200);
        this.scene.fog = this.renderer.fog;
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0x4ecdc4, 0.8);
        directionalLight.position.set(50, 50, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // Atmospheric lights
        const light1 = new THREE.PointLight(0xff6b6b, 0.5, 100);
        light1.position.set(20, 10, 10);
        this.scene.add(light1);
        
        const light2 = new THREE.PointLight(0x4ecdc4, 0.3, 80);
        light2.position.set(-30, 5, -20);
        this.scene.add(light2);
    }
    
    setupWorld() {
        // Ground
        const groundGeometry = new THREE.PlaneGeometry(200, 200);
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x1a1a2e,
            transparent: true,
            opacity: 0.8
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Floating particles
        this.createFloatingParticles();
        
        // Skybox
        this.createSkybox();
    }
    
    createFloatingParticles() {
        const particleGeometry = new THREE.BufferGeometry();
        const particleCount = 1000;
        const positions = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 400;
            positions[i + 1] = Math.random() * 100;
            positions[i + 2] = (Math.random() - 0.5) * 400;
        }
        
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const particleMaterial = new THREE.PointsMaterial({
            color: 0x4ecdc4,
            size: 0.5,
            transparent: true,
            opacity: 0.6
        });
        
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        this.scene.add(particles);
    }
    
    createSkybox() {
        const skyGeometry = new THREE.SphereGeometry(300, 32, 32);
        const skyMaterial = new THREE.MeshBasicMaterial({
            color: 0x000511,
            side: THREE.BackSide
        });
        const sky = new THREE.Mesh(skyGeometry, skyMaterial);
        this.scene.add(sky);
    }
    
    setupMemories() {
        Object.entries(this.memoryData).forEach(([category, memories]) => {
            memories.forEach(memory => {
                this.createMemoryObject(memory, category);
            });
        });
    }
    
    createMemoryObject(memory, category) {
        const colors = {
            remembered: 0x4ecdc4,
            fading: 0xff6b6b,
            false: 0xffa500,
            forgotten: 0x666666,
            disputed: 0xff4444
        };
        
        const shapes = {
            locations: () => new THREE.BoxGeometry(3, 6, 3),
            people: () => new THREE.SphereGeometry(2, 8, 8),
            events: () => new THREE.ConeGeometry(2, 4, 6)
        };
        
        const geometry = shapes[category]();
        const material = new THREE.MeshPhongMaterial({ 
            color: colors[memory.type],
            transparent: true,
            opacity: memory.type === 'forgotten' ? 0.3 : 0.8
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...memory.position);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Add glow effect
        const glowGeometry = shapes[category]();
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: colors[memory.type],
            transparent: true,
            opacity: 0.1
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.scale.setScalar(1.2);
        mesh.add(glow);
        
        // Add floating animation
        mesh.userData = {
            originalY: memory.position[1],
            floatSpeed: Math.random() * 0.02 + 0.01,
            memory: memory,
            category: category
        };
        
        this.scene.add(mesh);
        this.memories.push(mesh);
        this.interactableObjects.push(mesh);
    }
    
    setupControls() {
        this.camera.position.set(0, 5, 10);
        this.scene.add(this.controls.getObject());
        
        // Lock pointer on click
        document.addEventListener('click', () => {
            this.controls.lock();
        });
        
        this.controls.addEventListener('lock', () => {
            document.getElementById('interaction-prompt').classList.remove('show');
        });
        
        this.controls.addEventListener('unlock', () => {
            // Handle unlock
        });
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'KeyW':
                    this.moveState.forward = true;
                    break;
                case 'KeyS':
                    this.moveState.backward = true;
                    break;
                case 'KeyA':
                    this.moveState.left = true;
                    break;
                case 'KeyD':
                    this.moveState.right = true;
                    break;
                case 'ShiftLeft':
                    this.moveState.sprint = true;
                    break;
                case 'KeyE':
                    this.interact();
                    break;
            }
        });
        
        document.addEventListener('keyup', (event) => {
            switch (event.code) {
                case 'KeyW':
                    this.moveState.forward = false;
                    break;
                case 'KeyS':
                    this.moveState.backward = false;
                    break;
                case 'KeyA':
                    this.moveState.left = false;
                    break;
                case 'KeyD':
                    this.moveState.right = false;
                    break;
                case 'ShiftLeft':
                    this.moveState.sprint = false;
                    break;
            }
        });
        
        // Mouse movement for looking around
        document.addEventListener('mousemove', (event) => {
            if (this.controls.isLocked) {
                this.checkInteractable();
            }
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    checkInteractable() {
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        const intersects = this.raycaster.intersectObjects(this.interactableObjects);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            // Check if object has userData and memory property
            if (object.userData && object.userData.memory && object !== this.currentInteractable) {
                this.currentInteractable = object;
                this.showInteractionPrompt('Press E to interact');
                this.showMemoryTooltip(object.userData.memory);
            }
        } else {
            if (this.currentInteractable) {
                this.currentInteractable = null;
                this.hideInteractionPrompt();
                this.hideMemoryTooltip();
            }
        }
    }
    
    interact() {
        if (this.currentInteractable) {
            const memory = this.currentInteractable.userData.memory;
            this.manipulateMemory(memory, this.currentInteractable);
        }
    }
    
    manipulateMemory(memory, meshObject) {
        // Cycle through memory states
        const stateOrder = ['remembered', 'fading', 'false', 'forgotten'];
        const currentIndex = stateOrder.indexOf(memory.type);
        const nextIndex = (currentIndex + 1) % stateOrder.length;
        
        memory.type = stateOrder[nextIndex];
        
        const colors = {
            remembered: 0x4ecdc4,
            fading: 0xff6b6b,
            false: 0xffa500,
            forgotten: 0x666666
        };
        
        meshObject.material.color.setHex(colors[memory.type]);
        meshObject.material.opacity = memory.type === 'forgotten' ? 0.3 : 0.8;
        meshObject.children[0].material.color.setHex(colors[memory.type]);
        
        // Update strength based on type
        const strengthMap = {
            remembered: 'Strong',
            fading: 'Fading',
            false: 'False',
            forgotten: 'Forgotten'
        };
        memory.strength = strengthMap[memory.type];
        
        this.showMemoryTooltip(memory);
    }
    
    showInteractionPrompt(text) {
        const prompt = document.getElementById('interaction-prompt');
        prompt.textContent = text;
        prompt.classList.add('show');
    }
    
    hideInteractionPrompt() {
        document.getElementById('interaction-prompt').classList.remove('show');
    }
    
    showMemoryTooltip(memory) {
        const tooltip = document.getElementById('memory-tooltip');
        tooltip.innerHTML = `
            <h3>${memory.title}</h3>
            <div class="memory-strength">Strength: ${memory.strength}</div>
            <div class="memory-description">${memory.description}</div>
        `;
        tooltip.style.left = '20px';
        tooltip.style.top = '20px';
        tooltip.classList.add('show');
    }
    
    hideMemoryTooltip() {
        document.getElementById('memory-tooltip').classList.remove('show');
    }
    
    updateMovement(delta) {
        this.velocity.x -= this.velocity.x * 10.0 * delta;
        this.velocity.z -= this.velocity.z * 10.0 * delta;
        
        this.direction.z = Number(this.moveState.forward) - Number(this.moveState.backward);
        this.direction.x = Number(this.moveState.right) - Number(this.moveState.left);
        this.direction.normalize();
        
        const speed = this.moveState.sprint ? 400.0 : 200.0;
        
        if (this.moveState.forward || this.moveState.backward) {
            this.velocity.z -= this.direction.z * speed * delta;
        }
        if (this.moveState.left || this.moveState.right) {
            this.velocity.x -= this.direction.x * speed * delta;
        }
        
        this.controls.moveRight(-this.velocity.x * delta);
        this.controls.moveForward(-this.velocity.z * delta);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = 0.016; // Approximate 60fps
        
        if (this.controls.isLocked) {
            this.updateMovement(delta);
            this.checkInteractable();
        }
        
        // Animate floating memories
        const time = Date.now() * 0.001;
        this.memories.forEach(memory => {
            if (memory.userData) {
                memory.position.y = memory.userData.originalY + Math.sin(time * memory.userData.floatSpeed) * 0.5;
                memory.rotation.y += 0.01;
            }
        });
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the 3D memory world
const memoryWorld = new MemoryWorld3D();