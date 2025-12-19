/**
 * Реализация RSA на чистом JavaScript
 * Аналог RSA.go на Go
 */

class RSA {
    constructor() {
        // Та же строка символов, что и в Go-версии
        const charString = "#абвгдеёжзийклмнопрстуфхцчшщьыъэюя" +
            "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЬЫЪЭЮЯ" +
            " 0123456789" +
            "abcdefghijklmnopqrstuvwxyz" +
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
            `.,!?;:"'\`-–—()[]{}<>@#$%^&*+=/\\|~`;
        
        this.chars = Array.from(charString);
        this.keyPair = null;
        this.lastMessage = "";
    }

    // Генерация пары ключей
    generateKeyPair(pStr, qStr) {
        if (!pStr || !qStr) {
            throw new Error("Введите оба простых числа");
        }

        const p = BigInt(pStr);
        const q = BigInt(qStr);

        if (p <= 1n || q <= 1n) {
            throw new Error("p и q должны быть простыми числами > 1");
        }

        if (p === q) {
            throw new Error("p и q не должны быть равны");
        }

        if (!this.isProbablyPrime(p) || !this.isProbablyPrime(q)) {
            throw new Error("p и q должны быть простыми числами");
        }

        const n = p * q;
        const phi = (p - 1n) * (q - 1n);

        // Выбор публичной экспоненты (обычно 65537)
        let e = 65537n;
        if (e >= phi) {
            e = 3n;
        }

        // Проверка, что e и phi взаимно просты
        while (this.gcd(e, phi) !== 1n) {
            e += 2n;
            if (e >= phi) {
                throw new Error("Не удалось найти подходящую публичную экспоненту");
            }
        }

        // Вычисление приватной экспоненты (обратный элемент по модулю phi)
        const d = this.modInverse(e, phi);
        if (d === null) {
            throw new Error("Не удалось вычислить приватную экспоненту");
        }

        this.keyPair = {
            n: n,
            e: e,
            d: d
        };

        return this.keyPair;
    }

    // Проверка на простоту (упрощенная)
    isProbablyPrime(n) {
        if (n <= 1n) return false;
        if (n <= 3n) return true;
        if (n % 2n === 0n || n % 3n === 0n) return false;

        let i = 5n;
        while (i * i <= n) {
            if (n % i === 0n || n % (i + 2n) === 0n) {
                return false;
            }
            i += 6n;
        }
        return true;
    }

    // Наибольший общий делитель (алгоритм Евклида)
    gcd(a, b) {
        while (b !== 0n) {
            [a, b] = [b, a % b];
        }
        return a;
    }

    // Расширенный алгоритм Евклида для нахождения обратного элемента
    modInverse(a, m) {
        let [old_r, r] = [a, m];
        let [old_s, s] = [1n, 0n];
        let [old_t, t] = [0n, 1n];

        while (r !== 0n) {
            const quotient = old_r / r;
            [old_r, r] = [r, old_r - quotient * r];
            [old_s, s] = [s, old_s - quotient * s];
            [old_t, t] = [t, old_t - quotient * t];
        }

        if (old_r !== 1n) {
            return null; // Обратный элемент не существует
        }

        // Положительный результат по модулю m
        return (old_s % m + m) % m;
    }

    // Возведение в степень по модулю (бинарное возведение)
    modPow(base, exponent, modulus) {
        let result = 1n;
        base = base % modulus;
        
        while (exponent > 0n) {
            if (exponent % 2n === 1n) {
                result = (result * base) % modulus;
            }
            exponent = exponent / 2n;
            base = (base * base) % modulus;
        }
        
        return result;
    }

    // Шифрование сообщения
    encrypt(message) {
        if (!this.keyPair) {
            throw new Error("Сначала сгенерируйте ключи");
        }

        if (!message) {
            throw new Error("Введите сообщение для шифрования");
        }

        message = message.toLowerCase();
        const encryptedParts = [];

        for (const char of message) {
            const index = this.findCharIndex(char);
            const m = BigInt(index >= 0 ? index : 0);

            if (m >= this.keyPair.n) {
                throw new Error("Модуль n слишком мал. Увеличьте p и q");
            }

            const cipher = this.modPow(m, this.keyPair.e, this.keyPair.n);
            encryptedParts.push(cipher.toString());
        }

        this.lastMessage = encryptedParts.join(" ");
        return this.lastMessage;
    }

    // Дешифрование сообщения
    decrypt(cipherText) {
        if (!this.keyPair) {
            throw new Error("Сначала сгенерируйте ключи");
        }

        if (!cipherText) {
            throw new Error("Введите шифр для дешифрования");
        }

        const parts = cipherText.trim().split(/\s+/);
        let result = "";

        for (const part of parts) {
            let cipher;
            try {
                cipher = BigInt(part);
            } catch {
                result += "?";
                continue;
            }

            if (cipher >= this.keyPair.n || cipher < 0n) {
                result += "?";
                continue;
            }

            const m = this.modPow(cipher, this.keyPair.d, this.keyPair.n);
            const index = Number(m);

            if (index >= 0 && index < this.chars.length) {
                result += this.chars[index];
            } else {
                result += "?";
            }
        }

        return result;
    }

    // Поиск индекса символа
    findCharIndex(char) {
        return this.chars.indexOf(char);
    }

    // Генерация случайных простых чисел (упрощенная версия)
    generateRandomPrimes(bits = 8) {
        // Упрощенная генерация случайных чисел
        const min = 1n << BigInt(bits - 1);
        const max = (1n << BigInt(bits)) - 1n;
        
        let p, q;
        
        // Генерируем первое простое число
        do {
            p = this.randomBigInt(min, max);
        } while (!this.isProbablyPrime(p));
        
        // Генерируем второе простое число, отличное от первого
        do {
            q = this.randomBigInt(min, max);
        } while (!this.isProbablyPrime(q) || p === q);
        
        return {
            p: p.toString(),
            q: q.toString()
        };
    }

    // Генерация случайного BigInt в диапазоне
    randomBigInt(min, max) {
        const range = max - min + 1n;
        const bytes = Math.ceil(range.toString(2).length / 8);
        const array = new Uint8Array(bytes);
        crypto.getRandomValues(array);
        
        let result = 0n;
        for (let i = 0; i < bytes; i++) {
            result = (result << 8n) + BigInt(array[i]);
        }
        
        return min + (result % range);
    }

    // Получение публичного ключа
    getPublicKey() {
        if (!this.keyPair) {
            return "Ключи не сгенерированы";
        }
        return `n: ${this.keyPair.n.toString()}\ne: ${this.keyPair.e.toString()}`;
    }

    // Получение приватного ключа
    getPrivateKey() {
        if (!this.keyPair) {
            return "Ключи не сгенерированы";
        }
        return `d: ${this.keyPair.d.toString()}`;
    }
}

// Экспорт для использования в браузере
if (typeof window !== 'undefined') {
    window.RSA = RSA;
}

// Экспорт для Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RSA;
}