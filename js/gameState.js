// アプリの状態管理とローカルストレージ操作

const ANIMAL_DATA = [
    { id: 'lion', name: 'ライオン', image: 'assets/lion.png' },
    { id: 'rabbit', name: 'ウサギ', image: 'assets/rabbit.png' },
    // 今後追加可能
];

/**
 * 獲得した動物のID一覧をローカルストレージから取得します
 * @returns {Promise<string[]>} 動物IDの配列
 */
async function getCollectedAnimals() {
    return new Promise((resolve, reject) => {
        try {
            // ローディング状態を再現するための少しの遅延
            setTimeout(() => {
                const data = localStorage.getItem('collectedAnimals');
                if (data) {
                    resolve(JSON.parse(data));
                } else {
                    resolve([]);
                }
            }, 500);
        } catch (error) {
            console.error("ローカルストレージの読み込みに失敗しました:", error);
            reject(new Error("データの取得に失敗しました"));
        }
    });
}

/**
 * 新しい動物を獲得し、ローカルストレージに保存します
 * @param {string} animalId 獲得する動物のID
 * @returns {Promise<void>}
 */
async function addCollectedAnimal(animalId) {
    return new Promise((resolve, reject) => {
        try {
            const data = localStorage.getItem('collectedAnimals');
            let collections = data ? JSON.parse(data) : [];
            
            if (!collections.includes(animalId)) {
                collections.push(animalId);
                localStorage.setItem('collectedAnimals', JSON.stringify(collections));
            }
            resolve();
        } catch (error) {
            console.error("データの保存に失敗しました:", error);
            reject(new Error("セーブに失敗しました"));
        }
    });
}

/**
 * ランダムにまだ持っていない動物を獲得します
 * @param {string[]} currentCollection 現在持っている動物のID配列
 * @returns {Object|null} 獲得した動物のデータ。すべて持っている場合はnull
 */
function getRandomNewAnimal(currentCollection) {
    const availableAnimals = ANIMAL_DATA.filter(a => !currentCollection.includes(a.id));
    if (availableAnimals.length === 0) {
        return null; // 全て獲得済み
    }
    const randomIndex = Math.floor(Math.random() * availableAnimals.length);
    return availableAnimals[randomIndex];
}
