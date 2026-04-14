import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/toast-context';

export function CoachApplyPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [sports, setSports] = useState('');
  const [resume, setResume] = useState('');
  const [certificates, setCertificates] = useState('');

  const submit = () => {
    if (!sports.trim() || !resume.trim()) {
      showToast('请填写擅长球种与个人简历');
      return;
    }
    showToast('申请已提交，工作人员将在 3 个工作日内联系你');
    navigate(-1);
  };

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 pb-10 pt-2">
      <div className="rounded-3xl bg-surface-container-lowest p-6 shadow-[0_12px_32px_rgba(37,47,61,0.06)]">
        <h1 className="font-headline text-2xl font-black text-on-background">教练入驻申请</h1>
        <p className="mt-2 text-sm font-medium text-on-surface-variant">
          填写真实信息便于审核；当前原型仅演示流程，不接真实审核。
        </p>

        <label className="mt-6 block">
          <span className="text-xs font-bold text-on-surface-variant">擅长球种</span>
          <input
            value={sports}
            onChange={(e) => setSports(e.target.value)}
            placeholder="例如：网球、羽毛球"
            className="mt-2 w-full rounded-2xl border border-outline/20 bg-white px-4 py-3 text-on-background placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-xs font-bold text-on-surface-variant">个人简历</span>
          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="执教经历、学员案例等"
            rows={5}
            className="mt-2 w-full resize-none rounded-2xl border border-outline/20 bg-white px-4 py-3 text-on-background placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-xs font-bold text-on-surface-variant">资质证书（选填）</span>
          <input
            value={certificates}
            onChange={(e) => setCertificates(e.target.value)}
            placeholder="证书名称或编号"
            className="mt-2 w-full rounded-2xl border border-outline/20 bg-white px-4 py-3 text-on-background placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </label>

        <button
          type="button"
          onClick={submit}
          className="kinetic-gradient mt-8 w-full rounded-2xl py-4 font-headline text-sm font-black text-white shadow-lg shadow-primary/25 active:scale-[0.98] transition-transform"
        >
          提交申请
        </button>
      </div>
    </div>
  );
}
