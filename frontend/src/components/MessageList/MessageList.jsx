import { Bot } from 'lucide-react';
import ChatMessage from '../ChatMessage/ChatMessage';
import styles from './MessageList.module.css';

export default function MessageList({
  conversations,
  isLoading,
  messagesEndRef,
}) {
  return (
    <div className={styles.messages}>
      {(!conversations|| conversations.length === 0) ? (
        <div className={styles.empty}>What are you working on?</div>
      ) : 
        (conversations||[])
        // .map((msg, index) => (
        //   if (!msg || !msg.role) {
        //     return null;
        //   }
        //   return(
        //   <ChatMessage key={msg.id|| msg.conversation_id||`msg-${index}`} role={msg.role} content={msg.content ||""} />
        // )
      // )
      
          .filter(msg => msg && msg.role)
          .map((msg, index) => (
            <ChatMessage 
              key={msg.id ? `db-${msg.id}` :`temp-${index}`} 
              role={msg.role} 
              content={msg.content || ""} 
            />
          )
      )}

      {isLoading && (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingAvatar}>
            <Bot size={18} color='white' />
          </div>
          <div className={styles.loading}>
            <div className={styles.loadingDot}></div>
            <div className={styles.loadingDot}></div>
            <div className={styles.loadingDot}></div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
