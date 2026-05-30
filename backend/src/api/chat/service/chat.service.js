import db from "../../../../db/db.config.js";
import { GoogleGenAI } from "@google/genai";


const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash-lite";


    
const geminiClient = new GoogleGenAI( {apiKey: process.env.GEMINI_API_KEY});

  export const getRecentConversations = async (limit=5) => {
const normalizedLimit = Number.parseInt(limit, 10);
const safeLimit = Number.isNaN(normalizedLimit) || normalizedLimit <= 0 ? 20 : normalizedLimit;

    // Fetch the latest 5 messages, but sub-query sort them ASC so they match sequential reading order
    const query = `
        SELECT id, role, content, created_at 
        FROM (
            SELECT id, role, content, created_at 
            FROM conversations 
            ORDER BY id DESC 
            LIMIT ${safeLimit}
        ) sub 
        ORDER BY id ASC`;

    const [rows] = await db.execute(query);
    return rows;


    } ;
const generateAssistantAnswer = async ({historyRows, question}) => {
    //  here we will call the gemini api to get the response from the model
    //  we will pass the question and the history to the model and get the response 
    //  we will also save the response in the database with the role of assistant
    //  we will also return the response to the controller
    const formattedHistory = historyRows.map(row => ({
    role: row.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: row.content }],
    
   }));
   const chat = geminiClient.chats.create({
    model: GEMINI_MODEL,
    config: {temperature: 0.7, // Adjust the temperature for creativity
    maxOutputTokens: 1024   , // Set a maximum token limit for the response
    },
   history: formattedHistory,
   });

   const result = await chat.sendMessage({message: question});
  
   return {text: result.text ,totalTokens: result.usageMetadata.totalTokenCount};

};

const getMessageById = async messageId => {
    const [rows] = await db.execute(
        'SELECT id, role, content, created_at FROM conversations WHERE id = ? LIMIT 1',
         [messageId]
        );

   if (!rows[0]) return null;
return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    tokenCount: Number(rows[0].token_count||0),
    createdAt: rows[0].created_at
};

};




export async function createConversationService(question) {
  try {
    // validation
    if (!question.trim()) {
      const error = new Error("Question is required");
      error.status = 400;
      throw error;
    }
//   get recent conversation
    const historyRows = await getRecentConversations(5);

    //  insert new conversation
const [result] = await db.execute(`INSERT INTO conversations (content, role) VALUES ('${question}', 'user')`,
     );
const {text ,totalTokens} = await generateAssistantAnswer({historyRows, question});
 
const createAssistantMessageResult = await db.execute(
  'INSERT INTO conversations (role, content, token_count) VALUES (?, ?, ?)',
  ["assistant", text, totalTokens]
);

const userMessageId = result.insertId;
const assistantMessageId = createAssistantMessageResult[0].insertId;

const userConversation = await getMessageById(userMessageId);
const assistantConversation = await getMessageById(assistantMessageId);

return {
    userConversation,
    assistantConversation
};
   
  } catch (error) {
    throw error;
  }
}
