import * as THREE from 'three';
import { config } from './config.js';

export class WarpEffect {
    constructor(scene, count = 800) {
        this.scene = scene;
        this.count = count;
        this.particles = null;
        this.velocities = [];
        
        // Для бесконечного движения
        this.speed = 0.5;
        this.tunnelLength = 200; 
        
        this.init();
    }

    init() {
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const sizes = [];
        const speeds = [];

        // Создаем длинный туннель частиц
        for (let i = 0; i < this.count; i++) {
            const x = (Math.random() - 0.5) * 250; 
            const y = (Math.random() - 0.5) * 150; 
            // Z разбрасываем широко, чтобы был запас для бесконечного цикла
            const z = (Math.random() - 0.5) * this.tunnelLength; 

            positions.push(x, y, z);
            sizes.push(Math.random());
            speeds.push(0.2 + Math.random() * 0.8); // Разная скорость для каждой частицы
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
        geometry.setAttribute('speed', new THREE.Float32BufferAttribute(speeds, 1));

        const material = new THREE.PointsMaterial({
            color: 0xffffff, 
            size: 0.15,
            transparent: true,
            opacity: 0, 
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.particles = new THREE.Points(geometry, material);
        // Стартовая позиция контейнера
        this.particles.position.z = -50; 
        
        // ВРЕМЕННО ОТКЛЮЧЕНО:
        // this.scene.add(this.particles);
    }

    update(camera, progress, isFinished) {
        // 1. АКТИВАЦИЯ (только если начали подлетать или уже закончили)
        if (progress < 0.6 && !isFinished) return;

        // 2. ПРОЗРАЧНОСТЬ
        let opacity;
        if (isFinished) {
            opacity = 0.4; // Стабильная видимость в конце
        } else {
            // Плавное появление
            opacity = Math.max(0, (progress - 0.6) * 2.5);
            opacity = Math.min(opacity, 0.4);
        }
        this.particles.material.opacity = opacity;

        // 3. ДВИЖЕНИЕ
        if (!isFinished) {
            // -- Режим полета: Частицы привязаны к камере --
            this.particles.position.z = camera.position.z - 40; 
            this.particles.rotation.z += 0.002;
        } else {
            // -- Режим БЕСКОНЕЧНОСТИ: Частицы летят сами --
            const positions = this.particles.geometry.attributes.position.array;
            
            // Мы двигаем сами точки внутри геометрии для эффекта "варпа"
            for (let i = 0; i < this.count; i++) {
                const i3 = i * 3;
                
                // Двигаем частицу навстречу камере (+Z)
                // Используем сохраненную скорость частицы (или дефолтную)
                positions[i3 + 2] += this.speed;

                // Если частица улетела за камеру (или слишком близко)
                // Перекидываем её в конец туннеля (далеко в минус)
                const relativeZ = positions[i3 + 2];
                if (relativeZ > 20) { 
                    positions[i3 + 2] = -this.tunnelLength + 20; 
                }
            }
            this.particles.geometry.attributes.position.needsUpdate = true;
            
            // Легкое вращение всего туннеля
            this.particles.rotation.z += 0.0005;
        }
    }
}