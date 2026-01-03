document.addEventListener('DOMContentLoaded', () => {
    const sections = [
        document.getElementById('section-0'), 
        document.getElementById('section-1'), 
        document.getElementById('section-2'), 
        document.getElementById('section-3'),
        document.getElementById('section-4')  
    ];
    
    const glassLayer = document.getElementById('glass-layer');
    const crackVisual = document.getElementById('crack-visual');
    const backBtn = document.getElementById('back-to-top'); // Кнопка Назад
    
    if (!glassLayer || !crackVisual) {
        console.warn("Glass elements missing");
        return;
    }

    const crackPaths = Array.from(crackVisual.querySelectorAll('path'));

    let currentSectionIndex = 0; 
    let isTransitioning = false;
    let lastTransitionTime = 0; 
    let barriersBroken = new Array(sections.length - 1).fill(false);
    
    let stressAccumulator = 0;     
    let backScrollAccumulator = 0; 
    
    const breakThreshold = 350; 
    const backThreshold = 100; 
    const decay = 0.9; 

    resetGlassVisuals();

    // --- BUTTON LOGIC ---
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            // Возврат на самый верх (Home)
            window.switchToSection(0);
        });
    }

    function updateUIState(index) {
        // Показываем кнопку "Назад" на всех секциях кроме 0 (Hero)
        if (backBtn) {
            if (index > 0) {
                backBtn.classList.add('visible');
            } else {
                backBtn.classList.remove('visible');
            }
        }
    }

    // --- NAVIGATION API ---
    window.switchToSection = function(targetIndex) {
        if (targetIndex === currentSectionIndex || isTransitioning) return;
        
        const goingDown = targetIndex > currentSectionIndex;
        if (goingDown) {
            if (currentSectionIndex === 0 && !barriersBroken[0]) {
                animateBreak(() => performSlide(targetIndex));
            } else {
                performSlide(targetIndex);
            }
        } else {
            performSlide(targetIndex);
        }
    };

    function performSlide(targetIndex) {
        if (isTransitioning) return;
        isTransitioning = true;
        lastTransitionTime = Date.now();
        
        stressAccumulator = 0;
        backScrollAccumulator = 0;

        const prevSection = sections[currentSectionIndex];
        const nextSection = sections[targetIndex];
        const goingDown = targetIndex > currentSectionIndex;

        if (goingDown && currentSectionIndex < barriersBroken.length) {
            barriersBroken[currentSectionIndex] = true;
        }

        if (goingDown) {
            prevSection.style.transform = "translateY(-100vh)";
            nextSection.style.transform = "translateY(0)";
        } else {
            prevSection.style.transform = "translateY(100%)";
            nextSection.style.transform = "translateY(0)";
        }
        
        prevSection.classList.remove('active-section');
        nextSection.classList.add('active-section');

        currentSectionIndex = targetIndex;
        
        // Обновляем состояние кнопки
        updateUIState(currentSectionIndex);
        
        if (nextSection) nextSection.scrollTop = 0;

        setTimeout(() => {
            isTransitioning = false;
            resetGlassVisuals();
        }, 800);
    }

    // --- SCROLL HANDLING ---
    window.addEventListener('wheel', (e) => handleScroll(e.deltaY), { passive: false });
    
    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => touchStartY = e.touches[0].clientY, { passive: false });
    window.addEventListener('touchmove', (e) => {
        const deltaY = touchStartY - e.touches[0].clientY;
        touchStartY = e.touches[0].clientY;
        handleScroll(deltaY * 2.5);
    }, { passive: false });

    function handleScroll(delta) {
        if (isTransitioning) return;
        if (Date.now() - lastTransitionTime < 1200) return;

        const currentSec = sections[currentSectionIndex];
        if (!currentSec) return;

        // DOWN
        if (delta > 0) {
            backScrollAccumulator = 0; 
            if (currentSectionIndex < sections.length - 1) {
                const isBottom = Math.ceil(currentSec.scrollTop + currentSec.clientHeight) >= currentSec.scrollHeight - 10;
                const canGoDown = isBottom || currentSectionIndex === 0;

                if (canGoDown) { 
                    if (currentSectionIndex === 0 && !barriersBroken[0]) {
                        applyStress(delta);
                    } else {
                        performSlide(currentSectionIndex + 1);
                    }
                }
            }
        } 
        // UP
        else if (delta < 0) {
            stressAccumulator = 0; 
            if (currentSectionIndex > 0) {
                if (currentSec.scrollTop <= 0) {
                    backScrollAccumulator += Math.abs(delta);
                    if (backScrollAccumulator > backThreshold) {
                        performSlide(currentSectionIndex - 1);
                    }
                } else {
                    backScrollAccumulator = 0;
                }
            }
        }
    }

    function applyStress(force) {
        stressAccumulator += force;
        if (stressAccumulator > breakThreshold * 1.5) stressAccumulator = breakThreshold * 1.5;

        const stressLevel = Math.min(stressAccumulator / breakThreshold, 1);
        const currentSecElement = sections[currentSectionIndex];

        const shake = stressLevel * 10; 
        currentSecElement.style.transform = `translate(${(Math.random()-0.5)*shake}px, ${(Math.random()-0.5)*shake}px)`;

        glassLayer.classList.add('stressed');
        crackVisual.style.opacity = stressLevel; 
        crackVisual.style.transform = `translate(-50%, -50%) scale(${0.6 + stressLevel * 0.4})`;

        crackPaths.forEach(path => {
            const maxLen = 400; 
            path.style.strokeDasharray = maxLen;
            path.style.strokeDashoffset = maxLen - (maxLen * stressLevel);
            path.style.opacity = Math.max(0.3, stressLevel); 
        });

        if (stressAccumulator >= breakThreshold) {
            animateBreak(() => {
                currentSecElement.style.transform = `translate(0, 0)`;
                performSlide(currentSectionIndex + 1);
            });
        }
    }

    function animateBreak(callback) {
        isTransitioning = true;
        glassLayer.classList.add('shattered'); 
        setTimeout(() => { 
            isTransitioning = false; 
            if (callback) callback(); 
        }, 200);
    }

    function resetGlassVisuals() {
        glassLayer.classList.remove('shattered');
        glassLayer.classList.remove('stressed');
        crackVisual.style.opacity = 0;
        stressAccumulator = 0;
        backScrollAccumulator = 0;
        
        crackPaths.forEach(path => {
            path.style.strokeDashoffset = 400;
            path.style.opacity = 0;
        });
        
        if (sections[currentSectionIndex]) {
            sections[currentSectionIndex].style.transform = ''; 
        }
    }

    function updateLoop() {
        if (!isTransitioning) {
            stressAccumulator *= decay;
            if (stressAccumulator < 1) stressAccumulator = 0;
            backScrollAccumulator *= 0.85; 
            
            if (stressAccumulator > 0 && stressAccumulator < breakThreshold) {
                 const stressLevel = stressAccumulator / breakThreshold;
                 crackVisual.style.opacity = stressLevel;
                 crackPaths.forEach(path => {
                    path.style.strokeDashoffset = 400 - (400 * stressLevel);
                 });
            } else if (stressAccumulator === 0) {
                 if (crackVisual.style.opacity > 0) {
                     crackVisual.style.opacity = 0;
                     glassLayer.classList.remove('stressed');
                     if (sections[currentSectionIndex]) sections[currentSectionIndex].style.transform = ''; 
                 }
            }
        }
        requestAnimationFrame(updateLoop);
    }
    updateLoop();
});