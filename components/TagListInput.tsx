"use client";

interface TagListInputProps {
  tags: string[];
  onChange: (index: number, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  placeholders?: string[];
  addLabel?: string;
}

export function TagListInput({
  tags,
  onChange,
  onAdd,
  onRemove,
  placeholders = [],
  addLabel = "키워드 추가",
}: TagListInputProps) {
  return (
    <div className="flex flex-col gap-2">
      {tags.map((tag, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-on-surface-variant/40 font-label-md text-label-md">
            #
          </span>
          <input
            className="flex-1 min-w-0 bg-surface-container-low/50 border-none focus:ring-1 focus:ring-primary-container rounded-lg px-3 py-2 text-on-surface placeholder:text-on-surface-variant/30 font-label-md text-label-md"
            placeholder={placeholders[i] ?? "키워드"}
            type="text"
            value={tag}
            onChange={(e) => onChange(i, e.target.value)}
          />
          <button
            type="button"
            onClick={() => onRemove(i)}
            className="text-on-surface-variant/40 hover:text-error transition-colors active:scale-90 shrink-0"
            aria-label="태그 입력칸 삭제"
          >
            <span className="material-symbols-outlined text-[18px]">
              close
            </span>
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        className="flex items-center justify-center gap-1 py-2 rounded-lg border border-dashed border-primary/30 text-primary/70 hover:bg-primary/10 hover:border-primary hover:text-primary transition-all active:scale-95 font-label-md text-label-md"
      >
        <span className="material-symbols-outlined text-[18px]">add</span>
        {addLabel}
      </button>
    </div>
  );
}
