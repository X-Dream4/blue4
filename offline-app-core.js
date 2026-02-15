// 文件: js/offline-app-core.js (新)

// 全局变量，用于追踪在Offline App中当前选中的角色
let activeOfflineCharacterId = null;

/**
 * 渲染Offline App的角色选择列表。
 */
function renderOfflineCharacterList() {
    loadCharacters(); 
    const container = document.getElementById('offline-character-grid-container');
    container.innerHTML = '';
    
    if (!characters || characters.length === 0) {
        container.innerHTML = '<p style="text-align:center; opacity:0.7; grid-column: 1 / -1;">没有可用的角色。请先在Coze中创建角色。</p>';
        return;
    }

    characters.forEach(char => {
        const charEl = document.createElement('div');
        charEl.className = 'offline-char-capsule';
        charEl.dataset.id = char.id;
        const displayName = char.nickname || char.name;
        
        charEl.innerHTML = `
            <img src="${char.avatar || 'https://placehold.co/100x100/ffffff/89b0d6?text=?'}" alt="${displayName}">
            <span class="name">${displayName}</span>
        `;
        
        charEl.addEventListener('click', () => {
            activeOfflineCharacterId = char.id;
            document.getElementById('offline-hub-char-name').textContent = displayName;
            showScreen('offlineCharacterHub');
        });
        
        container.appendChild(charEl);
    });
}

// --- 【新增】Offline "IN" 聊天室核心逻辑 ---

// 追踪当前聊天模式，默认为 'auto-reply'
let currentOfflineChatMode = 'auto-reply';
let isOfflineChatInitialized = false;

/**
 * 初始化 "IN" 聊天室的所有事件监听器。只应执行一次。
 */
function initializeOfflineInChat() {
    if (isOfflineChatInitialized) return;

    const screen = document.getElementById('offline-in-chat-screen');
    const plusBtn = document.getElementById('offline-in-chat-plus-btn');
    const sendBtn = document.getElementById('offline-in-chat-send-btn');
    const input = document.getElementById('offline-in-chat-input');
    const optionsPanel = document.getElementById('offline-chat-options-panel');

    // “+” 按钮点击事件，切换选项面板可见性
    plusBtn.addEventListener('click', () => {
        screen.classList.toggle('options-visible');
    });

    // 发送按钮点击事件
    sendBtn.addEventListener('click', handleOfflineInChatSend);

    // 输入框回车发送
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            handleOfflineInChatSend();
        }
    });

    // 选项按钮点击事件委托
    optionsPanel.addEventListener('click', (event) => {
        const target = event.target.closest('.offline-chat-option-btn');
        if (!target) return;

        // 移除所有按钮的 active 状态
        optionsPanel.querySelectorAll('.offline-chat-option-btn').forEach(btn => btn.classList.remove('active'));
        
        // 为被点击的按钮添加 active 状态
        target.classList.add('active');

        // 更新当前聊天模式
        switch (target.id) {
            case 'offline-chat-opt-autoreply':
                currentOfflineChatMode = 'auto-reply';
                break;
            case 'offline-chat-opt-randominfo':
                currentOfflineChatMode = 'random-info';
                break;
            default:
                currentOfflineChatMode = 'placeholder'; // 其他未实现的功能
                break;
        }
    });

    isOfflineChatInitialized = true;
}

/**
 * 渲染并准备 "IN" 聊天室界面
 */
function renderOfflineInChatScreen() {
    const char = characters.find(c => c.id === activeOfflineCharacterId);
    if (!char) {
        showScreen('offlineCharacterList');
        return;
    }

    // 设置标题
    document.getElementById('offline-in-chat-title').textContent = char.nickname || char.name;

    // 清空聊天记录和输入框
    document.getElementById('offline-in-chat-messages').innerHTML = '';
    document.getElementById('offline-in-chat-input').value = '';

    // 重置UI状态
    document.getElementById('offline-in-chat-screen').classList.remove('options-visible');
    const optionsPanel = document.getElementById('offline-chat-options-panel');
    optionsPanel.querySelectorAll('.offline-chat-option-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('offline-chat-opt-autoreply').classList.add('active');
    currentOfflineChatMode = 'auto-reply';
}

/**
 * 处理离线聊天中的消息发送
 */
function handleOfflineInChatSend() {
    const input = document.getElementById('offline-in-chat-input');
    const userMessage = input.value.trim();

    if (!userMessage) return;

    // 1. 在界面上显示用户发送的消息
    addMessageToOfflineChat('user', userMessage);
    input.value = '';

    // 2. 根据当前模式，延迟后显示角色回复
    setTimeout(() => {
        switch (currentOfflineChatMode) {
            case 'auto-reply':
                findAndShowAutoReply(userMessage);
                break;
            case 'random-info':
                showRandomInfo();
                break;
            default:
                addMessageToOfflineChat('assistant', '（此功能暂未开放）');
                break;
        }
    }, 500 + Math.random() * 500); // 模拟思考延迟
}

/**
 * 查找并显示自动回复
 * @param {string} userMessage - 用户发送的消息
 */
function findAndShowAutoReply(userMessage) {
    const char = characters.find(c => c.id === activeOfflineCharacterId);
    if (!char || !char.autoReplies || char.autoReplies.length === 0) {
        addMessageToOfflineChat('assistant', '...');
        return;
    }
    
    // 遍历所有规则
    for (const rule of char.autoReplies) {
        // 遍历规则中的所有关键词
        for (const keyword of rule.keywords) {
            if (userMessage.toLowerCase().includes(keyword.toLowerCase())) {
                addMessageToOfflineChat('assistant', rule.reply);
                return; // 找到匹配项后立即返回
            }
        }
    }

    // 如果循环结束都没有找到匹配项
    addMessageToOfflineChat('assistant', '【自动回复】嗯？');
}


/**
 * 显示一条随机信息
 */
function showRandomInfo() {
    const char = characters.find(c => c.id === activeOfflineCharacterId);
    if (!char || !char.randomInfo || char.randomInfo.length === 0) {
        addMessageToOfflineChat('assistant', '（脑子里空空的，什么也没想...）');
        return;
    }

    // 随机选择一条信息
    const randomIndex = Math.floor(Math.random() * char.randomInfo.length);
    const randomItem = char.randomInfo[randomIndex];

    addMessageToOfflineChat('assistant', randomItem.content);
}

/**
 * 向离线聊天界面添加一条消息
 * @param {'user' | 'assistant'} role - 消息发送者角色
 * @param {string} content - 消息内容
 */
function addMessageToOfflineChat(role, content) {
    const messagesContainer = document.getElementById('offline-in-chat-messages');
    const char = characters.find(c => c.id === activeOfflineCharacterId);

    const userAvatar = (char && char.userPersonaForChar && char.userPersonaForChar.avatar) 
        ? char.userPersonaForChar.avatar 
        : 'https://placehold.co/40x40/a2b9d1/3c4f61?text=Me';
    const charAvatar = char.avatar || 'https://placehold.co/100x100/ffffff/89b0d6?text=?';

    const msgEl = document.createElement('div');
    msgEl.className = `message ${role}`;
    msgEl.innerHTML = `
        <img src="${role === 'user' ? userAvatar : charAvatar}" alt="avatar" class="avatar">
        <div class="bubble">${content.replace(/\n/g, '<br>')}</div>
    `;

    messagesContainer.appendChild(msgEl);
    messagesContainer.scrollTop = messagesContainer.scrollHeight; // 自动滚动到底部
}
