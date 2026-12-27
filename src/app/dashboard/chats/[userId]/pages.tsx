"use client";

import { Box, useMediaQuery } from "@mui/material";
import ChatWindow from "@/components/chat/chat-window";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedChat } from "@/redux/chats-slice";
import { useAllConversations } from "@/react-query/query-hooks";
import toast from "react-hot-toast";
import type { RootState } from "@/redux/store";
import { useParams } from "next/navigation";

export default function SpecificChatPage() {
  const { userId } = useParams<{ userId: string }>();
  const dispatch = useDispatch();
  const selectedChat = useSelector((state: RootState) => state.chatReducer.selectedChat);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("md"));
  const { data: conversation, isLoading, error } = useAllConversations();
  const [activeView, setActiveView] = useState<"chat" | "settings">("chat");
  // Display error toast if conversation fetch fails
  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to load conversation");
    }
  }, [error]);

  // Handle back navigation
  const handleBack = () => {
    dispatch(setSelectedChat(null));
  };

  if (!userId || isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <p>Loading chat...</p>
      </Box>
    );
  }

  if (error || !conversation) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <p>No conversation found</p>
      </Box>
    );
  }

  return (
    <ChatWindow
      selectedChat={selectedChat}
      onBack={handleBack}
      isMobile={isMobile}
      activeView={activeView}
      setActiveView={setActiveView}
    />
  );
}