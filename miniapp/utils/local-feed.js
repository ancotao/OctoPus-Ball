/**
 * 本地持久化：无后端时搭子需求、动态发布、报名状态写入 wx.storage
 */

function safeGet(key, defaultValue) {
  try {
    if (typeof wx === 'undefined' || typeof wx.getStorageSync !== 'function') {
      return defaultValue;
    }
    const v = wx.getStorageSync(key);
    if (v === '' || v === undefined || v === null) return defaultValue;
    return v;
  } catch {
    return defaultValue;
  }
}

function safeSet(key, value) {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(key, value);
    }
  } catch {
    /* ignore */
  }
}

export function loadMomentsExtra() {
  const v = safeGet('octopus_moments_extra', []);
  return Array.isArray(v) ? v : [];
}

export function saveMomentsExtra(list) {
  safeSet('octopus_moments_extra', list);
}

export function loadPartnersExtra() {
  const v = safeGet('octopus_partners_extra', []);
  return Array.isArray(v) ? v : [];
}

export function savePartnersExtra(list) {
  safeSet('octopus_partners_extra', list);
}

export function loadPartnerJoinedMap() {
  const v = safeGet('octopus_partner_joined', {});
  return v && typeof v === 'object' ? v : {};
}

export function markPartnerJoined(id) {
  const m = { ...loadPartnerJoinedMap() };
  m[id] = true;
  safeSet('octopus_partner_joined', m);
}

export function isPartnerJoined(id) {
  return !!loadPartnerJoinedMap()[id];
}
