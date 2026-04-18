// グローバルに読み込まれた関数を使用するためimportは不要です。

// DOM要素
const screens = {
    menu: document.getElementById('screen-menu'),
    play: document.getElementById('screen-play'),
    result: document.getElementById('screen-result'),
    collection: document.getElementById('screen-collection')
};

const UI = {
    score: document.getElementById('score'),
    questionContainer: document.getElementById('question-container'),
    choicesContainer: document.getElementById('choices-container'),
    feedback: document.getElementById('feedback'),
    rewardContainer: document.getElementById('reward-container'),
    rewardImage: document.getElementById('reward-image'),
    rewardName: document.getElementById('reward-name'),
    collectionStateContainer: document.getElementById('collection-state-container'),
    collectionGrid: document.getElementById('collection-grid')
};

// ゲーム状態
let currentScore = 0;
const GOAL_SCORE = 5;
let currentProblem = null;
let isAnimating = false;

// 初期化・イベントリスナー設定
function init() {
    document.getElementById('btn-start').addEventListener('click', startGame);
    document.getElementById('btn-collection').addEventListener('click', showCollection);
    document.getElementById('btn-back-to-menu').addEventListener('click', () => changeScreen('menu'));
    document.getElementById('btn-back-to-menu-from-collection').addEventListener('click', () => changeScreen('menu'));
}

// 画面切り替え
function changeScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// ゲーム開始
function startGame() {
    currentScore = 0;
    UI.score.textContent = currentScore;
    changeScreen('play');
    nextProblem();
}

// 次の問題を表示
function nextProblem() {
    isAnimating = false;
    currentProblem = generateMathProblem();
    
    // 問題テキストの表示設定
    if (currentProblem.type === 'word') {
        UI.questionContainer.className = 'question-text word-question';
    } else {
        UI.questionContainer.className = 'question-text';
    }
    UI.questionContainer.textContent = currentProblem.question;

    // 選択肢の描画
    UI.choicesContainer.innerHTML = '';
    currentProblem.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice;
        btn.onclick = () => handleChoice(choice);
        UI.choicesContainer.appendChild(btn);
    });
}

// 解答の処理
function handleChoice(selectedAnswer) {
    if (isAnimating) return;
    isAnimating = true;

    const isCorrect = selectedAnswer === currentProblem.answer;

    // フィードバックアニメーション
    UI.feedback.textContent = isCorrect ? '⭕️' : '❌';
    UI.feedback.className = `feedback ${isCorrect ? 'correct' : 'wrong'}`;
    
    // アニメーションのリセットと再実行のためのハック
    void UI.feedback.offsetWidth; 

    if (isCorrect) {
        currentScore++;
        UI.score.textContent = currentScore;
        
        setTimeout(() => {
            if (currentScore >= GOAL_SCORE) {
                showResult();
            } else {
                nextProblem();
            }
        }, 1000);
    } else {
        // 不正解の場合は少し待ってから再度選べるようにする
        setTimeout(() => {
            UI.feedback.className = 'feedback'; // アニメーション解除
            isAnimating = false;
        }, 800);
    }
}

// 結果画面の表示
async function showResult() {
    changeScreen('result');
    UI.rewardContainer.style.display = 'none'; // 一旦隠す
    
    try {
        const collections = await getCollectedAnimals();
        const newAnimal = getRandomNewAnimal(collections);
        
        if (newAnimal) {
            await addCollectedAnimal(newAnimal.id);
            UI.rewardImage.src = newAnimal.image;
            UI.rewardName.textContent = newAnimal.name;
            UI.rewardContainer.style.display = 'block';
        } else {
            // すべて集め終わっている場合
            UI.rewardContainer.innerHTML = '<p>すべてのどうぶつを あつめたよ！<br>すごいね！</p>';
            UI.rewardContainer.style.display = 'block';
        }
    } catch (error) {
        console.error("結果画面でのエラー:", error);
        UI.rewardContainer.innerHTML = '<p style="color:red">エラーがおきました。</p>';
        UI.rewardContainer.style.display = 'block';
    }
}

// 図鑑画面の表示
async function showCollection() {
    changeScreen('collection');
    UI.collectionGrid.innerHTML = '';
    
    // ローディング表示
    UI.collectionStateContainer.innerHTML = `
        <div class="state-message">
            <div class="loading-spinner"></div>
            <p>よみこみ中...</p>
        </div>
    `;

    try {
        const collections = await getCollectedAnimals();
        
        // ローディング表示を消す
        UI.collectionStateContainer.innerHTML = '';

        if (collections.length === 0) {
            // 空のときの表示
            UI.collectionStateContainer.innerHTML = `
                <div class="state-message">
                    <p>まだ どうぶつが いないよ。<br>ゲームをクリアして あつめよう！</p>
                </div>
            `;
            return;
        }

        // 獲得した動物を描画
        collections.forEach(animalId => {
            const animal = ANIMAL_DATA.find(a => a.id === animalId);
            if (animal) {
                const item = document.createElement('div');
                item.className = 'collection-item';
                item.innerHTML = `
                    <img src="${animal.image}" alt="${animal.name}">
                    <p>${animal.name}</p>
                `;
                UI.collectionGrid.appendChild(item);
            }
        });

    } catch (error) {
        console.error("図鑑の読み込みエラー:", error);
        // エラー時の表示
        UI.collectionStateContainer.innerHTML = `
            <div class="state-message">
                <p style="color:var(--error-color)">
                    データのよみこみに しっぱいしました。<br>
                    もういちど やりなおしてね。
                </p>
            </div>
        `;
    }
}

// アプリの起動
document.addEventListener('DOMContentLoaded', init);
