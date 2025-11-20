// ============================================
// ChatSystem.js - Complete Chat Implementation
// ============================================
class ChatSystem {
    constructor() {
        this.currentChatUser = null;
        this.chatRefreshInterval = null;
        this.init();
    }

    init() {
        // No additional setup needed - handled by index.php
    }

    // Render chat list (friends to chat with)
    async renderChatList() {
        const container = document.getElementById('chatMainContainer');
        if (!container) return;

        container.innerHTML = `
            <div style="padding: 20px;">
                <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 25px;">
                    <div style="font-size: 40px;">💬</div>
                    <div>
                        <h2 style="color: var(--text-primary); margin: 0;">Messages</h2>
                        <p style="color: var(--text-secondary); margin: 5px 0 0 0;">Chat with your friends</p>
                    </div>
                </div>

                <div style="display: flex; gap: 15px; margin-bottom: 25px;">
                    <button onclick="window.chatSystem.renderChatList()" 
                        style="flex: 1; padding: 12px; background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; border-radius: 12px; font-weight: 600; cursor: pointer;">
                        <i class="fa-solid fa-users"></i> Friends
                    </button>
                    <button onclick="window.chatSystem.openAIChat()" 
                        style="flex: 1; padding: 12px; background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; border: none; border-radius: 12px; font-weight: 600; cursor: pointer;">
                        <i class="fa-solid fa-robot"></i> AI Assistant
                    </button>
                </div>

                <div id="chatListContent">
                    <div style="text-align: center; padding: 40px;">
                        <div class="spinner" style="width: 40px; height: 40px; border: 4px solid #f0f0f0; border-top: 4px solid #d946ef; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 15px;"></div>
                        <p style="color: var(--text-secondary);">Loading chats...</p>
                    </div>
                </div>
            </div>
        `;

        await this.loadChatList();
    }

