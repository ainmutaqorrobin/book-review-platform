import { ReactNode } from "react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

interface MessagePanelProps {
  title: string;
  description: string;
  children?: ReactNode;
}

/** Empty, signed-out and error states: what happened and one next step. */
export default function MessagePanel({
  title,
  description,
  children,
}: MessagePanelProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle className="font-serif text-2xl font-semibold tracking-normal">
          {title}
        </EmptyTitle>
        <EmptyDescription className="text-base">{description}</EmptyDescription>
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  );
}
