class FriendsSystem {
    constructor() {
        this.friends = [];
        this.pendingRequests = [];
        this.init();
    }

    init() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'addFriendBtn' || e.target.closest('#addFriendBtn')) this.showAddFriendDialog();
        });
    }

    async loadFriends() {
        try {
            const response = await fetch('get_friends.php');
            if (!response.ok) {
                console.error('Server error:', response.status);
                return false;
            }

            const text = await response.text();
            let result;
            
            try {
                result = JSON.parse(text);
            } catch (parseError) {
                console.error('JSON parse error:', text.substring(0, 200));
                if (text.includes('<') || text.includes('<!DOCTYPE')) {
                    this.showNotification('⚠ Session expired. Please refresh.', 'warning');
                    setTimeout(() => window.location.href = 'login.php', 2000);
                } else {
                    this.showNotification('⚠ Server error', 'error');
                }
                return false;
            }

            if (result && result.success) {
                this.friends = result.friends || [];
                this.pendingRequests = result.pending || [];
                this.updateFriendRequestBadge(this.pendingRequests.length);
                return true;
            } else {
                this.showNotification('⚠ ' + (result.message || 'Failed to load'), 'warning');
                return false;
            }
        } catch (error) {
            console.error('Load error:', error);
            this.showNotification('⚠ Network error', 'error');
            return false;
        }
    }

    updateFriendRequestBadge(count) {
        const friendsBtn = document.querySelector('.btnSection input:nth-child(6)');
        if (!friendsBtn) return;

        const existingBadge = friendsBtn.parentElement.querySelector('.friend-request-badge');
        if (existingBadge) existingBadge.remove();

        if (count > 0) {
            const badge = document.createElement('span');
            badge.className = 'friend-request-badge';
            badge.style.cssText = 'position:absolute;top:-8px;right:-8px;background:linear-gradient(135deg,#ef4444,#dc2626);color:white;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.75em;font-weight:700;border:2px solid var(--bg-card);box-shadow:0 4px 12px rgba(239,68,68,0.4);z-index:10;';
            badge.textContent = count;
            friendsBtn.parentElement.style.position = 'relative';
            friendsBtn.parentElement.appendChild(badge);
        }
    }

    renderFriendsList() {
    const container = document.getElementById('friendsListContainer');
    if (!container) {
        console.error('friendsListContainer not found!');
        return;
    }

    // ✅ FIX: Clear container FIRST to prevent duplicates
    container.innerHTML = '';

    // Render pending requests section
    const pendingHTML = this.pendingRequests.length > 0 ? `
        <div style="background:linear-gradient(135deg,rgba(245,158,11,0.1),rgba(251,191,36,0.1));padding:25px;border-radius:20px;border:2px solid rgba(245,158,11,0.3);margin-bottom:30px;">
            <h3 style="color:#f59e0b;margin-bottom:20px;display:flex;align-items:center;gap:10px;"><i class="fa-solid fa-bell"></i>Pending Requests (${this.pendingRequests.length})</h3>
            <div style="display:grid;gap:15px;">
                ${this.pendingRequests.map(req => `
                    <div style="background:var(--bg-card);padding:20px;border-radius:15px;border:2px solid var(--border-color);display:flex;align-items:center;gap:15px;">
                        <div style="width:60px;height:60px;background:linear-gradient(135deg,#d946ef,#ec4899);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px;color:white;font-weight:700;">${req.username.charAt(0).toUpperCase()}</div>
                        <div style="flex:1;">
                            <h4 style="color:var(--text-primary);margin-bottom:5px;font-size:1.2em;">${req.username}</h4>
                            <p style="color:var(--text-secondary);font-size:0.9em;">ID: ${req.unique_id}</p>
                        </div>
                        <div style="display:flex;gap:10px;">
                            <button onclick="window.friendsSystem.acceptFriend(${req.friendship_id})" style="background:linear-gradient(135deg,#10b981,#34d399);color:white;border:none;padding:10px 20px;border-radius:10px;cursor:pointer;font-weight:600;"><i class="fa-solid fa-check"></i> Accept</button>
                            <button onclick="window.friendsSystem.removeFriend(${req.friendship_id})" style="background:#ef4444;color:white;border:none;padding:10px 20px;border-radius:10px;cursor:pointer;font-weight:600;"><i class="fa-solid fa-times"></i> Decline</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    ` : '';

    // Render friends section
    const friendsHTML = `
        <h3 style="color:var(--text-primary);margin-bottom:20px;"><i class="fa-solid fa-users"></i> My Friends (${this.friends.length})</h3>
        ${this.friends.length === 0 ? `
            <div style="text-align:center;padding:60px 20px;">
                <div style="font-size:80px;margin-bottom:20px;">👥</div>
                <h3 style="color:var(--text-primary);margin-bottom:10px;">No Friends Yet</h3>
                <p style="color:var(--text-secondary);margin-bottom:30px;">Add friends to share your wellness journey!</p>
                <button onclick="document.getElementById('addFriendBtn').click()" style="background:linear-gradient(135deg,#d946ef,#ec4899);color:white;border:none;padding:15px 30px;border-radius:12px;cursor:pointer;font-weight:700;font-size:1.1em;"><i class="fa-solid fa-user-plus"></i> Add Your First Friend</button>
            </div>
        ` : `
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;">
                ${this.friends.map(friend => `
                    <div style="background:var(--bg-card-hover);padding:25px;border-radius:20px;border:2px solid var(--border-color);text-align:center;transition:all 0.3s ease;" 
                         onmouseover="this.style.transform='translateY(-5px)';this.style.boxShadow='0 8px 25px rgba(217,70,239,0.2)';"
                         onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='none';">
                        <div style="width:80px;height:80px;background:linear-gradient(135deg,#d946ef,#ec4899);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;color:white;font-weight:700;margin:0 auto 15px;">${friend.username.charAt(0).toUpperCase()}</div>
                        <h4 style="color:var(--text-primary);margin-bottom:8px;font-size:1.2em;">${friend.username}</h4>
                        <p style="color:var(--text-secondary);font-size:0.85em;margin-bottom:20px;">ID: ${friend.unique_id}</p>
                        <div style="display:flex;gap:10px;justify-content:center;">
                            <button onclick="openChatWithFriend(${friend.user_id}, '${friend.username.replace(/'/g, "\\'")}'); event.stopPropagation();" 
                                style="background:linear-gradient(135deg,#3b82f6,#2563eb);color:white;border:none;padding:12px 20px;border-radius:10px;cursor:pointer;font-weight:600;flex:1;transition:all 0.3s ease;box-shadow:0 4px 12px rgba(59,130,246,0.3);"
                                onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 20px rgba(59,130,246,0.5)';"
                                onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 4px 12px rgba(59,130,246,0.3)';">
                                <i class="fa-solid fa-message"></i> Chat
                            </button>
                            <button onclick="window.friendsSystem.removeFriend(${friend.friendship_id}); event.stopPropagation();" 
                                style="background:transparent;color:#ef4444;border:2px solid #ef4444;padding:10px 15px;border-radius:10px;cursor:pointer;transition:all 0.3s ease;"
                                onmouseover="this.style.background='#ef4444';this.style.color='white';"
                                onmouseout="this.style.background='transparent';this.style.color='#ef4444';">
                                <i class="fa-solid fa-user-minus"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `}
    `;

    // ✅ FIX: Set innerHTML once with complete HTML
    container.innerHTML = pendingHTML + friendsHTML;
}
    showAddFriendDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'loading-overlay show';
        dialog.innerHTML = `
            <div class="loading-spinner" style="max-width:500px;position:relative;">
                <button class="modal-close-btn" onclick="this.closest('.loading-overlay').remove()"><i class="fa-solid fa-xmark"></i></button>
                <div style="font-size:60px;margin-bottom:20px;">👤</div>
                <h2 style="color:#d946ef;margin-bottom:20px;">Add Friend</h2>
                <div style="text-align:left;margin-bottom:25px;">
                    <label style="color:var(--text-primary);font-weight:600;margin-bottom:10px;display:block;">Enter Friend's Unique ID</label>
                    <input type="text" id="friendUniqueId" placeholder="e.g., HLUSER12345" style="width:100%;padding:15px;border:2px solid var(--border-color);border-radius:12px;font-size:1em;background:var(--bg-card);color:var(--text-primary);">
                    <p style="color:var(--text-secondary);font-size:0.85em;margin-top:8px;"><i class="fa-solid fa-info-circle"></i> Ask your friend for their ID</p>
                </div>
                <div style="background:rgba(59,130,246,0.1);padding:15px;border-radius:10px;margin-bottom:25px;border-left:4px solid #3b82f6;">
                    <p style="color:var(--text-primary);font-size:0.9em;line-height:1.6;"><strong>Your ID:</strong> <code id="myUniqueIdDisplay" style="background:rgba(0,0,0,0.1);padding:4px 8px;border-radius:6px;font-weight:700;">Loading...</code>
                    <button onclick="navigator.clipboard.writeText(document.getElementById('myUniqueIdDisplay').textContent);window.showNotification('📋 Copied!','success');" style="background:transparent;border:none;color:#3b82f6;cursor:pointer;margin-left:10px;"><i class="fa-solid fa-copy"></i></button></p>
                </div>
                <div style="display:flex;gap:15px;justify-content:center;">
                    <button onclick="this.closest('.loading-overlay').remove()" style="padding:12px 30px;background:#e5e7eb;color:#333;border:none;border-radius:10px;cursor:pointer;font-weight:600;">Cancel</button>
                    <button id="confirmAddFriend" style="padding:12px 30px;background:linear-gradient(135deg,#d946ef,#ec4899);color:white;border:none;border-radius:10px;cursor:pointer;font-weight:600;"><i class="fa-solid fa-user-plus"></i> Send Request</button>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);
        this.loadMyUniqueId();
        document.getElementById('confirmAddFriend').onclick = () => {
            const uniqueId = document.getElementById('friendUniqueId').value.trim();
            if (uniqueId) {this.addFriend(uniqueId); dialog.remove();} else this.showNotification('⚠ Enter ID', 'warning');
        };
        document.getElementById('friendUniqueId').addEventListener('keypress', (e) => {if(e.key==='Enter') document.getElementById('confirmAddFriend').click();});
    }

    showNotification(message, type = 'info') {
        try {
            if (window.showNotification && typeof window.showNotification === 'function') window.showNotification(message, type);
            else console.log(`[${type}] ${message}`);
        } catch (e) {console.error('Notification error:', e);}
    }

    async loadMyUniqueId() {
        try {
            const response = await fetch('get_my_profile.php');
            const result = await response.json();
            if (result.success && result.unique_id) {
                const display = document.getElementById('myUniqueIdDisplay');
                if (display) display.textContent = result.unique_id;
            }
        } catch (error) {console.error('Error:', error);}
    }

    async addFriend(uniqueId) {
        try {
            const response = await fetch('add_friend.php', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: `unique_id=${encodeURIComponent(uniqueId)}`});
            const result = await response.json();
            if (result.success) {this.showNotification('✅ Request sent!', 'success'); await this.loadFriends(); this.renderFriendsList();} else this.showNotification('❌ ' + (result.message || 'Failed'), 'error');
        } catch (error) {console.error('Error:', error); this.showNotification('❌ Error', 'error');}
    }

    async removeFriend(friendshipId) {
        try {
            const response = await fetch('remove_friend.php', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: `friendship_id=${encodeURIComponent(friendshipId)}`});
            const result = await response.json();
            if (result.success) {this.showNotification('✅ Removed', 'success'); await this.loadFriends(); this.renderFriendsList();} else this.showNotification('❌ ' + (result.message || 'Failed'), 'error');
        } catch (error) {console.error('Error:', error); this.showNotification('❌ Error', 'error');}
    }

    async acceptFriend(friendshipId) {
        try {
            const response = await fetch('accept_friend.php', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: `friendship_id=${encodeURIComponent(friendshipId)}`});
            const result = await response.json();
            if (result.success) {this.showNotification('✅ Accepted!', 'success'); await this.loadFriends(); this.renderFriendsList();} else this.showNotification('❌ ' + (result.message || 'Failed'), 'error');
        } catch (error) {console.error('Error:', error); this.showNotification('❌ Error', 'error');}
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.friendsSystem = new FriendsSystem();
    window.friendsSystem.loadFriends().then(() => window.friendsSystem.renderFriendsList());
});
window.FriendsSystem = FriendsSystem;