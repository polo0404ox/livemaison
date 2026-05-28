const state = {
  streamer: {
    id: "admin-voyante",
    displayName: "Maman Voyante",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&fit=crop"
  },
  viewerCount: 0,
  usersBySocketId: new Map(),
  rolesByUsername: new Map(),
  bannedUsers: new Set(),
  messages: []
};

const MAX_MESSAGES = 150;

export function getPublicState() {
  return {
    streamer: state.streamer,
    viewerCount: state.viewerCount
  };
}

export function isBanned(username) {
  return state.bannedUsers.has(username.toLowerCase());
}

export function getRole(username) {
  return state.rolesByUsername.get(username.toLowerCase()) || "viewer";
}

export function setRole(username, role) {
  state.rolesByUsername.set(username.toLowerCase(), role);
}

export function banUser(username) {
  const key = username.toLowerCase();
  state.bannedUsers.add(key);
  state.rolesByUsername.delete(key);
  state.messages = state.messages.filter(
    (message) => message.username.toLowerCase() !== key
  );
}

export function registerConnection(socketId, username) {
  state.viewerCount += 1;
  state.usersBySocketId.set(socketId, username);
}

export function unregisterConnection(socketId) {
  const username = state.usersBySocketId.get(socketId);
  if (username) {
    state.usersBySocketId.delete(socketId);
  }
  state.viewerCount = Math.max(0, state.viewerCount - 1);
}

export function getMessages() {
  return state.messages;
}

export function addMessage(message) {
  state.messages.push(message);
  if (state.messages.length > MAX_MESSAGES) {
    state.messages = state.messages.slice(state.messages.length - MAX_MESSAGES);
  }
}

export function findUsernameBySocketId(socketId) {
  return state.usersBySocketId.get(socketId) || null;
}
