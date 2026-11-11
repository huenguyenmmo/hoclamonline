import React from "react";

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  clean?: boolean;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  className = "",
  clean = false,
  ...props
}) => {
  const paddingClass = clean ? "" : "px-4 sm:px-6 lg:px-8";
  return (
    <div
      className={`mx-auto max-w-[1240px] w-full ${paddingClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
