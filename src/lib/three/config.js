export const config = {
    // Увеличили длительность, чтобы полет был вальяжнее
    flightDuration: 6, 
    
    // Начинаем полет издалека
    textStartZ: -100,     
    
    // Расстояние между СЛОЯМИ (пачками фраз)
    textGap: 30,         
    
    orange: 0xff4800,  
    typingSpeed: 3,      
    
    liquidEntrySpeed: 0.25, 
};

const rawPhrases = [
    "Ушла эпоха DANO 🌟", 
    "Hedge Fund Aspirations",
    
    "AI Video Agency",
    "Сломана нога = Нет мотивации",
    
    "Основы статистики",
    "Везение - это закономерность",
    
    "Quantitative Trading",
    "Амбиции > Система",
    
    "Отношения как трейдинг",
    "Любить — это навык",
    
    "Reflection 17",
    "Community is key",
    
    "Risk Management",
    "Decision Making",
    "Product & Tech Lead",
    "Data Driven",
    "Junior Regret Optimizer"
];

// Финальная фраза (будет одна в центре)
export const phrases = [...rawPhrases, "MIKHAIL SHCHEGOLEV"];