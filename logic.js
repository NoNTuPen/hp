const memoryObjects = [
    {
        id: 1,
        text: "Красота",
        picture: "pictures/beauty.jpg"
    },
    {
        id: 2,
        text: "Доброта",
        picture: "pictures/kindness.jpg"
    },
    {
        id: 3,
        text: "Любовь",
        picture: "pictures/love.jpg"
    },
    {
        id: 4,
        text: "Юмор",
        picture: "pictures/fun.jpg"
    },
    {
        id: 5,
        text: "Забота",
        picture: "pictures/care.jpg"
    }
]

const container = document.querySelector(".container");
const dragAndDropZone = document.querySelector(".dr_a_dr_zone");
let draggedItem = null;
let currentIndex = 0;
let collectedCount = 0;
let currentDragElement = null;
let dragItemsContainer = null;
let dropZone = null;

function init() {
    showIntroText();
}

window.addEventListener('DOMContentLoaded', init);

function showIntroText() {
    const presentation = document.querySelector('.presentation');
    
    // Добавляем анимацию исчезновения через CSS класс
    setTimeout(() => {
        presentation.style.animation = 'slideOutUp 0.6s ease-in forwards';
        
        // После анимации скрываем элемент и запускаем следующий этап
        setTimeout(() => {
            presentation.style.display = 'none';
            startDragAndDropPhase();
        }, 600);
    }, 3000);
}

function createMemoryElement(iterationObject, className) {
    let memoryObject = document.createElement("div");
    let memoryPicture = document.createElement("img");
    let memoryWord = document.createElement("span");

    memoryPicture.src = iterationObject.picture;
    memoryWord.textContent = iterationObject.text;

    memoryObject.className = className;

    memoryObject.appendChild(memoryPicture);
    memoryObject.appendChild(memoryWord);

    memoryObject.setAttribute('draggable', 'true');

    memoryObject.dataset.id = iterationObject.id;
    memoryObject.dataset.type = 'memoryItem';

    memoryObject.addEventListener("dragstart", handleDragStart);
    memoryObject.addEventListener("dragend", handleDragEnd);

    return memoryObject;
}

function getRandomPosition(elementWidth, elementHeight) {
    const container = document.querySelector('.drag-items-container');
    const containerRect = container.getBoundingClientRect();
    
    // Проверяем, есть ли у контейнера размеры
    if (containerRect.width === 0 || containerRect.height === 0) {
        console.log('Контейнер еще не имеет размеров, используем дефолтные');
        return { x: 50, y: 50 };
    }
    
    // Рассчитываем безопасные границы
    const maxX = Math.max(0, containerRect.width - elementWidth - 20);
    const maxY = Math.max(0, containerRect.height - elementHeight - 20);
    const minX = 20;
    const minY = 20;
    
    // Если контейнер меньше элемента, возвращаем центр
    if (maxX <= minX || maxY <= minY) {
        return { 
            x: (containerRect.width / 2) - (elementWidth / 2), 
            y: (containerRect.height / 2) - (elementHeight / 2) 
        };
    }
    
    const randomX = Math.random() * (maxX - minX) + minX;
    const randomY = Math.random() * (maxY - minY) + minY;
    
    return { x: randomX, y: randomY };
}

function getRandomRotation() {
    return (Math.random() - 0.5) * 8;
}

function showNextDragElement() {
    // Проверяем, все ли элементы собраны
    if (currentIndex >= memoryObjects.length) {
        finishCollection();
        return;
    }
    
    const item = memoryObjects[currentIndex];
    currentDragElement = createMemoryElement(item, 'memory__object drag-item');
    
    // Очищаем контейнер перед добавлением нового элемента
    // (важно, чтобы не накапливались элементы)
    dragItemsContainer.innerHTML = '';
    
    dragItemsContainer.appendChild(currentDragElement);
    
    // Небольшая задержка, чтобы DOM обновился и мы могли получить размеры
    setTimeout(() => {
        const elementWidth = currentDragElement.offsetWidth;
        const elementHeight = currentDragElement.offsetHeight;
        
        const position = getRandomPosition(elementWidth, elementHeight);
        const rotation = getRandomRotation();
        
        currentDragElement.style.position = 'absolute';
        currentDragElement.style.left = position.x + 'px';
        currentDragElement.style.top = position.y + 'px';
        currentDragElement.style.setProperty('--rotation', rotation + 'deg');
        
        currentDragElement.style.opacity = '0';
        currentDragElement.style.transform = `rotate(${rotation}deg) scale(0.8)`;
        
        // Анимация появления
        setTimeout(() => {
            currentDragElement.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            currentDragElement.style.opacity = '1';
            currentDragElement.style.transform = `rotate(${rotation}deg) scale(1)`;
        }, 50);
    }, 10);
}

