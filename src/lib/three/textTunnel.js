import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { config, phrases } from './config.js';

class TypingText {
    constructor(fullText, font, material, scene, delayFrames) {
        this.fullText = fullText;
        this.currentText = "";
        this.font = font;
        this.material = material;
        this.scene = scene;
        
        this.mesh = null;
        this.charIndex = 0;
        this.frameCounter = 0;
        this.delayFrames = delayFrames;
        this.finished = false;

        this.group = new THREE.Group();
        scene.add(this.group);

        // ВАЖНО: Вычисляем смещение для центрирования ЗАРАНЕЕ по полному тексту
        // Чтобы текст не прыгал при печати
        this.xOffset = this.calculateCenterOffset();
    }

    calculateCenterOffset() {
        const geometry = new TextGeometry(this.fullText, {
            font: this.font,
            size: 1.1,
            height: 0.05,
        });
        geometry.computeBoundingBox();
        const xOffset = -0.5 * (geometry.boundingBox.max.x - geometry.boundingBox.min.x);
        geometry.dispose();
        return xOffset;
    }

    setPosition(x, y, z) {
        this.group.position.set(x, y, z);
    }

    update() {
        if (this.finished) return;

        this.frameCounter++;

        if (this.frameCounter < this.delayFrames) return;

        if ((this.frameCounter - this.delayFrames) % config.typingSpeed === 0) {
            if (this.charIndex < this.fullText.length) {
                const chunk = 1; 
                this.currentText += this.fullText.substring(this.charIndex, this.charIndex + chunk);
                this.charIndex += chunk;
                this.regenerateMesh();
            } else {
                this.finished = true;
            }
        }
    }

    regenerateMesh() {
        if (this.mesh) {
            this.mesh.geometry.dispose();
            this.group.remove(this.mesh);
        }

        // Добавляем курсор "_"
        const displayText = this.finished ? this.fullText : this.currentText + "_";

        const geometry = new TextGeometry(displayText, {
            font: this.font,
            size: 1.1,
            height: 0.05, 
        });
        
        // НЕ используем geometry.center(), иначе текст будет скакать!
        // Просто создаем меш и сдвигаем его вручную на заранее посчитанный xOffset
        
        this.mesh = new THREE.Mesh(geometry, this.material);
        this.mesh.position.x = this.xOffset; // Сдвигаем влево на половину ширины ФИНАЛЬНОГО слова
        
        this.group.add(this.mesh);
    }
}

const textObjects = [];

export function initTextTunnel(scene, font) {
    // Очистка старых объектов, если есть
    textObjects.forEach(obj => {
        scene.remove(obj.group);
    });
    textObjects.length = 0;

    const isMobile = window.innerWidth < 768;
    const posScale = isMobile ? 0.45 : 1.0; 

    const pattern = [3, 5, 2];
    
    let currentPhraseIndex = 0;
    let layerIndex = 0;
    let lastZ = config.textStartZ;

    while (currentPhraseIndex < phrases.length) {
        const countInLayer = pattern[layerIndex % pattern.length];
        const zPos = config.textStartZ - (layerIndex * config.textGap);
        lastZ = zPos; 

        for (let k = 0; k < countInLayer; k++) {
            if (currentPhraseIndex >= phrases.length) break;

            const phrase = phrases[currentPhraseIndex];
            const isLastPhrase = currentPhraseIndex === phrases.length - 1;
            
            const grayValue = Math.random() * 0.4 + 0.4;
            const color = new THREE.Color(grayValue, grayValue, grayValue);
            const material = new THREE.MeshStandardMaterial({
                color: color,
                roughness: 0.2,
                metalness: 0.8,
                emissive: color,
                emissiveIntensity: 0.3
            });

            let xPos, yPos;
            // Увеличили задержку, чтобы текст не появлялся слишком рано
            const startDelay = layerIndex * 20; 

            if (isLastPhrase) {
                xPos = 0;
                yPos = 0;
            } else {
                const angle = (k / countInLayer) * Math.PI * 2 + (layerIndex * 0.5); 
                const radius = (15 + Math.random() * 10) * posScale; 
                xPos = Math.cos(angle) * radius;
                yPos = Math.sin(angle) * radius * 0.6; 
            }

            const textObj = new TypingText(phrase, font, material, scene, startDelay);
            textObj.setPosition(xPos, yPos, zPos);
            
            if (!isLastPhrase) {
                textObj.group.lookAt(0, 0, zPos + 50);
            } else {
                textObj.group.rotation.set(0, 0, 0);
            }

            textObjects.push(textObj);
            currentPhraseIndex++;
        }
        layerIndex++;
    }

    return lastZ;
}

export function updateTexts() {
    textObjects.forEach(obj => obj.update());
}