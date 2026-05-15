import { apiFetch, clearAuthSession, getStoredUser, setAuthSession, setStoredUser } from './httpClient';
import { mapUserProfile } from './mappers';

const USER_CACHE_KEY = 'cs_user_directory';

function getCachedUsers() {
  return JSON.parse(localStorage.getItem(USER_CACHE_KEY) || '[]');
}

function setCachedUsers(users) {
  localStorage.setItem(USER_CACHE_KEY, JSON.stringify(users));
}

export const authService = {
  async register({ username, email, password, fullName }) {
    await apiFetch('/api/v1/auth/register', {
      method: 'POST',
      auth: false,
      body: { username, email, password, fullName },
    });

    return this.login({ email, password });
  },

  async login({ email, password }) {
    const auth = await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    });

    setAuthSession(auth.token);
    const user = await this.getProfile();
    setAuthSession(auth.token, user);
    return { user, token: auth.token };
  },

  async loginOAuth(provider, payload = {}) {
    let auth;

    if (provider?.toLowerCase() === 'google') {
      auth = await apiFetch('/api/v1/auth/google', {
        method: 'POST',
        auth: false,
        body: {
          credential: payload.credential,
        },
      });
    } else if (provider?.toLowerCase() === 'github') {
      auth = await apiFetch('/api/v1/auth/github', {
        method: 'POST',
        auth: false,
        body: {
          code: payload.code,
          redirectUri: payload.redirectUri,
        },
      });
    } else {
      throw new Error(`${provider} login is not connected to the backend yet`);
    }

    setAuthSession(auth.token);
    const user = await this.getProfile();
    setAuthSession(auth.token, user);
    return { user, token: auth.token };
  },

  async logout() {
    try {
      await apiFetch('/api/v1/auth/logout', { method: 'POST' });
    } finally {
      clearAuthSession();
    }
  },

  getCurrentUser() {
    return getStoredUser();
  },

  async validateToken() {
    if (!getStoredUser() && !localStorage.getItem('cs_auth_token')) {
      return null;
    }

    try {
      const user = await this.getProfile();
      setStoredUser(user);
      return user;
    } catch {
      clearAuthSession();
      return null;
    }
  },

  async getProfile() {
    const profile = await apiFetch('/api/v1/auth/profile');
    const user = mapUserProfile(profile);
    setStoredUser(user);
    return user;
  },

  async updateProfile(_userId, updates) {
    const profile = await apiFetch('/api/v1/auth/profile', {
      method: 'PUT',
      body: {
        username: updates.username,
        fullName: updates.fullName,
        email: updates.email,
        bio: updates.bio ?? '',
        profilePicUrl: updates.profilePicUrl ?? '',
      },
    });

    const user = mapUserProfile(profile);
    setStoredUser(user);
    return user;
  },

  async changePassword(_userId, oldPassword, newPassword) {
    await apiFetch('/api/v1/auth/password', {
      method: 'PUT',
      body: {
        currentPassword: oldPassword,
        newPassword,
      },
    });
    return true;
  },

  async resetPassword(email, newPassword) {
    await apiFetch('/api/v1/auth/forgot-password', {
      method: 'POST',
      auth: false,
      body: {
        email,
        newPassword,
      },
    });
    return true;
  },

  async getUserById(userId) {
    const profile = await apiFetch(`/api/v1/auth/profile/id/${userId}`, { auth: false });
    const user = mapUserProfile(profile);
    const cachedUsers = getCachedUsers();
    if (!cachedUsers.some(item => item.userId === user.userId)) {
      setCachedUsers([...cachedUsers, user]);
    }
    return user;
  },

  async getUserByUsername(username) {
    const profile = await apiFetch(`/api/v1/auth/profile/${encodeURIComponent(username)}`, { auth: false });
    return mapUserProfile(profile);
  },

  async getUsersByIds(userIds) {
    return Promise.all(userIds.map(id => this.getUserById(id)));
  },

  async searchUsers(query) {
    const users = await apiFetch(`/api/v1/auth/search?keyword=${encodeURIComponent(query)}`);
    return users.map(mapUserProfile);
  },

  async getAllUsers() {
    const users = await apiFetch('/api/v1/admin/users');
    const mapped = users.map(mapUserProfile);
    setCachedUsers(mapped);
    return mapped;
  },

  getCachedUserById(userId) {
    return getCachedUsers().find(user => user.userId === userId) || null;
  },

  async deactivateAccount() {
    await apiFetch('/api/v1/auth/deactivate', { method: 'PUT' });
    clearAuthSession();
    return true;
  },
};
