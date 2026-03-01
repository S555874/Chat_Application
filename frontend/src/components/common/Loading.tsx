import React from 'react';

const Loading: React.FC<{ fullScreen?: boolean; text?: string }> = ({
  fullScreen = false,
  text = 'Loading...',
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-gray-200 dark:border-gray-700" />
        <div className="absolute top-0 w-12 h-12 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 animate-pulse">{text}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        {content}
      </div>
    );
  }
  return <div className="flex items-center justify-center p-8">{content}</div>;
};

export default Loading;
