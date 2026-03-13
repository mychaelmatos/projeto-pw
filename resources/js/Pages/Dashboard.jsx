import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';

export default function Dashboard({ counts }) {
    const cards = [
        { title: 'Capítulos', count: counts.chapters, href: route('chapters.index'), icon: '📖' },
        { title: 'Bosses', count: counts.bosses, href: route('bosses.index'), icon: '👹' },
        { title: 'Materiais', count: counts.materials, href: route('materials.index'), icon: '💎' },
        { title: 'Equipamentos', count: counts.equipments, href: route('equipments.index'), icon: '⚔️' },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Painel Administrativo
                </h2>
            }
        >
            <Head title="Painel" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {cards.map((card) => (
                            <Link key={card.title} href={card.href} className="block transition-transform hover:scale-105">
                                <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium text-gray-500">
                                            {card.title}
                                        </CardTitle>
                                        <span className="text-2xl">{card.icon}</span>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold text-gray-900">
                                            {card.count}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Cadastrados
                                        </p>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
