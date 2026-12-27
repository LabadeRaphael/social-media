"use client";

import {
  Box,
  IconButton,
  TextField,
  Tooltip,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

import {
  Mic,
  Paperclip,
  Smile,
  Square,
  SendHorizontal,
} from "lucide-react";

import dynamic from "next/dynamic";

const Picker = dynamic(
  () => import("emoji-picker-react"),
  { ssr: false }
);

interface ChatInputProps {
  newMessage: string;
  setNewMessage: (value: string) => void;
  showEmojiPicker: boolean;
  setShowEmojiPicker: (value: boolean) => void;
  isRecording: boolean;
  isPreviewPlaying: boolean;
  onTyping: () => void;
  onSendMessage: (text: string) => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onEmojiSelect: (emoji: string) => void;
}

export default function ChatInput({
  newMessage,
  setNewMessage,
  showEmojiPicker,
  setShowEmojiPicker,
  isRecording,
  onTyping,
  onSendMessage,
  onStartRecording,
  onStopRecording,
  isPreviewPlaying,
  fileInputRef,
  onFileUpload,
  onEmojiSelect,
}: ChatInputProps) {
  const theme = useTheme();

  const isMobileOrTablet = useMediaQuery(
    theme.breakpoints.down("md")
  );

  const hasMessage = newMessage.trim().length > 0;

  const handleSend = () => {
    if (!hasMessage || isRecording) return;

    onSendMessage(newMessage);
  };

  return (
    <Box
      position="relative"
      display="flex"
      alignItems="center"
      gap={{ xs: 0.25, sm: 0.5 }}
      p={{ xs: 0.75, sm: 1 }}
      borderTop="1px solid"
      borderColor="divider"
      bgcolor="background.paper"
    >
      <Tooltip title="Emoji">
        <IconButton
          size="medium"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        >
          <Smile size={22} />
        </IconButton>
      </Tooltip>

      {showEmojiPicker && (
        <Box
          sx={{
            position: "absolute",
            bottom: "calc(100% + 8px)",
            left: 8,
            zIndex: 1200,
            maxWidth: "calc(100vw - 16px)",
          }}
        >
          <Picker onEmojiClick={(emojiData) => onEmojiSelect(emojiData.emoji)} />
        </Box>
      )}

      <input
        ref={fileInputRef}
        type="file"
        hidden
        onChange={onFileUpload}
      />

      <Tooltip title="Attach file">
        <IconButton
          size="medium"
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip size={22} />
        </IconButton>
      </Tooltip>

      <TextField
        fullWidth
        placeholder="Type a message..."
        variant="outlined"
        size="small"
        multiline
        maxRows={4}
        value={newMessage}
        onChange={(event) => {
          setNewMessage(event.target.value);
          onTyping();
        }}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            handleSend();
          }
        }}
        sx={{
          mx: 0.5,
          "& .MuiOutlinedInput-root": {
            borderRadius: 5,
            fontSize: { xs: "0.875rem", sm: "0.95rem" },
            py: 0.5,
          },
        }}
      />

      {hasMessage && !isRecording ? (
        <Tooltip title="Send message">
          <span>
            <IconButton
              color="primary"
              onClick={handleSend}
              disabled={!hasMessage}
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                "&:hover": {
                  bgcolor: "primary.dark",
                },
                "&.Mui-disabled": {
                  bgcolor: "action.disabledBackground",
                },
              }}
            >
              <SendHorizontal size={21} />
            </IconButton>
          </span>
        </Tooltip>
      ) : (
        <Tooltip
          title={
            isRecording
              ? "Stop recording"
              : "Start recording"
          }
        >
          <span>
            <IconButton
              color={isRecording ? "error" : "primary"}
              disabled={isPreviewPlaying}
              onClick={
                isRecording
                  ? onStopRecording
                  : onStartRecording
              }
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
              }}
            >
              {isRecording ? (
                <Square size={21} />
              ) : (
                <Mic size={22} />
              )}
            </IconButton>
          </span>
        </Tooltip>
      )}
    </Box>
  );
}