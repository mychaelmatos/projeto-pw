import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import SearchableSelect from '@/Components/SearchableSelect';
import Modal from '@/Components/Modal';
import { useState } from 'react';

const TYPES = ['Arma', 'Capacete', 'Peito', 'Calça', 'Bota', 'Anel', 'Colar', 'Outro'];

export default function EquipmentsIndex({ equipments, allMaterials }) {
    const [editingId, setEditingId] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const typeOptions = TYPES.map((t) => ({ value: t, label: t }));
    const matOptions = allMaterials.map((m) => ({ value: m.id, label: `${m.name}${m.level ? ` (Nv.${m.level})` : ''}` }));

    const createForm = useForm({ name: '', type: 'Arma', level: '', recipe: [] });
    const editForm = useForm({ name: '', type: '', level: '', recipe: [] });

    function addRecipeItem(form) {
        form.setData('recipe', [...form.data.recipe, { dusk_material_id: '', quantity: 1 }]);
    }
    function updateRecipeItem(form, i, field, value) {
        const recipe = [...form.data.recipe];
        recipe[i][field] = value;
        form.setData('recipe', recipe);
    }
    function removeRecipeItem(form, i) {
        const recipe = [...form.data.recipe];
        recipe.splice(i, 1);
        form.setData('recipe', recipe);
    }

    function handleCreate(e) {
        e.preventDefault();
        createForm.post(route('equipments.store'), {
            onSuccess: () => {
                createForm.reset();
                setIsCreateModalOpen(false);
            }
        });
    }
    function startEdit(eq) {
        setEditingId(eq.id);
        editForm.setData({
            name: eq.name, type: eq.type || 'Arma', level: eq.level || '',
            recipe: eq.materials?.map((m) => ({ dusk_material_id: m.id, quantity: m.pivot?.quantity || 1 })) || [],
        });
    }
    function handleUpdate(e, id) {
        e.preventDefault();
        editForm.put(route('equipments.update', id), { onSuccess: () => setEditingId(null) });
    }
    function handleDelete(id) {
        if (confirm('Tem certeza que deseja excluir este equipamento?')) router.delete(route('equipments.destroy', id));
    }

    function RecipeEditor({ form }) {
        return (
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <Label className="text-xs font-semibold">Receita</Label>
                    <Button type="button" variant="outline" size="sm" className="h-6 text-xs" onClick={() => addRecipeItem(form)}>+ Material</Button>
                </div>
                {form.data.recipe.map((item, i) => (
                    <div key={i} className="flex gap-2 items-center">
                        <div className="flex-1">
                            <SearchableSelect
                                options={matOptions}
                                value={item.dusk_material_id}
                                onChange={(v) => updateRecipeItem(form, i, 'dusk_material_id', v)}
                                placeholder="Selecione material..."
                            />
                        </div>
                        <Input type="number" min="1" value={item.quantity} onChange={(e) => updateRecipeItem(form, i, 'quantity', e.target.value)} className="w-16 h-8 text-sm" placeholder="Qtd" />
                        <Button type="button" variant="destructive" size="sm" className="h-7 text-xs px-2" onClick={() => removeRecipeItem(form, i)}>✕</Button>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Equipamentos</h2>
                    <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
                        <span>+</span> Adicionar Equipamento
                    </Button>
                </div>
            }
        >
            <Head title="Equipamentos" />

            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="lg">
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Novo Equipamento</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="flex flex-wrap items-end gap-3">
                            <div className="flex-1 min-w-[180px]">
                                <Label className="text-sm">Nome</Label>
                                <Input value={createForm.data.name} onChange={(e) => createForm.setData('name', e.target.value)} placeholder="Ex: Espada Larga" className="mt-1" autoFocus />
                            </div>
                            <div className="w-[130px]">
                                <Label className="text-sm">Tipo</Label>
                                <div className="mt-1">
                                    <SearchableSelect options={typeOptions} value={createForm.data.type} onChange={(v) => createForm.setData('type', v)} />
                                </div>
                            </div>
                            <div className="w-[80px]">
                                <Label className="text-sm">Nível</Label>
                                <Input type="number" value={createForm.data.level} onChange={(e) => createForm.setData('level', e.target.value)} placeholder="80" className="mt-1" />
                            </div>
                        </div>

                        <div className="mt-4 p-4 border rounded-md bg-gray-50/50">
                            <RecipeEditor form={createForm} />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                Criar Equipamento
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-4">
                    <Card className="bg-white shadow-sm">
                        <CardHeader className="py-3">
                            <CardTitle className="text-base">Equipamentos Cadastrados ({equipments.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            {equipments.length === 0 ? (
                                <p className="text-gray-500 text-sm">Nenhum equipamento cadastrado.</p>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                    {equipments.map((eq) => (
                                        <div key={eq.id} className="border rounded-lg p-3">
                                            {editingId === eq.id ? (
                                                <form onSubmit={(e) => handleUpdate(e, eq.id)} className="space-y-3">
                                                    <div className="flex flex-wrap gap-2 items-end">
                                                        <div className="flex-1 min-w-[140px]">
                                                            <Label className="text-xs">Nome</Label>
                                                            <Input value={editForm.data.name} onChange={(e) => editForm.setData('name', e.target.value)} className="h-8 text-sm" />
                                                        </div>
                                                        <div className="w-[110px]">
                                                            <Label className="text-xs">Tipo</Label>
                                                            <SearchableSelect options={typeOptions} value={editForm.data.type} onChange={(v) => editForm.setData('type', v)} />
                                                        </div>
                                                        <div className="w-[70px]">
                                                            <Label className="text-xs">Nível</Label>
                                                            <Input type="number" value={editForm.data.level} onChange={(e) => editForm.setData('level', e.target.value)} className="h-8 text-sm" />
                                                        </div>
                                                    </div>
                                                    <RecipeEditor form={editForm} />
                                                    <div className="flex gap-2">
                                                        <Button type="submit" size="sm" className="h-7 text-xs">Salvar</Button>
                                                        <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => setEditingId(null)}>Cancelar</Button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{eq.name}</p>
                                                        <p className="text-xs text-gray-500">{eq.type || '—'} · Nv.{eq.level || '?'}</p>
                                                        {eq.materials?.length > 0 && (
                                                            <div className="mt-1.5 flex flex-wrap gap-1">
                                                                {eq.materials.map((m) => (
                                                                    <span key={m.id} className="inline-block px-1.5 py-0.5 bg-gray-100 rounded text-[11px] text-gray-700">
                                                                        {m.pivot?.quantity}x {m.name}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-1 shrink-0 ml-2">
                                                        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => startEdit(eq)}>Editar</Button>
                                                        <Button variant="destructive" size="sm" className="h-7 text-xs" onClick={() => handleDelete(eq.id)}>Excluir</Button>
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
