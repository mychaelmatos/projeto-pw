import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Label } from '@/Components/ui/label';
import SearchableSelect from '@/Components/SearchableSelect';
import Modal from '@/Components/Modal';
import { useState } from 'react';

export default function DropsIndex({ drops, bosses, difficulties, materials }) {
    const [filterChapter, setFilterChapter] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const createForm = useForm({
        dusk_boss_id: '',
        dusk_difficulty_id: '',
        dusk_material_id: '',
    });

    function handleCreate(e) {
        e.preventDefault();
        createForm.post(route('drops.store'), {
            onSuccess: () => {
                createForm.reset();
                setIsCreateModalOpen(false);
            }
        });
    }
    function handleDelete(id) {
        if (confirm('Tem certeza que deseja remover este drop?')) router.delete(route('drops.destroy', id));
    }

    const chapters = [...new Map(bosses.map((b) => [b.chapter?.id, b.chapter])).values()].filter(Boolean);
    const chapterOptions = chapters.map((ch) => ({ value: ch.id, label: ch.name }));

    const selectedBoss = bosses.find((b) => b.id == createForm.data.dusk_boss_id);
    const filteredDifficulties = selectedBoss
        ? difficulties.filter((d) => d.dusk_chapter_id === selectedBoss.dusk_chapter_id)
        : difficulties;

    const bossOptions = bosses.map((b) => ({ value: b.id, label: `${b.name} (${b.chapter?.name || '?'})` }));
    const diffOptions = filteredDifficulties.map((d) => ({ value: d.id, label: `Tier ${d.tier}: ${d.name}` }));
    const matOptions = materials.map((m) => ({ value: m.id, label: `${m.name}${m.level ? ` (Nv.${m.level})` : ''}` }));

    const filteredDrops = filterChapter ? drops.filter((d) => d.boss?.chapter?.id == filterChapter) : drops;

    const dropsByBoss = {};
    filteredDrops.forEach((drop) => {
        const key = drop.boss?.name || 'Desconhecido';
        if (!dropsByBoss[key]) dropsByBoss[key] = { boss: drop.boss, items: [] };
        dropsByBoss[key].items.push(drop);
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Drops (Boss → Material)</h2>
                    <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
                        <span>+</span> Adicionar Drop
                    </Button>
                </div>
            }
        >
            <Head title="Drops" />

            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="sm">
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Novo Drop</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <Label className="text-sm">Boss</Label>
                            <div className="mt-1">
                                <SearchableSelect
                                    options={bossOptions}
                                    value={createForm.data.dusk_boss_id}
                                    onChange={(v) => createForm.setData((prev) => ({ ...prev, dusk_boss_id: v, dusk_difficulty_id: '' }))}
                                    placeholder="Selecione o boss..."
                                />
                            </div>
                        </div>
                        <div>
                            <Label className="text-sm">Dificuldade</Label>
                            <div className="mt-1">
                                <SearchableSelect
                                    options={diffOptions}
                                    value={createForm.data.dusk_difficulty_id}
                                    onChange={(v) => createForm.setData('dusk_difficulty_id', v)}
                                    placeholder="Selecione..."
                                />
                            </div>
                        </div>
                        <div>
                            <Label className="text-sm">Material</Label>
                            <div className="mt-1">
                                <SearchableSelect
                                    options={matOptions}
                                    value={createForm.data.dusk_material_id}
                                    onChange={(v) => createForm.setData('dusk_material_id', v)}
                                    placeholder="Selecione o material..."
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                Adicionar Drop
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-4">
                    <Card className="bg-white shadow-sm">
                        <CardHeader className="py-3">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-base">Drops Cadastrados ({drops.length})</CardTitle>
                                <div className="w-[200px]">
                                    <SearchableSelect
                                        options={[{ value: '', label: 'Todos capítulos' }, ...chapterOptions]}
                                        value={filterChapter}
                                        onChange={setFilterChapter}
                                        placeholder="Filtrar..."
                                    />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                            {Object.keys(dropsByBoss).length === 0 ? (
                                <p className="text-gray-500 text-sm">Nenhum drop cadastrado.</p>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                    {Object.entries(dropsByBoss).map(([bossName, { boss, items }]) => (
                                        <div key={bossName} className="border rounded-lg p-3">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span>👹</span>
                                                <h3 className="font-semibold text-gray-900 text-sm">{bossName}</h3>
                                                <span className="text-xs text-gray-400">({boss?.chapter?.name})</span>
                                            </div>
                                            <div className="space-y-1">
                                                {items.map((drop) => (
                                                    <div key={drop.id} className="flex items-center justify-between text-xs bg-gray-50 rounded px-2 py-1">
                                                        <div>
                                                            <span className="inline-block px-1.5 py-0.5 bg-indigo-100 text-indigo-800 rounded text-[10px] font-medium mr-1.5">
                                                                T{drop.difficulty?.tier}
                                                            </span>
                                                            <span className="text-gray-800">{drop.material?.name}</span>
                                                        </div>
                                                        <Button variant="destructive" size="sm" className="h-5 text-[10px] px-1.5" onClick={() => handleDelete(drop.id)}>✕</Button>
                                                    </div>
                                                ))}
                                            </div>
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
