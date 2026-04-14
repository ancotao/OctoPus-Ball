/** 小程序展示层：段位、教练审核状态等中文映射 */

export function rankNameFromPoints(points) {
  const n = Number(points) || 0;
  if (n >= 5000) return '波波传奇';
  if (n >= 2000) return '场馆主宰';
  if (n >= 800) return '竞技精英';
  if (n >= 300) return '运动健将';
  return '波波萌新';
}

export function coachStatusLabel(status) {
  const m = {
    not_applied: '未申请',
    pending: '审核中',
    approved: '已认证',
    rejected: '未通过',
  };
  return m[status] || '未申请';
}
