import Message from '../../src/models/Message';
import User from '../../src/models/User';
import Conversation from '../../src/models/Conversation';
import '../setup';

describe('Message Model', () => {
  let userId: string;
  let conversationId: string;

  beforeEach(async () => {
    const user = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
    });
    userId = user._id.toString();

    const user2 = await User.create({
      username: 'testuser2',
      email: 'test2@example.com',
      password: 'password123',
    });

    const conversation = await Conversation.create({
      type: 'private',
      participants: [user._id, user2._id],
    });
    conversationId = conversation._id.toString();
  });

  it('should create a text message', async () => {
    const message = await Message.create({
      conversation: conversationId,
      sender: userId,
      content: 'Hello world!',
      messageType: 'text',
    });
    expect(message._id).toBeDefined();
    expect(message.content).toBe('Hello world!');
    expect(message.messageType).toBe('text');
    expect(message.status).toBe('sent');
    expect(message.isEdited).toBe(false);
    expect(message.isDeleted).toBe(false);
  });

  it('should create a file message', async () => {
    const message = await Message.create({
      conversation: conversationId,
      sender: userId,
      content: 'Check this out',
      messageType: 'image',
      fileUrl: 'https://example.com/image.jpg',
      fileName: 'image.jpg',
      fileSize: 1024,
    });
    expect(message.messageType).toBe('image');
    expect(message.fileUrl).toBe('https://example.com/image.jpg');
  });

  it('should require conversation and sender', async () => {
    await expect(
      Message.create({ content: 'test', messageType: 'text' })
    ).rejects.toThrow();
  });
});
