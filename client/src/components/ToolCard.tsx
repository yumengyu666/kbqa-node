interface ToolCardProps {
  tool: string;
  args: Record<string, any>;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ToolCard({ tool, args, onConfirm, onCancel }: ToolCardProps) {
  return (
    <div className="tool-card">
      <div className="tool-card-header">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
        <span>即将执行「{tool}」</span>
      </div>
      <div className="tool-card-body">
        <pre>{JSON.stringify(args, null, 2)}</pre>
      </div>
      <div className="tool-card-actions">
        <button className="btn-confirm" onClick={onConfirm}>
          确认执行
        </button>
        <button className="btn-cancel" onClick={onCancel}>
          取消
        </button>
      </div>
    </div>
  );
}
