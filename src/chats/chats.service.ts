import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Chat } from './entities/chat.schema';

@Injectable()
export class ChatsService {
    constructor(
        @InjectModel(Chat.name) private readonly chatModel: any
    ) {}

    async saveMessage(senderId: string, receiverId: string, message: string): Promise<Chat> {
        const newMessage = new this.chatModel({ senderId, receiverId, message });
        return newMessage.save();
    }


    async getChatHistory(userId1: string, userId2: string): Promise<Chat[]> {
        return this.chatModel.find({
            $or: [
                { senderId: userId1, receiverId: userId2 },
                { senderId: userId2, receiverId: userId1 }
            ]
        })
        .sort({ createdAt: 1 })
        .exec();
    }

    
}
