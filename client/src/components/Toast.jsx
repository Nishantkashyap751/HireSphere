import { useEffect, useState } from 'react';

function ToastItem({ id, message, onRemove }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hide = setTimeout(() => setVisible(false), 3600);
    const remove = setTimeout(() => onRemove(id), 4000);
    return () => {
      clearTimeout(hide);
      clearTimeout(remove);
    };
  }, [id, onRemove]);

  return (
    <div
      className={`flex items-start gap-3 rounded-[8px] border border-[#D6DDD8] bg-white px-4 py-3 shadow-md transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0F5B4A]" />
      <p className="text-sm text-[#14201B] leading-snug">{message}</p>
    </div>
  );
}

export default function Toast({ toasts, onRemove }) {
  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} id={t.id} message={t.message} onRemove={onRemove} />
      ))}
    </div>
  );
}
