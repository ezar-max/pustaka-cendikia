import type { ReactElement } from 'react';

type AuthSidePanelProps = {
    description: string;
    items: string[];
};

export default function AuthSidePanel({ description, items }: AuthSidePanelProps): ReactElement {
    return (
        <aside className="relative hidden min-h-[800px] overflow-hidden bg-sky-100 px-14 py-16 lg:flex lg:flex-col lg:justify-center xl:px-[7rem]">
            <div aria-hidden="true" className="absolute -left-24 bottom-[-10rem] h-80 w-80 rounded-full border border-sky-300/30" />
            <div aria-hidden="true" className="absolute right-[-8rem] top-[-8rem] h-72 w-72 rounded-full border border-white/50" />
            <div className="relative max-w-[32rem]">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-800">Perpustakaan digital</p>
                <p className="mt-5 text-4xl font-bold tracking-tight text-sky-950 xl:text-5xl">Pustaka Cendikia</p>
                <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 xl:text-lg">{description}</p>
                <ul className="mt-7 space-y-3 text-sm text-slate-600 xl:text-base">
                    {items.map((item) => (
                        <li className="flex items-start gap-3" key={item}>
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-700" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </aside>
    );
}
