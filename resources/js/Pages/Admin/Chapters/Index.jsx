import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import Modal from '@/Components/Modal';
import { useState } from 'react';

const DEFAULT_DIFFICULTIES = [
    { tier: 1, name: 'Valorosos (74-79)' },
    { tier: 2, name: 'Heróicos (82-87)' },
    { tier: 3, name: 'Iluminados (90-95)' },
];

export default function ChaptersIndex({ chapters }) {
    const [editingId, setEditingId] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const createForm = useForm({
        name: '',
        difficulties: DEFAULT_DIFFICULTIES.map((d) => ({ ...d })),
    });

    const editForm = useForm({
        name: '',
        difficulties: [],
    });

    function handleCreate(e) {
        e.preventDefault();
        createForm.post(route('chapters.store'), {
            onSuccess: () => {
                createForm.setData({
                    name: '',
                    difficulties: DEFAULT_DIFFICULTIES.map((d) => ({ ...d })),
                });
                setIsCreateModalOpen(false);
            }
        });
    }

    function startEdit(chapter) {
        setEditingId(chapter.id);
        const diffs =
            chapter.difficulties && chapter.difficulties.length > 0
                ? chapter.difficulties.map((d) => ({ tier: d.tier, name: d.name }))
                : DEFAULT_DIFFICULTIES.map((d) => ({ ...d }));
        editForm.setData({
            name: chapter.name,
            difficulties: diffs,
        });
    }

    function handleUpdate(e, id) {
        e.preventDefault();
        editForm.put(route('chapters.update', id), {
            onSuccess: () => setEditingId(null),
        });
    }

    function handleDelete(id) {
        if (confirm('Tem certeza que deseja excluir este capítulo?')) {
            router.delete(route('chapters.destroy', id));
        }
    }

    function updateDifficulty(form, index, value) {
        const diffs = [...form.data.difficulties];
        diffs[index] = { ...diffs[index], name: value };
        form.setData('difficulties', diffs);
    }

    function DifficultyEditor({ form }) {
        return (
            <div className="space-y-2">
                <Label>Dificuldades (3 tiers)</Label>
                {form.data.difficulties.map((diff, i) => (
                    <div key={i} className="flex gap-2 items-center">
                        <span className="text-sm font-medium w-6 text-gray-500">{diff.tier}</span>
                        <Input
                            value={diff.name}
                            onChange={(e) => updateDifficulty(form, i, e.target.value)}
                            placeholder={DEFAULT_DIFFICULTIES[i]?.name || `Tier ${diff.tier}`}
                            className="flex-1"
                        />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Capítulos
                    </h2>
                    <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
                        <span>+</span> Adicionar Capítulo
                    </Button>
                </div>
            }
        >
            <Head title="Capítulos" />

            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Novo Capítulo</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <Label htmlFor="name">Nome do Capítulo</Label>
                            <Input
                                id="name"
                                value={createForm.data.name}
                                onChange={(e) => createForm.setData('name', e.target.value)}
                                placeholder='Ex: "Capítulo 2: Sinfonia do Destino"'
                                className="mt-1"
                                autoFocus
                            />
                        </div>

                        <DifficultyEditor form={createForm} />

                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                Criar Capítulo
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <Card className="bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-lg">Capítulos Cadastrados</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {chapters.length === 0 ? (
                                <p className="text-gray-500 text-sm">Nenhum capítulo cadastrado.</p>
                            ) : (
                                <div className="space-y-4">
                                    {chapters.map((chapter) => (
                                        <div key={chapter.id} className="border rounded-lg p-4">
                                            {editingId === chapter.id ? (
                                                <form onSubmit={(e) => handleUpdate(e, chapter.id)} className="space-y-4">
                                                    <div>
                                                        <Label>Nome do Capítulo</Label>
                                                        <Input
                                                            value={editForm.data.name}
                                                            onChange={(e) => editForm.setData('name', e.target.value)}
                                                        />
                                                    </div>

                                                    <DifficultyEditor form={editForm} />

                                                    <div className="flex gap-2">
                                                        <Button type="submit" size="sm" disabled={editForm.processing}>
                                                            Salvar
                                                        </Button>
                                                        <Button type="button" variant="outline" size="sm" onClick={() => setEditingId(null)}>
                                                            Cancelar
                                                        </Button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <p className="font-medium text-gray-900 text-lg">{chapter.name}</p>
                                                        {chapter.difficulties && chapter.difficulties.length > 0 && (
                                                            <div className="mt-1 flex gap-2 flex-wrap">
                                                                {chapter.difficulties
                                                                    .sort((a, b) => a.tier - b.tier)
                                                                    .map((d) => (
                                                                        <span
                                                                            key={d.id}
                                                                            className="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full"
                                                                        >
                                                                            Tier {d.tier}: {d.name}
                                                                        </span>
                                                                    ))}
                                                            </div>
                                                        )}
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {chapter.bosses_count} bosses
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button variant="outline" size="sm" onClick={() => startEdit(chapter)}>
                                                            Editar
                                                        </Button>
                                                        <Button variant="destructive" size="sm" onClick={() => handleDelete(chapter.id)}>
                                                            Excluir
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