    async loadChatList() {
        try {
            const response = await fetch('get_friends.php');
            const result = await response.json();

            const contentDiv = document.getElementById('chatListContent');
            if (!contentDiv) return;

            if (result.success && result.friends && result.friends.length > 0) {
                contentDiv.innerHTML = result.friends.map(friend => `
                    <div class="chat-list-item" onclick="window.chatSystem.openChatWith(${friend.user_id}, '${friend.username}')" 
                        style="display: flex; align-items: center; gap: 15px; padding: 20px; background: var(--bg-card-hover); border-radius: 15px; border: 2px solid var(--border-color); margin-bottom: 15px; cursor: pointer; transition: all 0.3s;">
                        <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #d946ef, #ec4899); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; color: white; font-weight: 700; flex-shrink: 0;">
                            ${friend.username.charAt(0).toUpperCase()}
                        </div>
                        <div style="flex: 1;">
                            <h4 style="color: var(--text-primary); margin: 0 0 5px 0;">${friend.username}</h4>
                            <p style="color: var(--text-secondary); margin: 0; font-size: 0.9em;">Click to start chatting</p>
                        </div>
                        <i class="fa-solid fa-chevron-right" style="color: var(--text-secondary);"></i>
                    </div>
                `).join('');

                // Add hover effects
                document.querySelectorAll('.chat-list-item').forEach(item => {
                    item.addEventListener('mouseenter', () => {
                        item.style.transform = 'translateX(5px)';
                        item.style.borderColor = '#d946ef';
                    });
                    item.addEventListener('mouseleave', () => {
                        item.style.transform = 'translateX(0)';
                        item.style.borderColor = 'var(--border-color)';
                    });
                });
            } else {
                contentDiv.innerHTML = `
                    <div style="text-align: center; padding: 60px 20px;">
                        <div style="font-size: 80px; margin-bottom: 20px;">👥</div>
                        <h3 style="color: var(--text-primary); margin-bottom: 10px;">No Friends Yet</h3>
                        <p style="color: var(--text-secondary); margin-bottom: 25px;">Add friends to start chatting!</p>
                        <button onclick="document.querySelector('.btnSection input:nth-child(6)').click()" 
                            style="padding: 12px 24px; background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; border-radius: 12px; cursor: pointer; font-weight: 600;">
                            <i class="fa-solid fa-user-plus"></i> Add Friends
                        </button>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error loading chat list:', error);
            const contentDiv = document.getElementById('chatListContent');
            if (contentDiv) {
                contentDiv.innerHTML = `
                    <div style="text-align: center; padding: 40px;">
                        <div style="font-size: 60px; margin-bottom: 15px;">❌</div>
                        <p style="color: var(--text-secondary);">Failed to load chats</p>
                    </div>
                `;
            }
        }
    }

    // Open chat with a specific friend
    openChatWith(friendId, friendName) {
        this.currentChatUser = { id: friendId, name: friendName };
        this.renderChatInterface();
        this.loadMessages(friendId);
        this.startAutoRefresh(friendId);
    }

    // Open AI chat
    openAIChat() {
    const container = document.getElementById('chatMainContainer');
    if (!container) return;

    container.innerHTML = `
        <div style="padding: 20px; text-align: center;">
            <div style="font-size: 80px; margin-bottom: 20px;">🤖</div>
            <h2 style="color: var(--text-primary); margin-bottom: 15px;">AI Assistant</h2>
            <div style="background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 197, 253, 0.1)); padding: 40px; border-radius: 20px; border: 2px solid #3b82f6; max-width: 600px; margin: 0 auto;">
                <div style="font-size: 60px; margin-bottom: 20px;">🚀</div>
                <h3 style="color: #3b82f6; margin-bottom: 15px;">Coming Soon!</h3>
                <p style="color: var(--text-secondary); font-size: 1.1em; line-height: 1.8; margin-bottom: 20px;">
                    We're building an intelligent AI assistant to help you analyze your wellness journey, 
                    provide personalized insights, and answer your health-related questions.
                </p>
                <div style="background: rgba(59, 130, 246, 0.1); padding: 20px; border-radius: 15px; text-align: left;">
                    <h4 style="color: var(--text-primary); margin-bottom: 15px;">✨ Upcoming Features:</h4>
                    <ul style="color: var(--text-secondary); line-height: 2;">
                        <li>💬 Natural conversation about your wellness data</li>
                        <li>📊 Intelligent pattern recognition and insights</li>
                        <li>🎯 Personalized health recommendations</li>
                        <li>📈 Predictive analytics for mood and wellness</li>
                        <li>🔔 Proactive wellness tips and reminders</li>
                    </ul>
                </div>
                <button onclick="window.chatSystem.renderChatList()" 
                    style="margin-top: 25px; padding: 12px 30px; background: linear-gradient(135deg, #d946ef, #ec4899); color: white; border: none; border-radius: 12px; cursor: pointer; font-weight: 600; font-size: 1em;">
                    <i class="fa-solid fa-arrow-left"></i> Back to Messages
                </button>
            </div>
        </div>
    `;
}

    renderChatInterface() {
        const container = document.getElementById('chatMainContainer');
        if (!container) return;

        const isAI = this.currentChatUser.id === 0;

        container.innerHTML = `
            <div class="chat-interface">
                <div class="chat-header">
                    <button class="back-btn" onclick="window.chatSystem.renderChatList()">
                        <i class="fa-solid fa-arrow-left"></i>
                    </button>
                    <div class="chat-header-info">
                        <div class="chat-avatar">${isAI ? '🤖' : this.currentChatUser.name.charAt(0).toUpperCase()}</div>
                        <div>
                            <h3>${this.currentChatUser.name}</h3>
                            <p>${isAI ? 'Your AI Wellness Assistant' : 'Friend'}</p>
                        </div>
                    </div>
                </div>
                
                <div class="chat-messages" id="chatMessagesContainer">
                    <div style="text-align: center; padding: 40px;">
                        <div class="spinner" style="width: 40px; height: 40px; border: 4px solid #f0f0f0; border-top: 4px solid #d946ef; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 15px;"></div>
                        <p style="color: var(--text-secondary);">Loading messages...</p>
                    </div>
                </div>
                
                <div class="chat-input-area">
                    <textarea id="chatInput" placeholder="Type your message..." rows="1"></textarea>
                    <button class="send-btn" onclick="window.chatSystem.sendMessage()">
                        <i class="fa-solid fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        `;

        // Auto-resize textarea
        const textarea = document.getElementById('chatInput');
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        });

        // Send on Enter (Shift+Enter for new line)
        textarea.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
    }

