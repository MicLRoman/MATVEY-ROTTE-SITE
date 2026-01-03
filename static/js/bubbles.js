import * as THREE from 'three';
import { config } from './config.js';

export class MenuBubbles {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.bubbles = [];
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2(-999, -999); 
        
        // ОБНОВЛЕНО: 4 сферы для 4 смысловых секций
        this.items = [
            { label: "CORP", section: 1, color: 0xffffff }, // White (Black&White Theme)
            { label: "DEV",  section: 2, color: 0x0077b5 }, // LinkedIn Blue
            { label: "SPORT", section: 3, color: 0x39ff14 }, // Toxic Green
            { label: "LIFE", section: 4, color: 0x9d00ff }  // Deep Purple
        ];
        
        this.group = new THREE.Group();
        this.scene.add(this.group);
        
        this.group.visible = false;
        this.centerZ = 0;

        const bubbleLight = new THREE.PointLight(0xffffff, 2, 50);
        bubbleLight.position.set(2, 2, 5);
        this.group.add(bubbleLight);

        this.init();
    }

    init() {
        this.createBubbles();

        window.addEventListener('click', (e) => this.onClick(e));
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });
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
                emissiveIntensity: 0.2 // Чуть меньше свечения в покое, чтобы цвета читались
            });

            const mesh = new THREE.Mesh(geometry, material);
            
            const coreGeo = new THREE.SphereGeometry(0.8, 32, 32);
            const coreMat = new THREE.MeshBasicMaterial({ 
                color: item.color, // Ядро цвета раздела
                transparent: true, 
                opacity: 0.9
            });
            const core = new THREE.Mesh(coreGeo, coreMat);
            mesh.add(core);

            mesh.userData = { 
                sectionIndex: item.section,
                angleOffset: (i / this.items.length) * Math.PI * 2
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

        const radiusX = 10;  
        const radiusY = 6;   
        const speed = 0.00015; 

        this.bubbles.forEach(bubble => {
            const angle = time * speed + bubble.userData.angleOffset;

            bubble.position.x = Math.cos(angle) * radiusX;
            bubble.position.y = Math.sin(angle) * radiusY;
            bubble.position.z = this.centerZ; 

            bubble.rotation.y += 0.01;
            bubble.rotation.x += 0.005;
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
        } else {
            document.body.style.cursor = 'default';
        }
    }

    onClick(event) {
        if (!this.group.visible) return;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.bubbles);

        if (intersects.length > 0) {
            const targetSection = intersects[0].object.userData.sectionIndex;
            if (window.switchToSection) {
                window.switchToSection(targetSection);
            }
        }
    }
}