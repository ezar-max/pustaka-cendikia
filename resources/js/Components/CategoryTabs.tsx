import type { ReactElement } from 'react';

export type CategoryTab = {
    id: number | null;
    name: string;
};

type CategoryTabsProps = {
    categories: CategoryTab[];
    selected: number | null;
    onSelect: (categoryId: number | null) => void;
    variant?: 'default' | 'dashboard';
};

export default function CategoryTabs({
    categories,
    selected,
    onSelect,
    variant = 'default',
}: CategoryTabsProps): ReactElement {
    return (
        <div aria-label="Filter kategori" className="flex gap-2 overflow-x-auto pb-2" role="group">
            {categories.map((category) => (
                <button
                    aria-pressed={selected === category.id}
                    className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168AC1] ${
                        selected === category.id
                            ? variant === 'dashboard'
                                ? 'bg-[#102E4B] text-white shadow-sm shadow-[#102E4B]/15'
                                : 'bg-sky-800 text-white'
                            : variant === 'dashboard'
                                ? 'border border-[#D8E5EF] bg-white text-[#29465E] hover:border-[#9BCFE5] hover:bg-[#F4F7FB]'
                                : 'border border-sky-200 bg-white/70 text-sky-900 hover:bg-white'
                    }`}
                    key={category.id ?? 'semua'}
                    onClick={() => onSelect(category.id)}
                    type="button"
                >
                    {category.name}
                </button>
            ))}
        </div>
    );
}
