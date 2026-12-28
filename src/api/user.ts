// import { getMessages } from '@/api/user';
import { Message } from "@/types/messages";
import api from "./axiosInstance";
import { RequestEmailChangePayload } from "@/types/email-change";
import axios from "axios";
import { LoginPayload } from "@/types/login";
import { SignupPayload } from "../types/signup";
import { CurrentUser } from "@/types/current-user";


// const getUserToken = async () => {
//   console.log("get user trigger");

//   try {
//     const response = await api.get("/auth/token-info");
//     console.log("get user /auth/token-info", response);
//     return response.data;
//   } catch (error) {
//     if (
//       !axios.isAxiosError(error) ||
//       error.response?.status === 401
//     ) {
//       return null;
//     }
//     console.log("get user /auth/token-info error", error);
//     throw error;
//   }

//   try {
//     const response = await api.post("/auth/refresh-token");
//     console.log("get user /auth/refresh-token", response);
//     return response.data;
//   } catch (error) {
//     if (
//       axios.isAxiosError(error) &&
//       error.response?.status === 401
//     ) {
//       console.log("get user /auth/refresh-token error", error);
//       return null;
//     }
//     console.log("error", error);
//     throw error;
//   }
// };

const getUserToken = async () => {
  console.log("get user trigger");

  try {
    const response = await api.get("/auth/token-info");

    console.log("get user /auth/token-info", response);

    return response.data;
  } catch (error: unknown) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      return null;
    }

    console.log("get user /auth/token-info error", error);
    throw error;
  }
};


const signupUser = async (values: SignupPayload) => {
  try {
    const response = await api.post("/auth/signup", values);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error;
  }
};

const loginUser = async (values: LoginPayload) => {
  try {
    const response = await api.post("/auth/login", values);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error;
  }
};
const recoverAccount = async (email: string) => {
  try {
    const response = await api.post("/auth/recover-account", {
      email,
    });
    console.log(response);

    return response.data;
  } catch (error: any) {
    throw error.response?.data || error;
  }

};

