// Get references to the essential HTML elements
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

/**
 * Appends a new message to the chat box UI using the new structure.
 * @param {string} sender - Who the message is from ('user' or 'bot').
 * @param {string} text - The content of the message.
 * @returns {HTMLElement} The message bubble element.
 */
function appendMessage(sender, text) {
  // Create the main container for alignment
  const messageContainer = document.createElement('div');
  messageContainer.classList.add('message-container', sender);

  // Create the message bubble itself
  const messageElement = document.createElement('div');
  messageElement.classList.add('message');
  messageElement.textContent = text;

  // Add the bubble to its container
  messageContainer.appendChild(messageElement);
  // Add the container to the chat box
  chatBox.appendChild(messageContainer);

  // Automatically scroll to the latest message
  chatBox.scrollTop = chatBox.scrollHeight;

  // Return the message bubble element so we can modify it later
  return messageElement;
}

// Listen for the form submission event
chatForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // Stop the form from reloading the page

  const userMessage = userInput.value.trim();
  if (!userMessage) {
    return; // Don't proceed if the input is empty
  }

  // 1. Add the user's message to the chat interface
  appendMessage('user', userMessage);
  userInput.value = ''; // Clear the input field

  // 2. Show a temporary "Thinking..." message
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');
  thinkingMessageElement.classList.add('thinking'); // Add class for animation

  try {
    // 3. Send the user's message to your Node.js backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    // Throw an error if the server responded with a non-2xx status code
    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    thinkingMessageElement.classList.remove('thinking'); // Remove animation

    // 4. Replace the "Thinking..." message with the actual AI response
    if (data && data.result) {
      thinkingMessageElement.textContent = data.result;
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response was received.';
    }
  } catch (error) {
    // 5. If any error occurs, show an error message
    thinkingMessageElement.classList.remove('thinking'); // Remove animation
    console.error('Failed to get response:', error);
    thinkingMessageElement.textContent = 'Failed to get a response from the server.';
  }
});