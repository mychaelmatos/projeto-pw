import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import SearchableSelect from '@/Components/SearchableSelect';
import Modal from '@/Components/Modal';
import { useState } from 'react';

const COLORS = [
    { value: 'green', label: 'Verde', className: 'bg-green-100 text-green-800' },
    { value: 'blue', label: 'Azul', className: 'bg-blue-100 text-blue-800' },
    { value: 'gold', label: 'Dourado', className: 'bg-yellow-100 text-yellow-800' },
    { value: 'purple', label: 'Roxo', className: 'bg-purple-100 text-purple-800' },
];

function ColorBadge({ color }) {
    const c = COLORS.find((cl) => cl.value === color);
    if (!c) return <span className="text-gray-400">—</span>;
    return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${c.className}`}>{c.label}</span>;
}

export default function MaterialsIndex({ materials }) {
    const [editingId, setEditingId] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const colorOptions = COLORS.map((c) => ({ value: c.value, label: c.label }));

    const createForm = useForm({ name: '', level: '', color: 'green' });
    const editForm = useForm({ name: '', level: '', color: '' });

    function handleCreate(e) {
        e.preventDefault();
        createForm.post(route('materials.store'), {
            onSuccess: () => {
                createForm.reset();
                setIsCreateModalOpen(false);
            }
        });
    }
    function startEdit(mat) {
        setEditingId(mat.id);
        editForm.setData({ name: mat.name, level: mat.level || '', color: mat.color || 'green' });
    }
    function handleUpdate(e, id) {
        e.preventDefault();
        editForm.put(route('materials.update', id), { onSuccess: () => setEditingId(null) });
    }
    function handleDelete(id) {
        if (confirm('Tem certeza que deseja excluir este material?')) router.delete(route('materials.destroy', id));
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">Materiais</h2>
                    <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
                        <span>+</span> Adicionar Material
                    </Button>
                </div>
            }
        >
            <Head title="Materiais" />

            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="sm">
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Novo Material</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <Label className="text-sm">Nome</Label>
                            <Input value={createForm.data.name} onChange={(e) => createForm.setData('name', e.target.value)} placeholder="Ex: Carapaça do Leão" className="mt-1" autoFocus />
                        </div>
                        <div>
                            <Label className="text-sm">Nível</Label>
                            <Input type="number" value={createForm.data.level} onChange={(e) => createForm.setData('level', e.target.value)} placeholder="80" className="mt-1" />
                        </div>
                        <div>
                            <Label className="text-sm">Raridade</Label>
                            <div className="mt-1">
                                <SearchableSelect options={colorOptions} value={createForm.data.color} onChange={(v) => createForm.setData('color', v)} />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                Criar Material
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-4">
                    <Card className="bg-white shadow-sm">
                        <CardHeader className="py-3">
                            <CardTitle className="text-base">Materiais Cadastrados ({materials.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            {materials.length === 0 ? (
                                <p className="text-gray-500 text-sm">Nenhum material cadastrado.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b text-left text-gray-500">
                                                <th className="p-2 font-medium">Nome</th>
                                                <th className="p-2 font-medium w-20">Nível</th>
                                                <th className="p-2 font-medium w-24">Raridade</th>
                                                <th className="p-2 font-medium text-right w-36">Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {materials.map((mat) => (
                                                <tr key={mat.id} className="border-b hover:bg-gray-50">
                                                    {editingId === mat.id ? (
                                                        <>
                                                            <td className="p-1"><Input value={editForm.data.name} onChange={(e) => editForm.setData('name', e.target.value)} className="h-8 text-sm" /></td>
                                                            <td className="p-1"><Input type="number" value={editForm.data.level} onChange={(e) => editForm.setData('level', e.target.value)} className="h-8 text-sm" /></td>
                                                            <td className="p-1"><SearchableSelect options={colorOptions} value={editForm.data.color} onChange={(v) => editForm.setData('color', v)} /></td>
                                                            <td className="p-1 text-right space-x-1">
                                                                <Button size="sm" className="h-7 text-xs" onClick={(e) => handleUpdate(e, mat.id)}>Salvar</Button>
                                                                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setEditingId(null)}>✕</Button>
                                                            </td>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <td className="p-2 font-medium text-gray-900">{mat.name}</td>
                                                            <td className="p-2 text-gray-600">{mat.level || '—'}</td>
                                                            <td className="p-2"><ColorBadge color={mat.color} /></td>
                                                            <td className="p-2 text-right space-x-1">
                                                                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => startEdit(mat)}>Editar</Button>
                                                                <Button variant="destructive" size="sm" className="h-7 text-xs" onClick={() => handleDelete(mat.id)}>Excluir</Button>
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