const getCurrentUser = async() : Promise<CurrentUser | null> => {
  try {
    const response = await api.get<CurrentUser | null>("/users/profile");
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const getAllUsers = async (searchKey?: string) => {
  try {
    const response = await api.get("/users/search", {
      params: {
        userName: searchKey,
      },
    });
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const blockUser = async (targetUserId?: string) => {
  try {
    console.log("Block user", targetUserId);
    const response = await api.post(`/users/block/${targetUserId}`);
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const unblockUser = async (blockedUserId?: string) => {
  try {
    console.log("Block user", blockedUserId);

    const response = await api.post(`/users/unblock/${blockedUserId}`);
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const clearChat = async (conversationId?: string) => {
  try {
    console.log("Block user", conversationId);

    const response = await api.post(`/conversations/${conversationId}/clear-chat`);
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const getAllConversations = async () => {
  try {
    const response = await api.get("/conversations/current-user");
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const createNewConversations = async (data?: { participantIds: string[] }) => {
  console.log(data);

  try {
    const response = await api.post("/new-conversations", {
      participants: data?.participantIds
    });
    console.log("response", response);
    return response.data.saveConversation

  } catch (error: any) {
    throw error.response?.data || error;
  }
}
const sendMessage = async (messageDetails: Message) => {
  console.log(messageDetails);

  try {
    const response = await api.post("/messages", messageDetails);
    console.log("response", response);

    return response.data.saveConversation

  } catch (error: any) {
    console.log(error);

    throw error.response?.data || error;
  }
}

const resetUnreadCount = async (conversationId?: string) => {
  try {
    const response = await api.patch(`/conversations/${conversationId}/unread/reset`);
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const markMessagesAsRead = async (conversationId: string) => {
  try {
    const response = await api.post("/mark-read", { conversationId });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error;
  }
};

const getMessages = async (conversationId?: string) => {
  console.log("🔥 GET MESSAGES");
  try {
    const response = await api.get(`/conversations/${conversationId}/messages`);
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}


const loadOlderMessages = async (conversationId: string, skip: number) => {
  try {
    const response = await api.get(`/conversations/${conversationId}/messages?skip=${skip}`);
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
};
const searchConversationMessages = async (conversationId: string, search: string
) => {
  console.log("search", conversationId, search);

  try {
    const response = await api.get(`/conversations/${conversationId}/messages/search`,
      {
        params: {
          q: search,
        },
      }
    );
    console.log("search response", response.data);

    return response.data;
  } catch (error: any) {
    console.log("Search error", error.response?.data);

    throw error.response?.data || error;
  }
};
const sendAudio = async (formData: any) => {
  try {

    const response = await api.post('/messages/voice', formData
    );
    // console.log("voice",response.data);

    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}
const sendDocument = async (formData: any) => {
  try {

    const response = await api.post('/messages/document', formData
    );
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}
const updateUser = async (formData: any) => {
  try {

    const response = await api.put('/users/update', formData);
    return response.data

  } catch (error: any) {
    console.log("error", error);

    throw error.response?.data || error;
  }

}

const logOut = async () => {
  try {

    const response = await api.post('/auth/logout');
    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }

}

const deleteAccount = async (password: string) => {
  try {

    const response = await api.delete('/users/delete-account', { data: { password } });
    console.log("the response", response.data);

    return response.data

  } catch (error: any) {

    throw error.response?.data || error;
  }

}

const requestEmailChange = async (requestEmailDetails: RequestEmailChangePayload) => {
  try {
    console.log("requestEmailDetails", requestEmailDetails);

    const response = await api.post('/auth/request-email-change', requestEmailDetails);
    console.log(response.data);

    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }
}

const verifyRecoverAccount = async (token?: string) => {
  try {
    const response = await api.post("/auth/recover-account-verify", { token });
    console.log(response.data);

    return response.data

  } catch (error: any) {
    throw error.response?.data || error;

  }
}

const verifyEmailChange = async (token: string) => {
  try {

    const response = await api.post('/auth/verify-email-change', { token });
    console.log("verify response", response.data);

    return response.data

  } catch (error: any) {
    throw error.response?.data || error;
  }

}

const verifyEmail = async (token: string) => {
  try {
    const response = await api.post("/auth/verify-email", {
      token,
    });
    console.log("verifyEmail", response.data);

    return response.data;
  } catch (error: any) {
    console.log("verifyEmail", error);
    throw error.response?.data || error;
  }
};

// const verifyEmail = async (token: string) => {
//   try {
//     const response = await api.post("/auth/verify-email", {
//       token,
//     });

//     console.log("API RESPONSE:", response.data);

//     return response.data;
//   } catch (error: any) {
//     console.log("API ERROR:", error);
//     throw error.response?.data || error;
//   } finally {
//     console.log("VERIFY EMAIL REQUEST FINISHED");
//   }
// };

const resendVerification = async (email: string) => {
  try {
    const response = await api.post("/auth/resend-verification", {
      email,
    });

    return response.data;
  } catch (error: any) {
    throw error.response?.data || error;
  }
};

const requestGoogleAccountLink = async (password: string) => {
  try {
    const response = await api.post("/auth/google/link/request", {
      password,
    });

    return response.data;
  } catch (error: any) {
    throw error.response?.data || error;
  }
};

export {
  getCurrentUser, signupUser, loginUser,
  recoverAccount, getAllUsers,
  getAllConversations, createNewConversations,
  sendMessage, resetUnreadCount,
  getMessages, loadOlderMessages,
  markMessagesAsRead,
  sendAudio, sendDocument,
  updateUser, blockUser,
  unblockUser, clearChat,
  logOut, deleteAccount,
  requestEmailChange, verifyRecoverAccount,
  verifyEmailChange, verifyEmail, resendVerification,
  getUserToken, searchConversationMessages, requestGoogleAccountLink
}