import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import authRoutes from '../../src/routes/auth.routes';
import conversationRoutes from '../../src/routes/conversation.routes';
import messageRoutes from '../../src/routes/message.routes';
import errorHandler from '../../src/middleware/errorHandler';
import '../setup';

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/messages', messageRoutes);
app.use(errorHandler);

let token1: string;
let userId2: string;
let conversationId: string;

const user1 = {
  username: 'alice',
  email: 'alice@example.com',
  password: 'Password1',
  confirmPassword: 'Password1',
};

const user2 = {
  username: 'bob',
  email: 'bob@example.com',
  password: 'Password1',
  confirmPassword: 'Password1',
};

beforeEach(async () => {
  const res1 = await request(app).post('/api/auth/register').send(user1);
  token1 = res1.body.data.token;

  const res2 = await request(app).post('/api/auth/register').send(user2);
  userId2 = res2.body.data.user._id;
});

describe('Conversation API', () => {
  describe('POST /api/conversations', () => {
    it('should create a private conversation', async () => {
      const res = await request(app)
        .post('/api/conversations')
        .set('Authorization', `Bearer ${token1}`)
        .send({ participantId: userId2 });
      expect(res.status).toBe(200);
      expect(res.body.data.conversation.type).toBe('private');
      conversationId = res.body.data.conversation._id;
    });

    it('should return existing conversation if already exists', async () => {
      const res1 = await request(app)
        .post('/api/conversations')
        .set('Authorization', `Bearer ${token1}`)
        .send({ participantId: userId2 });
      const res2 = await request(app)
        .post('/api/conversations')
        .set('Authorization', `Bearer ${token1}`)
        .send({ participantId: userId2 });
      expect(res1.body.data.conversation._id).toBe(res2.body.data.conversation._id);
    });
  });

  describe('GET /api/conversations', () => {
    it('should return user conversations', async () => {
      // Create a conversation first
      await request(app)
        .post('/api/conversations')
        .set('Authorization', `Bearer ${token1}`)
        .send({ participantId: userId2 });

      const res = await request(app)
        .get('/api/conversations')
        .set('Authorization', `Bearer ${token1}`);
      expect(res.status).toBe(200);
      expect(res.body.data.conversations).toBeInstanceOf(Array);
      expect(res.body.data.conversations.length).toBeGreaterThan(0);
    });
  });
});

describe('Message API', () => {
  beforeEach(async () => {
    const convRes = await request(app)
      .post('/api/conversations')
      .set('Authorization', `Bearer ${token1}`)
      .send({ participantId: userId2 });
    conversationId = convRes.body.data.conversation._id;
  });

  describe('POST /api/messages', () => {
    it('should send a message', async () => {
      const res = await request(app)
        .post('/api/messages')
        .set('Authorization', `Bearer ${token1}`)
        .send({
          conversationId,
          content: 'Hello Bob!',
          messageType: 'text',
        });
      expect(res.status).toBe(201);
      expect(res.body.data.message.content).toBe('Hello Bob!');
    });
  });

  describe('GET /api/conversations/:id/messages', () => {
    it('should return paginated messages', async () => {
      // Send a message first
      await request(app)
        .post('/api/messages')
        .set('Authorization', `Bearer ${token1}`)
        .send({ conversationId, content: 'Hi!', messageType: 'text' });

      const res = await request(app)
        .get(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${token1}`);
      expect(res.status).toBe(200);
      expect(res.body.data.messages).toBeInstanceOf(Array);
    });
  });

  describe('PUT /api/messages/:id', () => {
    it('should edit own message', async () => {
      const sendRes = await request(app)
        .post('/api/messages')
        .set('Authorization', `Bearer ${token1}`)
        .send({ conversationId, content: 'Original', messageType: 'text' });
      const messageId = sendRes.body.data.message._id;

      const res = await request(app)
        .put(`/api/messages/${messageId}`)
        .set('Authorization', `Bearer ${token1}`)
        .send({ content: 'Edited' });
      expect(res.status).toBe(200);
      expect(res.body.data.message.content).toBe('Edited');
      expect(res.body.data.message.isEdited).toBe(true);
    });
  });

  describe('DELETE /api/messages/:id', () => {
    it('should soft delete own message', async () => {
      const sendRes = await request(app)
        .post('/api/messages')
        .set('Authorization', `Bearer ${token1}`)
        .send({ conversationId, content: 'To delete', messageType: 'text' });
      const messageId = sendRes.body.data.message._id;

      const res = await request(app)
        .delete(`/api/messages/${messageId}`)
        .set('Authorization', `Bearer ${token1}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
