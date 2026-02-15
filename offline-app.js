// 文件: js/offline-app.js (新 - 初始化器)

/**
 * 初始化Offline App的所有功能, 为Hub中的按钮绑定事件
 */
function initializeOfflineApp() {
    // 【新增】初始化 "IN" 聊天室的功能，确保事件只绑定一次
    initializeOfflineInChat();
    
    // 自动回复
    document.getElementById('hub-btn-1').addEventListener('click', () => {
        renderAutoReplyScreen();
        showScreen('offlineFeature1');
    });

    // 离线语录 (功能待定)
    document.getElementById('hub-btn-2').addEventListener('click', () => {
        showScreen('offlineFeature2');
    });
    
    // 随机信息
    document.getElementById('hub-btn-3').addEventListener('click', () => {
        renderRandomInfoScreen();
        showScreen('offlineFeature3');
    });

    // 笑话合集 (功能待定)
    document.getElementById('hub-btn-4').addEventListener('click', () => {
        showScreen('offlineFeature4');
    });

    // 【已修改】IN 按钮点击后，渲染并显示离线聊天室
    document.getElementById('hub-btn-5').addEventListener('click', () => {
        renderOfflineInChatScreen();
        showScreen('offlineInChat');
    });
}

