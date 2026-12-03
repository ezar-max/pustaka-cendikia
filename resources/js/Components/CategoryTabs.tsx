import type { ReactElement } from 'react';

export type CategoryTab = {
    id: number | null;
    name: string;
};

type CategoryTabsProps = {
    categories: CategoryTab[];
    selected: number | null;
    onSelect: (categoryId: number | null) => void;
};

export default function CategoryTabs({ categories, selected, onSelect }: CategoryTabsProps): ReactElement {
    return (
        <div aria-label="Filter kategori" className="flex gap-2 overflow-x-auto pb-2" role="tablist">
            {categories.map((category) => (
                <button
                    aria-selected={selected === category.id}
                    className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition ${
                        selected === category.id
                            ? 'bg-sky-800 text-white'
                            : 'border border-sky-200 bg-white/70 text-sky-900 hover:bg-white'
                    }`}
                    key={category.id ?? 'semua'}
                    onClick={() => onSelect(category.id)}
                    role="tab"
                    type="button"
                >
                    {category.name}
                </button>
            ))}
        </div>
    );
}
