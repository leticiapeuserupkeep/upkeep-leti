import React from 'react';

interface StoryLinkProps {
  path: string;
  children: React.ReactNode;
}

export const StoryLink = ({ path, children }: StoryLinkProps) => (
  <a
    href={`${process.env.STORYBOOK_BASE_PATH || '/'}?path=${path}`}
    target="_parent"
  >
    {children}
  </a>
);
