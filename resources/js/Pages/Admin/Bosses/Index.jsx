import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import SearchableSelect from '@/Components/SearchableSelect';
import Modal from '@/Components/Modal';
import { useState } from 'react';

const SPAWN_DIFFICULTIES = [
    { value: 'Somente Alta', label: 'Somente Alta' },
    { value: 'Média e Alta', label: 'Média e Alta' },
];

const SPAWN_MODES = [
    { value: 'Somente Grupo', label: 'Somente Grupo' },
    { value: 'Solo e Grupo', label: 'Solo e Grupo' },
];

function DiffBadge({ value }) {
    const cls = value === 'Média e Alta' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800';
    return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{value || '—'}</span>;
}

function ModeBadge({ value }) {
    const cls = value === 'Solo e Grupo' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700';
    return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{value || '—'}</span>;
}

export default function BossesIndex({ bosses, chapters }) {
    const [editingId, setEditingId] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const createForm = useForm({
        name: '',
        dusk_chapter_id: '',
        spawn_mode: 'Somente Grupo',
        spawn_qty: 'Somente Alta',
    });

    const editForm = useForm({
        name: '',
        dusk_chapter_id: '',
        spawn_mode: '',
        spawn_qty: '',
    });

    const chapterOptions = chapters.map((ch) => ({ value: ch.id, label: ch.name }));
    const modeOptions = SPAWN_MODES.map((m) => ({ value: m.value, label: m.label }));
    const diffOptions = SPAWN_DIFFICULTIES.map((d) => ({ value: d.value, label: d.label }));

    function handleCreate(e) {
        e.preventDefault();
        createForm.post(route('bosses.store'), {
            onSuccess: () => {
                createForm.reset();
                setIsCreateModalOpen(false);
            }
        });
    }
    function startEdit(boss) {
        setEditingId(boss.id);
        editForm.setData({
            name: boss.name,
            dusk_chapter_id: boss.dusk_chapter_id,
            spawn_mode: boss.spawn_mode || 'Somente Grupo',
            spawn_qty: boss.spawn_qty || 'Somente Alta',
        });
    }
    function handleUpdate(e, id) {
        e.preventDefault();
        editForm.put(route('bosses.update', id), { onSuccess: () => setEditingId(null) });
    }
    function handleDelete(id) {
        if (confirm('Tem certeza que deseja excluir este boss?')) router.delete(route('bosses.destroy', id));
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Bosses</h2>
                    <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
                        <span>+</span> Adicionar Boss
                    </Button>
                </div>
            }
        >
            <Head title="Bosses" />

            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Novo Boss</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <Label className="text-sm">Nome</Label>
                            <Input value={createForm.data.name} onChange={(e) => createForm.setData('name', e.target.value)} placeholder="Ex: Leão Insano" className="mt-1" autoFocus />
                        </div>
                        <div>
                            <Label className="text-sm">Capítulo</Label>
                            <div className="mt-1">
                                <SearchableSelect options={chapterOptions} value={createForm.data.dusk_chapter_id} onChange={(v) => createForm.setData('dusk_chapter_id', v)} placeholder="Selecione..." />
                            </div>
                        </div>
                        <div>
                            <Label className="text-sm">Modo</Label>
                            <div className="mt-1">
                                <SearchableSelect options={modeOptions} value={createForm.data.spawn_mode} onChange={(v) => createForm.setData('spawn_mode', v)} />
                            </div>
                        </div>
                        <div>
                            <Label className="text-sm">Dificuldade</Label>
                            <div className="mt-1">
                                <SearchableSelect options={diffOptions} value={createForm.data.spawn_qty} onChange={(v) => createForm.setData('spawn_qty', v)} />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                Criar Boss
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-4">
                    <Card className="bg-white shadow-sm">
                        <CardHeader className="py-3">
                            <CardTitle className="text-base">Bosses Cadastrados ({bosses.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            {bosses.length === 0 ? (
                                <p className="text-gray-500 text-sm">Nenhum boss cadastrado.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b text-left text-gray-500">
                                                <th className="p-2 font-medium">Nome</th>
                                                <th className="p-2 font-medium">Capítulo</th>
                                                <th className="p-2 font-medium">Modo</th>
                                                <th className="p-2 font-medium">Dificuldade</th>
                                                <th className="p-2 font-medium text-right">Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bosses.map((boss) => (
                                                <tr key={boss.id} className="border-b hover:bg-gray-50">
                                                    {editingId === boss.id ? (
                                                        <>
                                                            <td className="p-1"><Input value={editForm.data.name} onChange={(e) => editForm.setData('name', e.target.value)} className="h-8 text-sm" /></td>
                                                            <td className="p-1"><SearchableSelect options={chapterOptions} value={editForm.data.dusk_chapter_id} onChange={(v) => editForm.setData('dusk_chapter_id', v)} /></td>
                                                            <td className="p-1"><SearchableSelect options={modeOptions} value={editForm.data.spawn_mode} onChange={(v) => editForm.setData('spawn_mode', v)} /></td>
                                                            <td className="p-1"><SearchableSelect options={diffOptions} value={editForm.data.spawn_qty} onChange={(v) => editForm.setData('spawn_qty', v)} /></td>
                                                            <td className="p-1 text-right space-x-1">
                                                                <Button size="sm" className="h-7 text-xs" onClick={(e) => handleUpdate(e, boss.id)}>Salvar</Button>
                                                                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setEditingId(null)}>✕</Button>
                                                            </td>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <td className="p-2 font-medium text-gray-900">{boss.name}</td>
                                                            <td className="p-2 text-gray-600">{boss.chapter?.name}</td>
                                                            <td className="p-2"><ModeBadge value={boss.spawn_mode} /></td>
                                                            <td className="p-2"><DiffBadge value={boss.spawn_qty} /></td>
                                                            <td className="p-2 text-right space-x-1">
                                                                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => startEdit(boss)}>Editar</Button>
                                                                <Button variant="destructive" size="sm" className="h-7 text-xs" onClick={() => handleDelete(boss.id)}>Excluir</Button>
                                                            </td>
                                                        </>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
