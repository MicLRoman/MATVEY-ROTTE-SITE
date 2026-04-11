import * as THREE from 'three';
import { config } from './config.js';
import { finishFlight } from './main.js'; // Импортируем для финализации состояния

let liquidMesh;
let isPouring = false;
let uiRevealed = false;

export function initLiquid(scene) {
    // Делаем сферу более детализированной
    const geometry = new THREE.IcosahedronGeometry(10, 20);
    const material = new THREE.MeshPhysicalMaterial({
        color: config.orange,
        metalness: 1.0,
        roughness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        emissive: 0xff2200,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.95
    });

    liquidMesh = new THREE.Mesh(geometry, material);
    liquidMesh.position.set(0, 0, -5000); 
    liquidMesh.visible = false;
    scene.add(liquidMesh);
}

export function triggerLiquid(camera) {
    if (isPouring) return;
    isPouring = true;
    liquidMesh.visible = true;

    // Телепортируем "каплю" ПЕРЕД камерой (чуть сбоку), чтобы она влетела в кадр
    const offset = new THREE.Vector3(5, 5, -20); // Смещение относительно камеры
    offset.applyQuaternion(camera.quaternion);
    
    liquidMesh.position.copy(camera.position).add(offset);
    liquidMesh.scale.set(0.01, 0.01, 0.01);
}

export function updateLiquid(camera, uiLayer, container) {
    if (!isPouring) return;

    // 1. Металл летит к центру камеры ("в лицо")
    // Точка прямо перед камерой
    const targetPos = new THREE.Vector3(0, 0, -5); 
    targetPos.applyQuaternion(camera.quaternion);
    targetPos.add(camera.position);

    // Плавное следование за камерой (чтобы при тряске металл тоже трясся)
    liquidMesh.position.lerp(targetPos, 0.1);

    // 2. Агрессивное увеличение масштаба (эффект заливки экрана)
    if (liquidMesh.scale.x < 80) {
        // Ускоряем рост
        const growthSpeed = 1.0 + (liquidMesh.scale.x * 0.15);
        liquidMesh.scale.addScalar(growthSpeed);
        
        // Вращаем для динамики бликов
        liquidMesh.rotation.z += 0.05;
        liquidMesh.rotation.x += 0.02;
    } 
    
    // 3. Момент перехода (когда экран почти залит)
    if (liquidMesh.scale.x > 30 && !uiRevealed) {
        uiRevealed = true;
        
        // Включаем интерфейс
        uiLayer.style.display = 'block';
        
        // Вызываем глобальный финиш (отключаем скролл канваса и т.д.)
        finishFlight(false);

        // Плавное появление UI и исчезновение металла/сцены
        requestAnimationFrame(() => {
            uiLayer.classList.add('ui-visible');
            
            // Канвас уходит в полупрозрачность (фон)
            container.style.transition = "opacity 2s ease";
            container.style.opacity = '0.15';
            
            // Включаем скролл страницы
            document.body.style.overflow = 'auto';
        });
    }
}