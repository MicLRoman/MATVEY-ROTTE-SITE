import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { config } from './config.js';
import { createScene, handleResize } from './sceneSetup.js';
import { WarpEffect } from './warpEffect.js'; 
import { MenuBubbles } from './bubbles.js'; 

let scene, camera, renderer, composer;
let skipBtn, video, heroGradient, glowSpot;
let warpEffect = null;
let menuBubbles = null;
let isIntroActive = true;
let startTime = null;
const introDuration = 2.0; // Quick 2 seconds fade-in intro

export function initMain(container) {
    if (window._mainInitialized) return;
    window._mainInitialized = true;
    skipBtn = document.getElementById('skip-btn');
    heroGradient = document.querySelector('.hero-gradient');
    glowSpot = document.querySelector('.glow-spot');

    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';

    if (heroGradient) heroGradient.style.opacity = '0';

    const setup = createScene(container);
    scene = setup.scene;
    camera = setup.camera;
    renderer = setup.renderer;
    composer = setup.composer;

    scene.fog.density = 0.01;

    handleResize(camera, renderer, composer);

    warpEffect = new WarpEffect(scene);
    menuBubbles = new MenuBubbles(scene, camera);

    // Initial camera position pushed back slightly for a subtle zoom
    camera.position.z = 20;

    startTime = performance.now();
    animate();

    if (skipBtn) skipBtn.addEventListener('click', () => completeIntro(true));
}

export function completeIntro(instant = false) {
    if (!isIntroActive) return;
    isIntroActive = false;
    if (skipBtn) skipBtn.style.display = 'none';
    
    const heroContent = document.querySelector('#hero .content');
    
    if (heroContent) {
        heroContent.style.opacity = '1';
        heroContent.style.transition = 'opacity 2s ease';
    }

    if (heroGradient) heroGradient.style.opacity = '1';
    if (glowSpot) glowSpot.style.opacity = '1';
    if (glowSpot) glowSpot.style.opacity = '1';
    
    if (menuBubbles) {
        menuBubbles.spawn(10); // Center bubbles at z=10, camera is at z=15
    }

    camera.position.z = 15;
}

function easeOutExpo(x) {
    return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function animate() {
    requestAnimationFrame(animate);

    // PERFORMANCE CULLING: Pause WebGL calculations entirely if the Hero section is scrolled out of view.
    if (window.scrollY > window.innerHeight * 1.5) {
        return;
    }

    const currentTime = performance.now();

    if (isIntroActive && startTime) {
        const elapsed = (currentTime - startTime) / 1000;
        let progress = elapsed / introDuration;

        if (progress >= 1) {
            completeIntro();
        } else {
            const easedProgress = easeOutExpo(progress);
            // Quick zoom in effect
            camera.position.z = 20 - (5 * easedProgress);

            if (progress > 0.5) {
                const fadeOpacity = (progress - 0.5) * 2; 
                if (heroGradient) heroGradient.style.opacity = fadeOpacity;
                if (glowSpot) glowSpot.style.opacity = fadeOpacity;
            }
        }
    }
    
    if (warpEffect) warpEffect.update(camera, 1, true); // Always show warp field gently
    if (menuBubbles) menuBubbles.update(currentTime);

    // Gently float around
    camera.position.x = Math.sin(currentTime * 0.001) * 0.5;
    camera.position.y = Math.cos(currentTime * 0.0015) * 0.5;

    composer.render();
}