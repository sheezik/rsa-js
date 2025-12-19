/**
 * Логика веб-интерфейса для RSA
 */

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация RSA
    const rsa = new RSA();
    
    // Элементы интерфейса
    const elements = {
        // Вкладки
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        
        // Поля ввода
        pInput: document.getElementById('p-input'),
        qInput: document.getElementById('q-input'),
        messageInput: document.getElementById('message-input'),
        
        // Кнопки
        genPrimesBtn: document.getElementById('gen-primes-btn'),
        genKeysBtn: document.getElementById('gen-keys-btn'),
        encryptBtn: document.getElementById('encrypt-btn'),
        decryptBtn: document.getElementById('decrypt-btn'),
        clearBtn: document.getElementById('clear-btn'),
        showKeysBtn: document.getElementById('show-keys-btn'),
        copyPublicBtn: document.getElementById('copy-public-btn'),
        copyPrivateBtn: document.getElementById('copy-private-btn'),
        
        // Вывод
        publicKeyOutput: document.getElementById('public-key-output'),
        privateKeyOutput: document.getElementById('private-key-output'),
        charsCount: document.getElementById('chars-count'),
        
        // Уведомления
        notification: document.getElementById('notification')
    };
    
    // Инициализация
    function init() {
        // Показать количество символов в алфавите
        elements.charsCount.textContent = rsa.chars.length;
        
        // Установка обработчиков событий
        setupEventListeners();
        
        // Показать начальные ключи
        updateKeyDisplay();
        
        // Уведомление о загрузке
        showNotification('RSA система готова к работе!', 'success');
    }
    
    // Настройка обработчиков событий
    function setupEventListeners() {
        // Переключение вкладок
        elements.tabButtons.forEach(button => {
            button.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                
                // Удалить активный класс у всех кнопок
                elements.tabButtons.forEach(btn => btn.classList.remove('active'));
                // Добавить активный класс текущей кнопке
                this.classList.add('active');
                
                // Скрыть все вкладки
                elements.tabPanes.forEach(pane => pane.classList.remove('active'));
                // Показать выбранную вкладку
                document.getElementById(tabId).classList.add('active');
            });
        });
        
        // Генерация случайных простых чисел
        elements.genPrimesBtn.addEventListener('click', function() {
            try {
                const primes = rsa.generateRandomPrimes(8);
                elements.pInput.value = primes.p;
                elements.qInput.value = primes.q;
                showNotification(`Сгенерированы простые числа: p=${primes.p}, q=${primes.q}`, 'info');
            } catch (error) {
                showNotification(`Ошибка: ${error.message}`, 'error');
            }
        });
        
        // Генерация ключей
        elements.genKeysBtn.addEventListener('click', function() {
            try {
                rsa.generateKeyPair(elements.pInput.value, elements.qInput.value);
                updateKeyDisplay();
                showNotification('Ключи успешно сгенерированы!', 'success');
            } catch (error) {
                showNotification(`Ошибка: ${error.message}`, 'error');
            }
        });
        
        // Шифрование
        elements.encryptBtn.addEventListener('click', function() {
            try {
                const encrypted = rsa.encrypt(elements.messageInput.value);
                elements.messageInput.value = encrypted;
                showNotification('Сообщение успешно зашифровано!', 'success');
            } catch (error) {
                showNotification(`Ошибка шифрования: ${error.message}`, 'error');
            }
        });
        
        // Дешифрование
        elements.decryptBtn.addEventListener('click', function() {
            try {
                const decrypted = rsa.decrypt(elements.messageInput.value);
                elements.messageInput.value = decrypted;
                showNotification('Сообщение успешно расшифровано!', 'success');
            } catch (error) {
                showNotification(`Ошибка дешифрования: ${error.message}`, 'error');
            }
        });
        
        // Очистка текста
        elements.clearBtn.addEventListener('click', function() {
            elements.messageInput.value = '';
            showNotification('Текст очищен', 'info');
        });
        
        // Показать ключи
        elements.showKeysBtn.addEventListener('click', function() {
            updateKeyDisplay();
            showNotification('Ключи обновлены', 'info');
        });
        
        // Копирование публичного ключа
        elements.copyPublicBtn.addEventListener('click', function() {
            copyToClipboard(rsa.getPublicKey());
            showNotification('Публичный ключ скопирован в буфер обмена', 'success');
        });
        
        // Копирование приватного ключа
        elements.copyPrivateBtn.addEventListener('click', function() {
            copyToClipboard(rsa.getPrivateKey());
            showNotification('Приватный ключ скопирован в буфер обмена', 'success');
        });
        
        // Автоматическая генерация ключей при заполнении p и q
        elements.pInput.addEventListener('change', autoGenerateKeys);
        elements.qInput.addEventListener('change', autoGenerateKeys);
    }
    
    // Автоматическая генерация ключей при заполнении обоих полей
    function autoGenerateKeys() {
        if (elements.pInput.value && elements.qInput.value) {
            try {
                rsa.generateKeyPair(elements.pInput.value, elements.qInput.value);
                updateKeyDisplay();
            } catch (error) {
                // Игнорируем ошибки при автоматической генерации
            }
        }
    }
    
    // Обновление отображения ключей
    function updateKeyDisplay() {
        elements.publicKeyOutput.textContent = rsa.getPublicKey();
        elements.privateKeyOutput.textContent = rsa.getPrivateKey();
    }
    
    // Копирование текста в буфер обмена
    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).catch(err => {
            // Резервный метод для старых браузеров
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        });
    }
    
    // Показать уведомление
    function showNotification(message, type = 'info') {
        const notification = elements.notification;
        
        // Установить цвет в зависимости от типа
        let borderColor = '#4cc9f0'; // синий по умолчанию
        let icon = 'ℹ️';
        
        switch(type) {
            case 'success':
                borderColor = '#2a9d8f';
                icon = '✅';
                break;
            case 'error':
                borderColor = '#e76f51';
                icon = '❌';
                break;
            case 'warning':
                borderColor = '#e9c46a';
                icon = '⚠️';
                break;
            case 'info':
            default:
                borderColor = '#4cc9f0';
                icon = 'ℹ️';
        }
        
        notification.innerHTML = `${icon} ${message}`;
        notification.style.borderLeftColor = borderColor;
        notification.classList.add('show');
        
        // Автоматическое скрытие через 3 секунды
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Пример использования для тестирования
    function runExample() {
        console.log('RSA система инициализирована');
        console.log(`Алфавит содержит ${rsa.chars.length} символов`);
        
        // Пример генерации тестовых ключей
        setTimeout(() => {
            try {
                const primes = rsa.generateRandomPrimes(8);
                elements.pInput.value = primes.p;
                elements.qInput.value = primes.q;
                
                rsa.generateKeyPair(primes.p, primes.q);
                updateKeyDisplay();
                
                console.log('Тестовые ключи сгенерированы');
                console.log('Публичный ключ:', rsa.getPublicKey());
                console.log('Приватный ключ:', rsa.getPrivateKey());
                
                // Тестовое сообщение
                const testMessage = "Привет, RSA! Hello, World! 123";
                console.log('Тестовое сообщение:', testMessage);
                
                // Шифрование
                const encrypted = rsa.encrypt(testMessage);
                console.log('Зашифрованное:', encrypted);
                
                // Дешифрование
                const decrypted = rsa.decrypt(encrypted);
                console.log('Расшифрованное:', decrypted);
                
            } catch (error) {
                console.error('Ошибка в примере:', error);
            }
        }, 1000);
    }
    
    // Запуск инициализации
    init();
    
    // Запуск примера (можно закомментировать)
    // runExample();
});