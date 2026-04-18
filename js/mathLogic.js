// 問題の生成ロジック（単一責任の原則）

/**
 * 指定された範囲のランダムな整数を生成します
 * @param {number} min 最小値
 * @param {number} max 最大値
 * @returns {number} ランダムな整数
 */
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * ダミーの選択肢（不正解）を生成してシャッフルします
 * @param {number} correctAnswer 正解の値
 * @param {boolean} isDecimal 小数かどうか
 * @returns {number[]} 4つの選択肢（正解含む）の配列
 */
function generateChoices(correctAnswer, isDecimal = false) {
    const choices = new Set([correctAnswer]);
    
    while (choices.size < 4) {
        let diff = getRandomInt(1, 5) * (Math.random() < 0.5 ? 1 : -1);
        if (isDecimal) {
            diff = diff / 10;
        }
        let wrongAnswer = correctAnswer + diff;
        
        if (isDecimal) {
            wrongAnswer = Math.round(wrongAnswer * 10) / 10;
        }
        
        if (wrongAnswer >= 0 && !choices.has(wrongAnswer)) {
            choices.add(wrongAnswer);
        }
    }
    
    // Setを配列にしてシャッフル
    return Array.from(choices).sort(() => Math.random() - 0.5);
}

/**
 * 算数の問題をランダムに生成します
 * @returns {Object} 問題のオブジェクト（question, answer, choices）
 */
function generateMathProblem() {
    try {
        const types = ['add', 'sub', 'mul', 'div', 'decimal_add', 'decimal_sub', 'word'];
        const type = types[getRandomInt(0, types.length - 1)];
        // テスト用（特定のタイプを出やすくする場合）
        // const type = 'word'; 
        
        let question = '';
        let answer = 0;
        let choices = [];
        let isDecimal = false;

        switch (type) {
            case 'add':
                const aAdd = getRandomInt(10, 99);
                const bAdd = getRandomInt(10, 99);
                question = `${aAdd} + ${bAdd} = ?`;
                answer = aAdd + bAdd;
                break;
            case 'sub':
                const aSub = getRandomInt(20, 99);
                const bSub = getRandomInt(10, aSub); // マイナスにならないように
                question = `${aSub} - ${bSub} = ?`;
                answer = aSub - bSub;
                break;
            case 'mul':
                const aMul = getRandomInt(2, 9);
                const bMul = getRandomInt(2, 9);
                question = `${aMul} × ${bMul} = ?`;
                answer = aMul * bMul;
                break;
            case 'div':
                const bDiv = getRandomInt(2, 9);
                const answerDiv = getRandomInt(2, 9);
                const aDiv = bDiv * answerDiv; // 割り切れるように
                question = `${aDiv} ÷ ${bDiv} = ?`;
                answer = answerDiv;
                break;
            case 'decimal_add':
                const aDecAdd = getRandomInt(1, 99) / 10;
                const bDecAdd = getRandomInt(1, 99) / 10;
                question = `${aDecAdd.toFixed(1)} + ${bDecAdd.toFixed(1)} = ?`;
                answer = Math.round((aDecAdd + bDecAdd) * 10) / 10;
                isDecimal = true;
                break;
            case 'decimal_sub':
                const aDecSub = getRandomInt(20, 99) / 10;
                const bDecSub = getRandomInt(1, Math.round(aDecSub * 10)) / 10;
                question = `${aDecSub.toFixed(1)} - ${bDecSub.toFixed(1)} = ?`;
                answer = Math.round((aDecSub - bDecSub) * 10) / 10;
                isDecimal = true;
                break;
            case 'word':
                return generateWordProblem();
            default:
                throw new Error("未知の問題タイプです");
        }

        choices = generateChoices(answer, isDecimal);
        
        return {
            type,
            question,
            answer,
            choices,
            isDecimal
        };
    } catch (error) {
        console.error("問題生成時にエラーが発生しました:", error);
        // エラー時は簡単なフォールバック問題を返す
        return {
            type: 'fallback',
            question: "1 + 1 = ?",
            answer: 2,
            choices: [1, 2, 3, 4],
            isDecimal: false
        };
    }
}

/**
 * 文章題を生成します
 * @returns {Object} 問題のオブジェクト
 */
function generateWordProblem() {
    const templates = [
        {
            text: "リンゴが {a} 個あります。友達から {b} 個もらいました。全部で何個ですか？",
            calc: (a, b) => a + b,
            minA: 5, maxA: 20, minB: 5, maxB: 20
        },
        {
            text: "公園にハトが {a} 羽いました。そこから {b} 羽飛んでいきました。残りは何羽ですか？",
            calc: (a, b) => a - b,
            minA: 15, maxA: 30, minB: 5, maxB: 14
        },
        {
            text: "1箱にケーキが {a} 個入っています。{b} 箱買うと全部で何個ですか？",
            calc: (a, b) => a * b,
            minA: 3, maxA: 8, minB: 2, maxB: 9
        },
        {
            text: "アメが {a} 個あります。{b} 人で同じ数ずつ分けると、1人何個になりますか？",
            calc: (a, b) => a / b,
            minA: 10, maxA: 50, minB: 2, maxB: 9, isDiv: true
        },
        {
            text: "{a} Lのジュースと {b} Lのジュースを合わせると、何Lになりますか？",
            calc: (a, b) => Math.round((a + b) * 10) / 10,
            minA: 1, maxA: 5, minB: 1, maxB: 5, isDecimal: true
        }
    ];

    const template = templates[getRandomInt(0, templates.length - 1)];
    
    let a, b;
    if (template.isDiv) {
        b = getRandomInt(template.minB, template.maxB);
        const ans = getRandomInt(2, 9);
        a = b * ans; // 割り切れるように
    } else if (template.isDecimal) {
        a = getRandomInt(template.minA * 10, template.maxA * 10) / 10;
        b = getRandomInt(template.minB * 10, template.maxB * 10) / 10;
    } else {
        a = getRandomInt(template.minA, template.maxA);
        b = getRandomInt(template.minB, template.maxB);
    }

    const questionText = template.text.replace('{a}', template.isDecimal ? a.toFixed(1) : a).replace('{b}', template.isDecimal ? b.toFixed(1) : b);
    const answer = template.calc(a, b);
    const choices = generateChoices(answer, template.isDecimal);

    return {
        type: 'word',
        question: questionText,
        answer,
        choices,
        isDecimal: template.isDecimal || false
    };
}
