// import api from '@/api/axios';
// import type { ApiResponse } from '@/api/types';

// // ─────────────────────────────────────────────────────────────────────────────
// // Chat Rooms
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * GET /chat/rooms
//  * Returns all chat rooms the logged-in user is a participant of.
//  */
// export async function getChatRooms(page = 1, limit = 20) {
//   try {
//     const { data } = await api.get<ApiResponse<{ rooms: any[] }>>(
//       '/chat/rooms',
//       {
//         params: { page, limit },
//       },
//     );
//     return data.data.rooms;
//   } catch (error) {
//     throw error;
//   }
// }

// /**
//  * GET /chat/rooms/:id
//  * Returns a single chat room by ID.
//  */
// export async function getChatRoomById(id: string) {
//   try {
//     const { data } = await api.get<ApiResponse<{ room: any }>>(
//       `/chat/rooms/${id}`,
//     );
//     return data.data.room;
//   } catch (error) {
//     throw error;
//   }
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Messages
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * GET /chat/rooms/:roomId/messages
//  * Returns paginated messages for a chat room.
//  */
// export async function getMessages(roomId: string, page = 1, limit = 50) {
//   try {
//     const { data } = await api.get<ApiResponse<{ messages: any[] }>>(
//       `/chat/rooms/${roomId}/messages`,
//       { params: { page, limit } },
//     );
//     return data.data.messages;
//   } catch (error) {
//     throw error;
//   }
// }

// /**
//  * POST /chat/rooms/:roomId/messages
//  * Sends a message in a chat room.
//  * If the room's hireStatus is "rejected", the backend should block this
//  * and return 403 so the UI can show "You cannot send messages here".
//  */
// export async function sendMessage(
//   roomId: string,
//   content: string,
//   messageType: 'text' | 'image' | 'file' = 'text',
//   mediaUrl?: string,
// ) {
//   try {
//     const { data } = await api.post<ApiResponse<{ message: any }>>(
//       `/chat/rooms/${roomId}/messages`,
//       { content, messageType, mediaUrl },
//     );
//     return data.data.message;
//   } catch (error) {
//     throw error;
//   }
// }

// /**
//  * PATCH /chat/rooms/:roomId/read
//  * Marks all messages in a room as read for the logged-in user.
//  */
// export async function markAsRead(roomId: string) {
//   try {
//     await api.patch(`/chat/rooms/${roomId}/read`);
//   } catch (error) {
//     throw error;
//   }
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Hire Flow
// // ─────────────────────────────────────────────────────────────────────────────

// /**
//  * POST /chat/hire-request
//  * User sends a hire request to a worker from their profile page.
//  * Creates (or reuses) a chat room and posts a "hire_request" system message.
//  * Also triggers a push notification to the worker.
//  *
//  * ⚠️  BACKEND REQUIRED – add this route if it doesn't exist yet:
//  *
//  *   router.post('/hire-request', protect, sendHireRequest);
//  *
//  *   Controller (sendHireRequest):
//  *     • Find or create a ChatRoom where participants = [userId, workerId].
//  *     • Set room.hireStatus = "pending".
//  *     • Insert a message of type "hire_request" with content = message.
//  *     • Send a push notification to the worker:
//  *         { title: "New Hire Request", body: `${user.name} wants to hire you`, type: "hire_request" }
//  *     • Return { chatRoom }.
//  */
// export async function sendHireRequest(workerId: string, message: string) {
//   try {
//     const { data } = await api.post<ApiResponse<{ chatRoom: any }>>(
//       '/chat/hire-request',
//       {
//         workerId,
//         message,
//       },
//     );
//     return data.data;
//   } catch (error) {
//     throw error;
//   }
// }

// /**
//  * PATCH /chat/rooms/:roomId/hire-response
//  * Worker accepts or rejects a hire request from within the chat room.
//  * Posts a system message ("hire_accepted" or "hire_rejected") in the room.
//  * Also triggers a push notification back to the user.
//  *
//  * ⚠️  BACKEND REQUIRED – add this route if it doesn't exist yet:
//  *
//  *   router.patch('/rooms/:roomId/hire-response', protect, respondToHireRequest);
//  *
//  *   Controller (respondToHireRequest):
//  *     • Find the ChatRoom by roomId; verify the logged-in user is the worker.
//  *     • Set room.hireStatus = accept ? "accepted" : "rejected".
//  *     • If rejected, also set room.blockedForUser = true so sendMessage
//  *       returns 403 for the user side.
//  *     • Insert a message of type accept ? "hire_accepted" : "hire_rejected"
//  *       with an appropriate content string.
//  *     • Send a push notification to the user:
//  *         accepted → { title: "Hire Accepted", body: `${worker.name} accepted your request`, type: "hire_response" }
//  *         rejected → { title: "Hire Rejected", body: `${worker.name} declined your request`, type: "hire_response" }
//  *     • Return { chatRoom }.
//  */
// export async function respondToHireRequest(roomId: string, accept: boolean) {
//   try {
//     const { data } = await api.patch<ApiResponse<{ chatRoom: any }>>(
//       `/chat/rooms/${roomId}/hire-response`,
//       { accept },
//     );
//     return data.data;
//   } catch (error) {
//     throw error;
//   }
// }
import api from '@/api/axios';
import type { ApiResponse } from '@/api/types';

export async function getChatRooms(page = 1, limit = 20) {
  try {
    const { data } = await api.get<ApiResponse<{ rooms: any[] }>>(
      '/chat/rooms',
      { params: { page, limit } },
    );
    return data.data.rooms;
  } catch (error) {
    throw error;
  }
}

export async function getChatRoomById(id: string) {
  try {
    const { data } = await api.get<ApiResponse<{ room: any }>>(
      `/chat/rooms/${id}`,
    );
    return data.data.room;
  } catch (error) {
    throw error;
  }
}

export async function getMessages(roomId: string, page = 1, limit = 50) {
  try {
    const { data } = await api.get<ApiResponse<{ messages: any[] }>>(
      `/chat/rooms/${roomId}/messages`,
      { params: { page, limit } },
    );
    return data.data.messages;
  } catch (error) {
    throw error;
  }
}

export async function sendMessage(
  roomId: string,
  content: string,
  messageType: 'text' | 'image' | 'file' = 'text',
  mediaUrl?: string,
) {
  try {
    const { data } = await api.post<ApiResponse<{ message: any }>>(
      `/chat/rooms/${roomId}/messages`,
      { content, messageType, mediaUrl },
    );
    return data.data.message;
  } catch (error) {
    throw error;
  }
}

export async function markAsRead(roomId: string) {
  try {
    await api.patch(`/chat/rooms/${roomId}/read`);
  } catch (error) {
    throw error;
  }
}

export async function sendHireRequest(workerId: string, message: string) {
  try {
    const { data } = await api.post<ApiResponse<{ chatRoom: any }>>(
      '/chat/hire-request',
      { workerId, message },
    );
    return data.data;
  } catch (error) {
    throw error;
  }
}

export async function respondToHireRequest(roomId: string, accept: boolean) {
  try {
    const { data } = await api.patch<ApiResponse<{ chatRoom: any }>>(
      `/chat/rooms/${roomId}/hire-response`,
      { accept },
    );
    return data.data;
  } catch (error) {
    throw error;
  }
}

export async function deleteChatRoom(roomId: string) {
  try {
    await api.delete(`/chat/rooms/${roomId}`);
  } catch (error) {
    throw error;
  }
}
