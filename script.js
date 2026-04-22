document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Check local storage for theme
    if (localStorage.getItem('theme') === 'dark') {
        body.setAttribute('data-theme', 'dark');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    themeToggleBtn.addEventListener('click', () => {
        if (body.hasAttribute('data-theme')) {
            body.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        } else {
            body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
    });

    // Chat Widget Visibility
    const chatWidget = document.getElementById('chat-widget');
    const floatingChatBtn = document.getElementById('floating-chat-btn');
    const closeChatBtn = document.getElementById('close-chat-btn');
    const navChatBtn = document.getElementById('nav-chat-btn');
    const heroChatBtn = document.getElementById('hero-chat-btn');

    const openChat = () => {
        chatWidget.classList.remove('hidden');
        document.getElementById('chat-input').focus();
    };

    const closeChat = () => {
        chatWidget.classList.add('hidden');
    };

    floatingChatBtn.addEventListener('click', openChat);
    if(navChatBtn) navChatBtn.addEventListener('click', openChat);
    if(heroChatBtn) heroChatBtn.addEventListener('click', openChat);
    closeChatBtn.addEventListener('click', closeChat);

    // Chat Functionality
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');
    const clearChatBtn = document.getElementById('clear-chat-btn');

    const initialGreeting = `
        <div class="message bot-message">
            <div class="bubble">Hi there! 👋 I'm GroceryBot. How can I help you with your shopping today?</div>
        </div>
    `;

    clearChatBtn.addEventListener('click', () => {
        chatMessages.innerHTML = initialGreeting;
    });

    const appendMessage = (text, sender, isHTML = false) => {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);
        
        const bubbleDiv = document.createElement('div');
        bubbleDiv.classList.add('bubble');
        
        if (isHTML) {
            bubbleDiv.innerHTML = text;
        } else {
            bubbleDiv.textContent = text;
        }
        
        messageDiv.appendChild(bubbleDiv);
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const showTypingIndicator = () => {
        const indicator = document.createElement('div');
        indicator.classList.add('typing-indicator');
        indicator.id = 'typing-indicator';
        indicator.innerHTML = `
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        `;
        chatMessages.appendChild(indicator);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const removeTypingIndicator = () => {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    };

    const fetchGroceryData = async (query) => {
        try {
            // Using dummyjson products API to simulate a grocery product search
            const response = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`);
            const data = await response.json();
            
            if (data.products && data.products.length > 0) {
                // Filter to items that sound like groceries (or just take the first few)
                const products = data.products.slice(0, 3);
                let responseHTML = `<p>I found some items for "<strong>${query}</strong>":</p>`;
                
                responseHTML += '<div class="links">';
                products.forEach(p => {
                    responseHTML += `
                        <div class="link-card">
                            <i class="fa-solid fa-basket-shopping"></i>
                            <div>
                                <strong>${p.title}</strong> - $${p.price}
                                <div style="font-size: 0.8rem; color: var(--text-muted);">${p.category}</div>
                            </div>
                        </div>
                    `;
                });
                responseHTML += '</div>';
                
                return responseHTML;
            } else {
                return `I couldn't find any products matching "${query}". Could you try searching for something else like "apple", "milk", or "bread"?`;
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            return "Sorry, I'm having trouble connecting to the store database right now. Please try again later.";
        }
    };

    const handleSendMessage = async () => {
        const text = chatInput.value.trim();
        if (!text) return;

        // User message
        appendMessage(text, 'user');
        chatInput.value = '';
        chatInput.focus();

        // Bot typing
        showTypingIndicator();
        sendBtn.disabled = true;

        // Simulate network delay and fetch data
        setTimeout(async () => {
            const responseText = await fetchGroceryData(text);
            removeTypingIndicator();
            appendMessage(responseText, 'bot', true);
            sendBtn.disabled = false;
            chatInput.focus();
        }, 1000);
    };

    sendBtn.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });
});