function startDragAndDropPhase() {
    dragItemsContainer = document.querySelector('.drag-items-container');
    dropZone = document.querySelector('.dr_a_dr_zone');
    
    // Проверяем, что контейнеры существуют
    if (!dragItemsContainer) {
        console.error('Контейнер .drag-items-container не найден!');
        return;
    }
    
    if (!dropZone) {
        console.error('Зона .dr_a_dr_zone не найдена!');
        return;
    }
    
    setupDropZone();
    showNextDragElement();
}

function handleDragStart(event) {
    draggedItem = this;
    
    if (event.dataTransfer) {
        event.dataTransfer.setData('text/plain', this.dataset.id);
        event.dataTransfer.effectAllowed = 'move';
    }
    
    this.style.opacity = '0.5';
    this.classList.add('dragging');
}

function handleDragEnd(event) {
    this.style.opacity = '';
    this.classList.remove('dragging');
    draggedItem = null;
}

function setupDropZone() {
    dropZone.addEventListener('dragover', function(event) {
        event.preventDefault();
        this.classList.add('drag-over');
    });
    
    dropZone.addEventListener('dragleave', function(event) {
        this.classList.remove('drag-over');
    });
    
    dropZone.addEventListener('drop', handleDrop);
}

function acceptDragElement(element) {
    // Клонируем элемент для зоны сброса
    const clonedElement = element.cloneNode(true);
    clonedElement.style.position = 'relative'; // Меняем на relative, чтобы элементы располагались друг за другом
    clonedElement.style.margin = '20px auto';
    clonedElement.style.left = 'auto';
    clonedElement.style.top = 'auto';
    clonedElement.style.transform = 'none';
    clonedElement.removeAttribute('draggable');
    clonedElement.style.cursor = 'default';
    
    // Удаляем обработчики у клона
    clonedElement.removeEventListener('dragstart', handleDragStart);
    clonedElement.removeEventListener('dragend', handleDragEnd);
    
    // Добавляем в зону сброса
    dropZone.appendChild(clonedElement);
    
    // Удаляем оригинал
    element.remove();
    
    // Увеличиваем счетчики
    collectedCount++;
    currentIndex++;
    currentDragElement = null;
    
    // Показываем следующий элемент
    showNextDragElement();
}

function handleDrop(event) {
    event.preventDefault();
    dropZone.classList.remove('drag-over');
    
    const draggedId = event.dataTransfer.getData('text/plain');
    const draggedElement = document.querySelector(`[data-id="${draggedId}"]`);
    
    // Проверяем, что перетаскиваемый элемент существует и является текущим
    if (draggedElement && draggedElement === currentDragElement) {
        acceptDragElement(draggedElement);
    } else {
        showErrorMessage();
        // Восстанавливаем внешний вид элемента, если он существует
        if (draggedElement) {
            draggedElement.style.opacity = '1';
            draggedElement.classList.remove('dragging');
        }
    }
}

function showErrorMessage() {
    const errorMsg = document.createElement('div');
    errorMsg.className = 'error-message';
    errorMsg.textContent = 'Сначала перетяни текущий элемент!';
    
    document.body.appendChild(errorMsg);
    
    setTimeout(() => {
        errorMsg.remove();
    }, 2000);
}

function finishCollection() {
    // Небольшая задержка перед показом финального сообщения
    setTimeout(() => {
        showFinalMessage();
    }, 500);
}

function showFinalMessage() {
    // Скрываем зону перетаскивания
    if (dragItemsContainer) {
        dragItemsContainer.style.display = 'none';
    }
    
    const finalMessage = document.createElement('div');
    finalMessage.className = 'final-message';
    finalMessage.innerHTML = 'Всё хорошее может содержаться в одном человеке.<br>С днем рождения! 🎉';
    
    container.appendChild(finalMessage);
    
    // Анимация появления
    setTimeout(() => {
        finalMessage.style.opacity = '0';
        finalMessage.style.transform = 'scale(0.8)';
        finalMessage.style.transition = 'all 0.5s ease-out';
        
        setTimeout(() => {
            finalMessage.style.opacity = '1';
            finalMessage.style.transform = 'scale(1)';
        }, 10);
    }, 10);
}