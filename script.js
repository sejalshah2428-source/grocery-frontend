// script.js
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const themeToggle = document.getElementById('theme-toggle');
    const navChatBtn = document.getElementById('nav-chat-btn');
    const heroChatBtn = document.getElementById('hero-chat-btn');
    const floatingChatBtn = document.getElementById('floating-chat-btn');
    const chatWidget = document.getElementById('chat-widget');
    const closeChatBtn = document.getElementById('close-chat-btn');
    const clearChatBtn = document.getElementById('clear-chat-btn');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    
    const API_URL = 'https://bot-backend-ac8x.onrender.com/api/dialogflow';
    
    // Theme Management
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }

    // Chat Widget Toggling
    function toggleChat() {
        chatWidget.classList.toggle('hidden');
        if (!chatWidget.classList.contains('hidden')) {
            setTimeout(() => chatInput.focus(), 300);
        }
    }

    navChatBtn.addEventListener('click', toggleChat);
    heroChatBtn.addEventListener('click', toggleChat);
    floatingChatBtn.addEventListener('click', toggleChat);
    closeChatBtn.addEventListener('click', () => chatWidget.classList.add('hidden'));

    // Clear Chat
    clearChatBtn.addEventListener('click', () => {
        chatMessages.innerHTML = `
            <div class="message bot-message">
                <div class="bubble">Hi there! 👋 I'm GroceryBot. How can I help you with your shopping today?</div>
            </div>
        `;
    });

    // Chat Logic
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function addMessage(text, isUser = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.textContent = text;
        
        msgDiv.appendChild(bubble);
        chatMessages.appendChild(msgDiv);
        scrollToBottom();
        return msgDiv;
    }

    function addSuggestions(suggestions) {
        if (!suggestions || suggestions.length === 0) return;
        
        const botMsgDiv = document.createElement('div');
        botMsgDiv.className = 'message bot-message';
        
        const suggestionsDiv = document.createElement('div');
        suggestionsDiv.className = 'suggestions';
        
        suggestions.forEach(suggestion => {
            const btn = document.createElement('button');
            btn.className = 'suggestion-btn';
            btn.textContent = suggestion;
            btn.addEventListener('click', () => {
                handleUserInput(suggestion);
                // Remove suggestions after clicking
                suggestionsDiv.remove();
            });
            suggestionsDiv.appendChild(btn);
        });
        
        botMsgDiv.appendChild(suggestionsDiv);
        chatMessages.appendChild(botMsgDiv);
        scrollToBottom();
    }

    function addLinks(links) {
        if (!links || links.length === 0) return;
        
        const botMsgDiv = document.createElement('div');
        botMsgDiv.className = 'message bot-message';
        
        const linksDiv = document.createElement('div');
        linksDiv.className = 'links';
        
        links.forEach(link => {
            const a = document.createElement('a');
            a.href = link.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = 'link-card';
            
            a.innerHTML = `<i class="fa-solid fa-link"></i> ${link.name}`;
            linksDiv.appendChild(a);
        });
        
        botMsgDiv.appendChild(linksDiv);
        chatMessages.appendChild(botMsgDiv);
        scrollToBottom();
    }

    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'typing-indicator';
        indicator.id = 'typing-indicator';
        indicator.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
        chatMessages.appendChild(indicator);
        scrollToBottom();
        return indicator;
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    async function fetchBotResponse(text) {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching bot response:', error);
            return {
                reply: "Something went wrong. Please try again."
            };
        }
    }

    async function handleUserInput(textToUse = null) {
        const text = textToUse || chatInput.value.trim();
        if (!text) return;

        // Add user message
        addMessage(text, true);
        if (!textToUse) {
            chatInput.value = '';
        }
        
        // Disable input while waiting
        chatInput.disabled = true;
        sendBtn.disabled = true;

        // Show typing indicator
        showTypingIndicator();

        // Fetch response
        const response = await fetchBotResponse(text);
        console.log(response);

        // Remove typing indicator
        removeTypingIndicator();

        // Add bot message
        if (response.reply) {
            addMessage(response.reply, false);
        }

        // Add suggestions if any
        if (response.suggestions && response.suggestions.length > 0) {
            addSuggestions(response.suggestions);
        }

        // Add links if any
        if (response.links && response.links.length > 0) {
            addLinks(response.links);
        }

        // Re-enable input
        chatInput.disabled = false;
        sendBtn.disabled = false;
        if (!textToUse) {
            chatInput.focus();
        }
    }

    // Event Listeners for Input
    sendBtn.addEventListener('click', () => handleUserInput());
    
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleUserInput();
        }
    });
});
