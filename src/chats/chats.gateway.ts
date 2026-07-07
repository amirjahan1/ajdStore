import { WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect
 } from '@nestjs/websockets';
 import { Server, Socket } from 'socket.io';
 import { JwtService } from '@nestjs/jwt'
import { ChatsService } from './chats.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'chat',
})
export class ChatsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSocketMap =  new Map<string, string>();
  constructor(
    private readonly chatsService: ChatsService,
    private readonly jwtService: JwtService
  ) {}
  
  handleDisconnect(client: any) {
   const user = (client as any).userId;
   if (user) {
     this.userSocketMap.delete(user);
     console.log(`User disconnected: ${user}, Socket ID: ${client.id}`);
   }
  }


  async handleConnection(client: Socket) {
    try {
    const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
    if (!token) {
      client.disconnect();
      return;
    }

    const payload = this.jwtService.verify(token, {
      secret: process.env.JWT_SECRET,
    });
    if (!payload) {
      client.disconnect();
      return;
    }

    (client as any).userId = payload.sub;
    this.userSocketMap.set(payload.sub, client.id);
    console.log(`User connected: ${payload.sub}, Socket ID: ${client.id}`);

  }catch (error) {
    client.disconnect();
    return;
  }
  }


  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { receiverId: string; message: string }
  ) {
    const senderId = (client as any).userId;
    if (!senderId) {
      client.disconnect();
      return;
    }

    const savedMessage = await this.chatsService.saveMessage(
      senderId,
      data.receiverId,
      data.message
    );

    const receiverSocketId = this.userSocketMap.get(data.receiverId);
    if (receiverSocketId) {
      this.server.to(receiverSocketId).emit('receiveMessage', savedMessage);
    }

    client.emit('messageSent', savedMessage);

   }


   @SubscribeMessage('getChatHistory')
   async handleGetChatHistory(
     @ConnectedSocket() client: Socket,
     @MessageBody() data: { userId2: string }
   ) {
     const userId1 = (client as any).userId;
     if (!userId1) {
       client.disconnect();
       return;
     }

     const chatHistory = await this.chatsService.getChatHistory(userId1, data.userId2);
     client.emit('chatHistory', chatHistory);
   }
  }
