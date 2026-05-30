import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar/Sidebar';
import ChatHeader from './components/ChatHeader/ChatHeader';
import MessageList from './components/MessageList/MessageList';
import ChatInput from './components/ChatInput/ChatInput';
import './App.css';

const API_BASE_URL = 'http://localhost:3777/api';

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

 
const fetchConversations = async () => {
  try {
   const response = await axios.get(`${API_BASE_URL}/chat/conversations`);
   
    
    // Check for both spellings to be absolutely safe
    if (response.data.success || response.data.success) {
      const incomingData = response.data.data;
      
      // If the backend returns an array directly:
      if (Array.isArray(incomingData)) {
        setConversations(incomingData);
      } 
      // If the backend wraps it in an object like { conversations: [...] }:
      else if (incomingData && Array.isArray(incomingData.conversations)) {
        setConversations(incomingData.conversations);
      } else {
        // Fallback to an empty array instead of leaving it undefined
        setConversations([]);
      }
    }
  } catch (error) {
    console.error('Error fetching conversations:', error);
    setConversations([]); // Fallback on error
  }
};

const handleSendMessage = async (question) => {
    // 1. Create a clear, immutable timestamp for this submission
    const currentTempId = Date.now();

    const tempUserMessage = {
        id: currentTempId,
        role: 'user',
        content: question,
    };

    // 2. Add the temporary message smoothly to the end of the list
    setConversations(prev => [...prev, tempUserMessage]);
    setIsLoading(true);

    try {
        const response = await axios.post(`${API_BASE_URL}/chat/conversations`, { question });
        
        if (response.data && response.data.success) {
            const { userConversation, assistantConversation } = response.data.data;

            setConversations(prev => {
                // 3. Filter out the temp item using the scoped ID variable
                const filtered = prev.filter(msg => msg.id !== currentTempId);
                
                // 4. Append the clean server responses to the array
                return [...filtered, userConversation, assistantConversation];
            });
            
            // 5. Trigger the scroll immediately after updating the list
            setTimeout(() => {
                scrollToBottom();
            }, 50);
        }
    } catch (error) {
        console.error('Error posting conversation:', error);
        
        // Remove the temporary message if the request fails completely
        setConversations(prev => prev.filter(msg => msg.id !== currentTempId));
    } finally {
        setIsLoading(false);
    }
};

  
  return (
    <div className='app'>
      <Sidebar />

      <main className='chat'>
        <ChatHeader />

        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
        />

        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