    async loadMessages(userId) {
        try {
            const formData = new FormData();
            formData.append('chat_type', userId === 0 ? 'ai' : 'friend');
            if (userId !== 0) {
                formData.append('friend_id', userId);
            }

            const response = await fetch('get_chat_messages.php', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            const container = document.getElementById('chatMessagesContainer');
            if (!container) return;

            if (result.success && result.messages && result.messages.length > 0) {
                container.innerHTML = result.messages.map(msg => {
                    const isSent = msg.sender === 'me';
                    const isAI = msg.sender === 'ai';
                    
                    return `
                        <div class="chat-message ${isSent ? 'sent' : ''}">
                            ${!isSent ? `
                                <div class="message-avatar">${isAI ? '🤖' : this.currentChatUser.name.charAt(0).toUpperCase()}</div>
                            ` : ''}
                            <div class="message-bubble">
                                <div class="message-text">${this.escapeHtml(msg.message)}</div>
                                <div class="message-time">${this.formatTime(msg.created_at)}</div>
                            </div>
                            ${isSent ? `
                                <div class="message-avatar" style="background: linear-gradient(135deg, #d946ef, #ec4899);">
                                    ${window.username ? window.username.charAt(0).toUpperCase() : 'Y'}
                                </div>
                            ` : ''}
                        </div>
                    `;
                }).join('');

                // Scroll to bottom
                container.scrollTop = container.scrollHeight;
            } else {
                const isAI = userId === 0;
                container.innerHTML = `
                    <div style="text-align: center; padding: 60px 20px;">
                        <div style="font-size: 80px; margin-bottom: 20px;">${isAI ? '🤖' : '💬'}</div>
                        <h3 style="color: var(--text-primary); margin-bottom: 10px;">No messages yet</h3>
                        <p style="color: var(--text-secondary);">Start the conversation!</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    }

    async sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();

        if (!message) {
            window.showNotification('⚠️ Message cannot be empty', 'warning');
            return;
        }

        const isAI = this.currentChatUser.id === 0;

        try {
            const formData = new FormData();
            formData.append('message', message);
            formData.append('chat_type', isAI ? 'ai' : 'friend');
            
            if (!isAI) {
                formData.append('receiver_id', this.currentChatUser.id);
                
                // Send friend message
                const response = await fetch('send_message.php', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();

                if (result.success) {
                    input.value = '';
                    input.style.height = 'auto';
                    await this.loadMessages(this.currentChatUser.id);
                } else {
                    window.showNotification('❌ Failed to send message', 'error');
                }
            } else {
                // AI chat
                const response = await fetch('ai_chat.php', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();

                if (result.success) {
                    input.value = '';
                    input.style.height = 'auto';
                    await this.loadMessages(0);
                } else {
                    window.showNotification('❌ AI error', 'error');
                }
            }
        } catch (error) {
            console.error('Error sending message:', error);
            window.showNotification('❌ Network error', 'error');
        }
    }

    startAutoRefresh(userId) {
        if (this.chatRefreshInterval) {
            clearInterval(this.chatRefreshInterval);
        }

        this.chatRefreshInterval = setInterval(() => {
            if (this.currentChatUser && this.currentChatUser.id === userId) {
                this.loadMessages(userId);
            } else {
                clearInterval(this.chatRefreshInterval);
            }
        }, 3000); // Refresh every 3 seconds
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML.replace(/\n/g, '<br>');
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
        if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
        
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.chatSystem = new ChatSystem();
});

window.ChatSystem = ChatSystem;