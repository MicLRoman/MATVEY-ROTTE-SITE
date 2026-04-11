import * as THREE from 'three';
import { config } from './config.js';

export class MenuBubbles {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.bubbles = [];
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2(-999, -999); 
        
        // 5 сферы со смайликами и описанием
        this.items = [
            { label: "STARTUPS", emoji: "🏢", targetId: "experience", color: 0xffffff, desc: "Work & Ventures" },
            { label: "DEV",      emoji: "💻", targetId: "projects", color: 0x0077b5, desc: "Engineering & Hackathons" },
            { label: "EDUCATION",emoji: "🎓", targetId: "education", color: 0x00ffaa, desc: "Varsity & Knowledge" },
            { label: "SPORT",    emoji: "🏃", targetId: "human-layer", color: 0x39ff14, desc: "Marathons & Ironman" },
            { label: "GOALS",    emoji: "🎯", action: "goals_warning", color: 0xffa500, desc: "My Goals for 2026" }
        ];
        
        this.group = new THREE.Group();
        this.scene.add(this.group);
        
        this.group.visible = false;
        this.centerZ = 0;

        const bubbleLight = new THREE.PointLight(0xffffff, 2, 50);
        bubbleLight.position.set(2, 2, 5);
        this.group.add(bubbleLight);

        // Tooltip DOM element
        this.tooltip = document.createElement('div');
        this.tooltip.style.position = 'absolute';
        this.tooltip.style.padding = '10px 15px';
        this.tooltip.style.background = 'rgba(0,0,0,0.8)';
        this.tooltip.style.color = '#fff';
        this.tooltip.style.border = '1px solid rgba(255,255,255,0.2)';
        this.tooltip.style.borderRadius = '8px';
        this.tooltip.style.fontFamily = 'monospace';
        this.tooltip.style.pointerEvents = 'none';
        this.tooltip.style.opacity = '0';
        this.tooltip.style.transition = 'opacity 0.2s';
        this.tooltip.style.zIndex = '9999';
        this.tooltip.style.transform = 'translate(-50%, -150%)'; 
        document.body.appendChild(this.tooltip);

        this.init();
    }

    init() {
        this.createBubbles();

        window.addEventListener('click', (e) => this.onClick(e));
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            
            this.rawMouseX = e.clientX;
            this.rawMouseY = e.clientY;
        });

        window.addEventListener('touchstart', (e) => {
            if(e.touches.length > 0) {
                this.mouse.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
                this.mouse.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
                this.rawMouseX = e.touches[0].clientX;
                this.rawMouseY = e.touches[0].clientY;
            }
        }, { passive: true });
    }

    createBubbles() {
        const geometry = new THREE.SphereGeometry(1.8, 64, 64);
        
        this.items.forEach((item, i) => {
            const material = new THREE.MeshPhysicalMaterial({
                color: item.color,
                metalness: 0.2,
                roughness: 0.1,
                transmission: 0.6,
                thickness: 2.0,
                clearcoat: 1.0,
                clearcoatRoughness: 0.0,
                ior: 1.5,
                emissive: item.color,
                emissiveIntensity: 0.2 
            });

            const mesh = new THREE.Mesh(geometry, material);
            
            const coreGeo = new THREE.SphereGeometry(0.8, 32, 32);
            const coreMat = new THREE.MeshBasicMaterial({ 
                color: item.color, 
                transparent: true, 
                opacity: 0.9
            });
            const core = new THREE.Mesh(coreGeo, coreMat);
            mesh.add(core);

            // Emoji overlay
            const emojiEl = document.createElement('div');
            emojiEl.innerHTML = item.emoji;
            emojiEl.style.position = 'absolute';
            emojiEl.style.fontSize = '35px';
            emojiEl.style.pointerEvents = 'none';
            emojiEl.style.transform = 'translate(-50%, -50%)';
            emojiEl.style.display = 'none';
            emojiEl.style.zIndex = '9998';
            emojiEl.style.textShadow = '0 0 10px rgba(255,255,255,0.5)';
            document.body.appendChild(emojiEl);

            mesh.userData = { 
                itemData: item,
                angleOffset: (i / this.items.length) * Math.PI * 2,
                emojiEl: emojiEl
            };

            this.bubbles.push(mesh);
            this.group.add(mesh);
        });
    }

    spawn(cameraZ) {
        this.group.visible = true;
        this.centerZ = cameraZ - 15; 
        this.group.position.z = 0; 
        this.update(0);
    }

    update(time) {
        if (!this.group.visible) return;

        const isMobile = window.innerWidth < 768;
        const radiusX = isMobile ? 6 : 15;  
        const radiusY = isMobile ? 9 : 8;   
        const speed = 0.00015;  

        this.bubbles.forEach(bubble => {
            const angle = time * speed + bubble.userData.angleOffset;

            bubble.position.x = Math.cos(angle) * radiusX;
            bubble.position.y = Math.sin(angle) * radiusY;
            bubble.position.z = this.centerZ; 

            bubble.rotation.y += 0.01;
            bubble.rotation.x += 0.005;

            // Sync HTML emoji element to 3D position
            const vec = bubble.position.clone();
            vec.project(this.camera);
            if (vec.z < 1) { // if in front of camera
                const x = (vec.x *  .5 + .5) * window.innerWidth;
                const y = (vec.y * -.5 + .5) * window.innerHeight;
                bubble.userData.emojiEl.style.display = 'block';
                bubble.userData.emojiEl.style.left = x + 'px';
                bubble.userData.emojiEl.style.top = y + 'px';
            } else {
                bubble.userData.emojiEl.style.display = 'none';
            }
        });

        // Hover Logic
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.bubbles);

        this.bubbles.forEach(b => {
            if (!intersects.find(i => i.object === b)) {
                b.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
                b.material.emissiveIntensity = THREE.MathUtils.lerp(b.material.emissiveIntensity, 0.2, 0.1);
            }
        });

        if (intersects.length > 0) {
            const hovered = intersects[0].object;
            hovered.scale.lerp(new THREE.Vector3(1.3, 1.3, 1.3), 0.1);
            hovered.material.emissiveIntensity = 0.8;
            document.body.style.cursor = 'pointer';
            
            // Show Tooltip
            const item = hovered.userData.itemData;
            this.tooltip.innerHTML = `<strong>${item.label}</strong><br/>${item.desc}`;
            this.tooltip.style.opacity = '1';
            this.tooltip.style.left = this.rawMouseX + 'px';
            this.tooltip.style.top = (this.rawMouseY - 20) + 'px';
            
        } else {
            document.body.style.cursor = 'default';
            this.tooltip.style.opacity = '0';
        }
    }

    onClick(event) {
        if (!this.group.visible) return;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.bubbles);

        if (intersects.length > 0) {
            const itemData = intersects[0].object.userData.itemData;
            
            if (itemData.action === "goals_warning") {
                window.dispatchEvent(new Event('showGoalsWarning'));
            } else if (itemData.targetId) {
                const targetElement = document.getElementById(itemData.targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
            }
        }
    }
}