import { createGuestSession, createInitialSession } from './flow.js';

const STORAGE_KEY = 'octopus-ball-miniapp-session';

let memorySession = null;

function hasWxStorage() {
  return typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function';
}

export function loadSession() {
  if (hasWxStorage()) {
    return wx.getStorageSync(STORAGE_KEY) || null;
  }
  return memorySession;
}

export function saveSession(session) {
  if (hasWxStorage()) {
    wx.setStorageSync(STORAGE_KEY, session);
  }
  memorySession = session;
  const app = typeof getApp === 'function' ? getApp() : null;
  if (app && app.globalData) {
    app.globalData.session = session;
  }
  return session;
}

export function clearSession() {
  if (hasWxStorage()) {
    wx.removeStorageSync(STORAGE_KEY);
  }
  memorySession = null;
  return null;
}

export function createAndSaveSession(seed) {
  const session = createInitialSession(seed);
  return saveSession(session);
}

export function createAndSaveGuestSession() {
  const session = createGuestSession();
  return saveSession(session);
}

export function updateSession(updater) {
  const current = loadSession();
  const next = updater(current);
  return saveSession(next);
}
