
import { createConversationService, getRecentConversations } from "../service/chat.service.js";



export async function createConversationController(req, res) {
   try {
   const {question} = req.body;

   const result = await createConversationService(question);
    res.status(201).json(
        { success: true, message: 'conversation posted successfully', data: result }
    );

   } catch (error) {
    console.error ("error in createConversationController:", error);
    res.status(500).json({success: false, message: error.message})
    
    

}
}

export async function getConversationsController(req, res) {

    try {
const result = await getRecentConversations(100);
    res.status(200).json(
        { success: true, message: 'conversations retrieved successfully', data: result }
    );

    } catch (error) {

        console.error(" error in getConversationController:", error);
        res.status(500).json({success: false, message: error.message});


        throw error;
    }
}