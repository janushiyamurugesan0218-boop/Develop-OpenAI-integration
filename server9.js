// Replace with your actual secret key from OpenAI platform
const OPENAI_API_KEY = "YOUR_OPENAI_API_KEY_HERE"; 
const API_URL = "https://api.openai.com/v1/chat/completions";

document.getElementById('send-btn').addEventListener('click', sendMessage);
document.getElementById('user-input').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

async function sendMessage() {
    const inputElement = document.getElementById('user-input');
    const messageText = inputElement.value.trim();

    if (messageText === '') return;

    // 1. Render User Message instantly
    appendMessage(messageText, 'user-message');
    inputElement.value = ''; 

    // 2. Add loading animation
    const loadingIndicator = showLoadingIndicator();

    try {
        // 3. Make the API Call to OpenAI
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini", // Efficient and fast model choice
                messages: [{ role: "user", content: messageText }],
                temperature: 0.7
            })
        });

        const data = await response.json();
        
        // Remove loading animation
        loadingIndicator.remove();

        // 4. Extract data handling potential API errors
        if (data.choices && data.choices[0].message.content) {
            const aiReply = data.choices[0].message.content;
            appendMessage(aiReply, 'bot-message');
        } else if (data.error) {
            appendMessage(`OpenAI Error: ${data.error.message}`, 'bot-message');
        } else {
            appendMessage("Received an unexpected data structure back from the server.", 'bot-message');
        }

    } catch (error) {
        loadingIndicator.remove();
        console.error("Connection Error:", error);
        appendMessage("Failed to reach OpenAI. Make sure your internet is working and your API key is valid.", 'bot-message');
    }
}

function appendMessage(text, className) {
    const chatBox = document.getElementById('chat-box');
    const messageDiv = document.createElement('div');
    
    messageDiv.classList.add('message', className);
    messageDiv.innerText = text;
    
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight; 
}

function showLoadingIndicator() {
    const chatBox = document.getElementById('chat-box');
    const indicatorDiv = document.createElement('div');
    indicatorDiv.classList.add('typing-indicator');
    
    indicatorDiv.innerHTML = `
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
    `;
    
    chatBox.appendChild(indicatorDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return indicatorDiv;
}