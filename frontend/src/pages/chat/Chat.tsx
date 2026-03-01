import React from 'react';
import MainLayout from '../../components/layout/MainLayout';
import ChatWindow from '../../components/chat/ChatWindow';

const Chat: React.FC = () => {
  return (
    <MainLayout>
      <ChatWindow />
    </MainLayout>
  );
};

export default Chat;
