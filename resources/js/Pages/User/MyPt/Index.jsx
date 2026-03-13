import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import SearchableSelect from '@/Components/SearchableSelect';
import Modal from '@/Components/Modal';
import { useState, useMemo } from 'react';

const CLASSES = ['WF', 'WB', 'EP', 'EA', 'MG', 'WR'];

const COLORS = {
    'green': 'bg-green-100 text-green-800 border-green-200',
    'blue': 'bg-blue-100 text-blue-800 border-blue-200',
    'gold': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'purple': 'bg-purple-100 text-purple-800 border-purple-200',
};

export default function MyPtIndex({ party, partyUsers, characters, allEquipments, chapters }) {
    const { auth } = usePage().props;
    const currentUserId = auth.user.id;

    const createCharForm = useForm({ name: '', class: 'WF' });
    const classOptions = CLASSES.map((c) => ({ value: c, label: c }));
    const eqOptions = allEquipments.map((eq) => ({
        value: eq.id,
        label: `${eq.name} ${eq.type ? `(${eq.type})` : ''} ${eq.level ? `Nv.${eq.level}` : ''}`
    }));

    const [addingEqTo, setAddingEqTo] = useState(null);
    const [selectedEqId, setSelectedEqId] = useState('');
    const [isNewCharModalOpen, setIsNewCharModalOpen] = useState(false);
    const [selectedChar, setSelectedChar] = useState(null);

    function handleCreateCharacter(e) {
        e.preventDefault();
        createCharForm.post(route('user.my_pt.store_character'), {
            onSuccess: () => {
                createCharForm.reset('name');
                setIsNewCharModalOpen(false);
            },
        });
    }

    function handleDeleteCharacter(id) {
        if (confirm('Tem certeza que deseja remover este personagem?')) {
            router.delete(route('user.my_pt.destroy_character', id));
        }
    }

    function handleAddEquipment(character) {
        if (!selectedEqId) return;
        const currentIds = character.equipments.map((e) => e.id);
        if (currentIds.includes(parseInt(selectedEqId))) return;

        router.put(route('user.my_pt.sync_equipments', character.id), {
            equipment_ids: [...currentIds, parseInt(selectedEqId)],
        }, {
            onSuccess: () => {
                setSelectedEqId('');
                setSelectedChar(null);
            }
        });
    }

    function handleRemoveEquipment(character, equipmentId) {
        const remainingIds = character.equipments.map((e) => e.id).filter(id => id !== equipmentId);
        router.put(route('user.my_pt.sync_equipments', character.id), {
            equipment_ids: remainingIds,
        }, {
            onSuccess: () => {
                setSelectedChar(null);
            }
        });
    }

    function handleLeaveParty() {
        if (confirm('Tem certeza que deseja sair desta Party? Seus personagens continuarão existindo, mas só você os verá.')) {
            router.post(route('parties.leave'));
        }
    }

    function handleUpdateInventory(materialId, quantity) {
        router.post(route('parties.update_material'), {
            material_id: materialId,
            quantity: parseInt(quantity) || 0
        }, {
            preserveScroll: true
        });
    }

    const aggregatedMaterials = useMemo(() => {
        const mats = {};
        characters.forEach(char => {
            char.equipments.forEach(eq => {
                eq.materials?.forEach(m => {
                    if (!mats[m.id]) {
                        mats[m.id] = { ...m, total_needed: 0, sources: [], have_quantity: 0 };
                    }
                    mats[m.id].total_needed += m.pivot?.quantity || 1;
                });
            });
        });

        party.dusk_materials?.forEach(pm => {
            if (mats[pm.id]) {
                mats[pm.id].have_quantity = pm.pivot.have_quantity;
            }
        });

        Object.values(mats).forEach(mat => {
            const sources = [];
            chapters.forEach(chapter => {
                // Parse "Capítulo 1" to "1"
                const match = chapter.name.match(/Cap[ií]tulo (\d+)/i);
                const chapterNum = match ? match[1] : '?';

                chapter.bosses?.forEach(boss => {
                    boss.drop_entries?.forEach(drop => {
                        if (drop.dusk_material_id === mat.id) {
                            const tier = drop.difficulty?.tier || '?';
                            sources.push({
                                label: `${chapterNum}-${tier} ${boss.spawn_mode} (${boss.name})`
                            });
                        }
                    });
                });
            });
            mat.sources = sources;
        });

        return Object.values(mats).sort((a, b) => b.total_needed - a.total_needed);
    }, [characters, chapters, party.dusk_materials]);

    // Group characters by user
    const charactersByUser = {};
    partyUsers.forEach(u => charactersByUser[u.id] = { user: u, characters: [] });
    characters.forEach(c => {
        if (charactersByUser[c.user_id]) charactersByUser[c.user_id].characters.push(c);
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Party: <span className="text-indigo-600">{party.name}</span>
                        </h2>
                        <span className="bg-gray-200 text-gray-800 text-xs font-mono px-2 py-1 rounded-md shadow-inner">
                            Convite: {party.invite_code}
                        </span>
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={() => setIsNewCharModalOpen(true)} className="gap-2">
                            <span>+</span> Meu Personagem
                        </Button>
                        <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={handleLeaveParty}>
                            Sair da Party
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title="Nossa PT" />

            {/* Modal para Gerenciar Personagem Específico */}
            <Modal show={!!selectedChar} onClose={() => setSelectedChar(null)} maxWidth="md">
                {selectedChar && (
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-medium text-gray-900 flex items-center gap-2">
                                <span className="bg-indigo-100 text-indigo-800 text-sm font-bold px-2 py-0.5 rounded shadow-sm border border-indigo-200">
                                    {selectedChar.class}
                                </span>
                                {selectedChar.name}
                            </h2>
                            {selectedChar.user_id === currentUserId && (
                                <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => {
                                    handleDeleteCharacter(selectedChar.id);
                                    setSelectedChar(null);
                                }}>
                                    Excluir
                                </Button>
                            )}
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-700 mb-3 border-b pb-1">Equipamentos Buscados</h3>
                                {selectedChar.equipments.length === 0 ? (
                                    <p className="text-sm text-gray-500 italic">Nenhum equipamento adicionado ainda.</p>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        {selectedChar.equipments.map(eq => (
                                            <div key={eq.id} className="flex justify-between items-center bg-gray-50 border rounded-md p-2.5 text-sm shadow-sm transition hover:bg-gray-100">
                                                <span className="font-medium text-gray-700">{eq.name}</span>
                                                {selectedChar.user_id === currentUserId && (
                                                    <button
                                                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                                                        onClick={() => handleRemoveEquipment(selectedChar, eq.id)}
                                                    >✕</button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {selectedChar.user_id === currentUserId && (
                                <div className="pt-4 border-t bg-gray-50/50 -mx-6 px-6 pb-2">
                                    <Label className="mb-2 block text-indigo-900 font-semibold">Adicionar Equipamento</Label>
                                    <div className="flex flex-col gap-3">
                                        <div className="overflow-visible z-50">
                                            <SearchableSelect
                                                options={eqOptions}
                                                value={selectedEqId}
                                                onChange={setSelectedEqId}
                                                placeholder="Buscar na forja..."
                                            />
                                        </div>
                                        <Button className="w-full shadow-sm" onClick={() => handleAddEquipment(selectedChar)}>Adicionar ao Personagem</Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            {/* Modal para Novo Personagem */}
            <Modal show={isNewCharModalOpen} onClose={() => setIsNewCharModalOpen(false)} maxWidth="sm">
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Novo Personagem</h2>
                    <form onSubmit={handleCreateCharacter} className="space-y-4">
                        <div>
                            <Label htmlFor="name">Nome do Personagem</Label>
                            <Input
                                id="name"
                                value={createCharForm.data.name}
                                onChange={(e) => createCharForm.setData('name', e.target.value)}
                                placeholder="Ex: Legolas"
                                className="mt-1"
                                autoFocus
                            />
                        </div>
                        <div>
                            <Label>Classe</Label>
                            <div className="mt-1">
                                <SearchableSelect
                                    options={classOptions}
                                    value={createCharForm.data.class}
                                    onChange={(v) => createCharForm.setData('class', v)}
                                />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={() => setIsNewCharModalOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createCharForm.processing}>
                                Criar Personagem
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">

                    {/* Novo Layout: Personagens em Cards Menores no Topo */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            Membros da Equipe <span className="text-sm font-normal text-gray-500">({characters.length} personagens rastreados)</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {Object.values(charactersByUser).map(({ user, characters: userChars }) => {
                                const isMe = user.id === currentUserId;
                                return (
                                    <Card key={user.id} className={`shadow-sm transition-all ${isMe ? 'border-indigo-400 bg-indigo-50/30 ring-1 ring-indigo-400/20' : 'bg-white hover:border-gray-300'}`}>
                                        <CardHeader className="py-2.5 bg-gray-50/80 border-b">
                                            <CardTitle className="text-sm text-gray-800 flex justify-between items-center">
                                                <span className="font-bold flex items-center gap-1.5">
                                                    {user.name}
                                                    {isMe && <span className="text-indigo-600 bg-indigo-100 px-1.5 rounded-sm text-[10px] font-bold block uppercase tracking-wider ml-1">Você</span>}
                                                </span>
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-3">
                                            {userChars.length === 0 ? (
                                                <p className="text-xs text-gray-400 italic text-center py-2">Nenhum personagem.</p>
                                            ) : (
                                                <div className="flex flex-wrap gap-2">
                                                    {userChars.map((char) => (
                                                        <button
                                                            key={char.id}
                                                            onClick={() => setSelectedChar(char)}
                                                            className="flex items-center gap-1.5 bg-white border border-gray-200 shadow-sm hover:border-indigo-400 hover:shadow hover:-translate-y-0.5 transition-all rounded px-2 py-1.5 text-xs text-left"
                                                        >
                                                            <span className="bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded text-[10px]">
                                                                {char.class}
                                                            </span>
                                                            <span className="font-semibold text-gray-700">{char.name}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>

                    {/* Tracker em destaque (Full Width) */}
                    <Card className="bg-white shadow-md border-orange-200">
                        <CardHeader className="py-4 bg-orange-50/80 border-b border-orange-200 rounded-t-lg">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="m16 10-4 4-4-4" /></svg>
                                </div>
                                <div>
                                    <CardTitle className="text-lg text-orange-900 font-bold tracking-tight">Objetivo da Party</CardTitle>
                                    <p className="text-sm text-orange-700 mt-0.5">Lista unificada de todos os materiais necessários para forjar os equipamentos da PT</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6">
                            {aggregatedMaterials.length === 0 ? (
                                <div className="text-center text-gray-500 py-16 flex flex-col items-center gap-4">
                                    <svg className="h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                    <p className="max-w-md text-gray-400">A Party não tem nenhum equipamento sendo rastreado no momento. Selecione personagens acima para adicionar itens.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {aggregatedMaterials.map(mat => {
                                        const colorClass = mat.color ? COLORS[mat.color] : 'bg-gray-100 text-gray-800 border-gray-200';
                                        const remaining = Math.max(0, mat.total_needed - (mat.have_quantity || 0));

                                        return (
                                            <div key={mat.id} className="flex flex-col md:flex-row gap-4 border border-gray-200 rounded-lg p-4 bg-white shadow-sm items-center hover:border-orange-300 transition-colors">

                                                {/* Left Box: Item Name & Sources */}
                                                <div className="flex-1 w-full">
                                                    <div className={`inline-block px-3 py-1 rounded-md text-sm font-bold mb-3 border ${colorClass}`}>
                                                        {mat.name}
                                                    </div>

                                                    <div className="flex flex-wrap gap-2 text-xs">
                                                        {mat.sources.length === 0 ? (
                                                            <span className="text-gray-500 italic">Origem desconhecida no banco de dados</span>
                                                        ) : (
                                                            mat.sources.map((src, i) => (
                                                                <span key={i} className="bg-orange-50 text-orange-900 border border-orange-200 px-2.5 py-1 rounded font-medium shadow-sm flex items-center gap-1.5">
                                                                    <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                                                                    {src.label}
                                                                </span>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Right Box: Counters & Input */}
                                                <div className="flex items-center gap-4 md:gap-8 bg-gray-50/80 p-3 lg:px-6 rounded-md border min-w-max justify-between w-full md:w-auto self-stretch md:self-auto">
                                                    <div className="text-center">
                                                        <span className="block text-[10px] uppercase text-gray-500 font-bold tracking-wider mb-1 mt-0.5">Na Bag (PT)</span>
                                                        <Input
                                                            type="number"
                                                            className="w-20 text-center h-9 font-bold text-base shadow-inner bg-white"
                                                            min="0"
                                                            defaultValue={mat.have_quantity || 0}
                                                            onBlur={(e) => handleUpdateInventory(mat.id, e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="text-center w-16">
                                                        <span className="block text-[10px] uppercase text-gray-500 font-bold tracking-wider mb-1">Precisa</span>
                                                        <span className="text-xl font-bold text-gray-900 leading-none">{mat.total_needed}</span>
                                                    </div>
                                                    <div className="text-center w-16">
                                                        <span className="block text-[10px] uppercase text-gray-500 font-bold tracking-wider mb-1">Falta</span>
                                                        <span className={`text-xl font-bold leading-none ${remaining === 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                            {remaining === 0 && <span className="text-base mr-1">✓</span>}
                                                            {remaining}
                                                        </span>
                                                    </div>
                                                </div>

                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
