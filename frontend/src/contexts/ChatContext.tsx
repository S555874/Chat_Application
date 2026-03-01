import React, { createContext, useReducer, useCallback, useMemo } from 'react';
import api from '../api/axios';
import { Conversation, Message, ChatState, ApiResponse, PaginationInfo } from '../types';

interface ChatContextType extends ChatState {
  fetchConversations: () => Promise<void>;
  setActiveConversation: (conv: Conversation | null) => void;
  fetchMessages: (conversationId: string, page?: number) => Promise<PaginationInfo | undefined>;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, updates: Partial<Message>) => void;
  removeMessage: (messageId: string) => void;
  setTypingUser: (conversationId: string, userId: string) => void;
  clearTypingUser: (conversationId: string, userId: string) => void;
  createConversation: (participantId: string) => Promise<Conversation>;
}

type ChatAction =
  | { type: 'SET_CONVERSATIONS'; payload: Conversation[] }
  | { type: 'SET_ACTIVE'; payload: Conversation | null }
  | { type: 'SET_MESSAGES'; payload: Message[] }
  | { type: 'APPEND_MESSAGES'; payload: Message[] }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_MESSAGE'; payload: { id: string; updates: Partial<Message> } }
  | { type: 'REMOVE_MESSAGE'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_TYPING'; payload: { conversationId: string; userId: string } }
  | { type: 'CLEAR_TYPING'; payload: { conversationId: string; userId: string } }
  | { type: 'UPDATE_CONVERSATION'; payload: Partial<Conversation> & { _id: string } };

const initialState: ChatState = {
  conversations: [],
  activeConversation: null,
  messages: [],
  isLoading: false,
  error: null,
  typingUsers: {},
  onlineUsers: [],
};

const chatReducer = (state: ChatState, action: ChatAction): ChatState => {
  switch (action.type) {
    case 'SET_CONVERSATIONS':
      return { ...state, conversations: action.payload };
    case 'SET_ACTIVE':
      return { ...state, activeConversation: action.payload, messages: [] };
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };
    case 'APPEND_MESSAGES':
      return { ...state, messages: [...action.payload, ...state.messages] };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        conversations: state.conversations.map((c) =>
          c._id === (typeof action.payload.conversation === 'string'
            ? action.payload.conversation
            : action.payload.conversation)
            ? { ...c, lastMessage: action.payload }
            : c
        ),
      };
    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((m) =>
          m._id === action.payload.id ? { ...m, ...action.payload.updates } : m
        ),
      };
    case 'REMOVE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((m) =>
          m._id === action.payload
            ? { ...m, isDeleted: true, content: 'This message was deleted' }
            : m
        ),
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_TYPING': {
      const existing = state.typingUsers[action.payload.conversationId] || [];
      if (existing.includes(action.payload.userId)) return state;
      return {
        ...state,
        typingUsers: {
          ...state.typingUsers,
          [action.payload.conversationId]: [...existing, action.payload.userId],
        },
      };
    }
    case 'CLEAR_TYPING': {
      const current = state.typingUsers[action.payload.conversationId] || [];
      return {
        ...state,
        typingUsers: {
          ...state.typingUsers,
          [action.payload.conversationId]: current.filter((id) => id !== action.payload.userId),
        },
      };
    }
    case 'UPDATE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c._id === action.payload._id ? { ...c, ...action.payload } : c
        ),
      };
    default:
      return state;
  }
};

export const ChatContext = createContext<ChatContextType>({
  ...initialState,
  fetchConversations: async () => {},
  setActiveConversation: () => {},
  fetchMessages: async () => undefined,
  addMessage: () => {},
  updateMessage: () => {},
  removeMessage: () => {},
  setTypingUser: () => {},
  clearTypingUser: () => {},
  createConversation: async () => ({} as Conversation),
});

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const fetchConversations = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.get<ApiResponse<{ conversations: Conversation[] }>>(
        '/conversations'
      );
      if (data.success && data.data) {
        dispatch({ type: 'SET_CONVERSATIONS', payload: data.data.conversations });
      }
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load conversations' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const setActiveConversation = useCallback((conv: Conversation | null) => {
    dispatch({ type: 'SET_ACTIVE', payload: conv });
  }, []);

  const fetchMessages = useCallback(
    async (conversationId: string, page = 1): Promise<PaginationInfo | undefined> => {
      try {
        const { data } = await api.get(`/conversations/${conversationId}/messages`, {
          params: { page, limit: 30 },
        });
        if (data.success && data.data) {
          if (page === 1) {
            dispatch({ type: 'SET_MESSAGES', payload: data.data.messages });
          } else {
            dispatch({ type: 'APPEND_MESSAGES', payload: data.data.messages });
          }
          return data.pagination;
        }
      } catch {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load messages' });
      }
      return undefined;
    },
    []
  );

  const addMessage = useCallback((message: Message) => {
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const updateMessage = useCallback((messageId: string, updates: Partial<Message>) => {
    dispatch({ type: 'UPDATE_MESSAGE', payload: { id: messageId, updates } });
  }, []);

  const removeMessage = useCallback((messageId: string) => {
    dispatch({ type: 'REMOVE_MESSAGE', payload: messageId });
  }, []);

  const setTypingUser = useCallback((conversationId: string, userId: string) => {
    dispatch({ type: 'SET_TYPING', payload: { conversationId, userId } });
  }, []);

  const clearTypingUser = useCallback((conversationId: string, userId: string) => {
    dispatch({ type: 'CLEAR_TYPING', payload: { conversationId, userId } });
  }, []);

  const createConversation = useCallback(async (participantId: string): Promise<Conversation> => {
    const { data } = await api.post<ApiResponse<{ conversation: Conversation }>>(
      '/conversations',
      { participantId }
    );
    if (data.success && data.data) {
      await fetchConversations();
      return data.data.conversation;
    }
    throw new Error('Failed to create conversation');
  }, [fetchConversations]);

  const value = useMemo(() => ({
    ...state,
    fetchConversations,
    setActiveConversation,
    fetchMessages,
    addMessage,
    updateMessage,
    removeMessage,
    setTypingUser,
    clearTypingUser,
    createConversation,
  }), [state, fetchConversations, setActiveConversation, fetchMessages, addMessage, updateMessage, removeMessage, setTypingUser, clearTypingUser, createConversation]);

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
