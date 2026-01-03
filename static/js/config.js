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

// "The Best Of" - сокращенный список для короткого и насыщенного полета
// Мы будем показывать их по 2 штуки в ряд, так что порядок важен
const rawPhrases = [
    "Ушла эпоха DANO 🌟", 
    "Johnny Corp: 3 года",
    
    "MVP - это исследование",
    "Сломана нога = Нет мотивации",
    
    "Основы статистики",
    "Везение - это закономерность",
    
    "Страх осуждения",
    "Амбиции > Система",
    
    "Отношения как трейдинг",
    "Любить — это навык",
    
    "Reflection 17",
    "Community is key",
    
    "Risk Management",
    "Decision Making",
    "Junior Regret Optimizer",
    "Data Driven",
    "Johnny ~(˘▾˘~)"
];

// Финальная фраза (будет одна в центре)
export const phrases = [...rawPhrases, "MATVEY ROTTE"];