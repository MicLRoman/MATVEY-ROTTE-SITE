import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { config } from './config.js';
import { createScene, handleResize } from './sceneSetup.js';
import { initTextTunnel, updateTexts } from './textTunnel.js';
import { WarpEffect } from './warpEffect.js'; 
import { MenuBubbles } from './bubbles.js'; 

const container = document.getElementById('canvas-container');
const uiLayer = document.getElementById('ui-layer');
const loader = document.getElementById('loader');
const skipBtn = document.getElementById('skip-btn');
const video = document.getElementById('intro-video');

const heroGradient = document.querySelector('.hero-gradient');
const glowSpot = document.querySelector('.glow-spot');

if (heroGradient) heroGradient.style.opacity = '0';
if (glowSpot) glowSpot.style.opacity = '0';

let isFlightFinished = false;
let startTime = null;

// ИСПРАВЛЕНИЕ 1: Привязываем старт к началу текста (из конфига -100)
// +60 дает оптимальную дистанцию для разгона (старт с -40)
let startZ = config.textStartZ + 60; 
let endZ = 0;   
let warpEffect = null;
let menuBubbles = null;

const { scene, camera, renderer, composer } = createScene(container);

// ИСПРАВЛЕНИЕ 2: Уменьшаем туман, чтобы видеть текст издалека
// Было 0.035 (слишком густой для дистанции 150), ставим 0.012
scene.fog.density = 0.012;

handleResize(camera, renderer, composer);

warpEffect = new WarpEffect(scene);
menuBubbles = new MenuBubbles(scene, camera);

const fontLoader = new FontLoader();
fontLoader.load('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/droid/droid_sans_mono_regular.typeface.json', (font) => {
    // initTextTunnel возвращает Z координату ПОСЛЕДНЕЙ фразы
    const tunnelEnd = initTextTunnel(scene, font);
    
    // Мы летим чуть дальше последнего текста
    endZ = tunnelEnd - 20; 
    
    loader.style.display = 'none';
    startTime = performance.now();
    animate();
});

skipBtn.addEventListener('click', () => finishFlight(true));

export function finishFlight(instant = false) {
    if (isFlightFinished) return;
    isFlightFinished = true;
    skipBtn.style.display = 'none';
    
    const heroContent = document.querySelector('#section-0 .content');
    const scrollHint = document.querySelector('#section-0 .scroll-hint');
    
    if (heroContent) heroContent.classList.add('visible');
    if (scrollHint) scrollHint.classList.add('visible');

    if (heroGradient) heroGradient.style.opacity = '1';
    if (glowSpot) glowSpot.style.opacity = '1';

    if (video) {
        setTimeout(() => {
            video.style.opacity = '0.6'; 
            video.currentTime = 0;       
            video.play().catch(e => console.warn("Video play error:", e));
            
            const checkTime = () => {
                if (!video.duration) return;
                const timeLeft = video.duration - video.currentTime;
                if (timeLeft <= 1.0) {
                    video.style.opacity = '0';
                }
                if (timeLeft <= 0 || video.ended) {
                    video.removeEventListener('timeupdate', checkTime);
                }
            };
            video.addEventListener('timeupdate', checkTime);
        }, 2000); 
    }
    
    if (menuBubbles) {
        menuBubbles.spawn(instant ? endZ : camera.position.z);
    }

    if (instant) {
        camera.position.z = endZ;
    }
    
    document.body.style.overflow = 'hidden'; 
}

function easeInOutSine(x) {
    return -(Math.cos(Math.PI * x) - 1) / 2;
}

function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();
    let progress = 1; 

    if (!isFlightFinished && startTime) {
        const elapsed = (currentTime - startTime) / 1000;
        progress = elapsed / config.flightDuration;

        if (progress >= 1) {
            progress = 1;
            finishFlight();
        } else {
            const easedProgress = easeInOutSine(progress);
            
            const currentZ = startZ + (endZ - startZ) * easedProgress;
            camera.position.z = currentZ;

            const shake = Math.sin(progress * Math.PI) * 0.1; 
            camera.position.x = Math.sin(currentTime * 0.002) * shake * 3;
            camera.position.y = Math.cos(currentTime * 0.003) * shake * 3;
            
            if (progress > 0.6) {
                const fadeOpacity = (progress - 0.6) / 0.35; 
                const clampedOpacity = Math.min(Math.max(fadeOpacity, 0), 1);
                
                if (heroGradient) heroGradient.style.opacity = clampedOpacity;
                if (glowSpot) glowSpot.style.opacity = clampedOpacity;
            }
        }
        updateTexts();
    }
    
    if (warpEffect) warpEffect.update(camera, progress, isFlightFinished);
    if (menuBubbles) menuBubbles.update(currentTime);

    composer.render();
}