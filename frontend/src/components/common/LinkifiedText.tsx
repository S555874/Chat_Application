import React from 'react';
import Linkify from 'linkify-react';

interface LinkifiedTextProps {
  text: string;
  className?: string;
}

/**
 * Renders text with clickable links automatically detected.
 */
const LinkifiedText: React.FC<LinkifiedTextProps> = ({ text, className }) => {
  return (
    <Linkify
      as="span"
      options={{
        className: `${className || ''} underline break-all`,
        target: '_blank',
        rel: 'noopener noreferrer',
        defaultProtocol: 'https',
        validate: {
          url: (value: string) => /^https?:\/\//.test(value) || /^www\./.test(value),
          email: true,
        },
      }}
    >
      {text}
    </Linkify>
  );
};

export default LinkifiedText;
