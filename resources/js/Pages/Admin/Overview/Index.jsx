import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Input } from '@/Components/ui/input';
import SearchableSelect from '@/Components/SearchableSelect';
import Modal from '@/Components/Modal';
import { Button } from '@/Components/ui/button';
import { useState } from 'react';

export default function OverviewIndex({ chapters, equipments }) {
    const [activeTab, setActiveTab] = useState(chapters.length > 0 ? chapters[0].id : null);
    const [selectedEquipId, setSelectedEquipId] = useState('');
    const [owned, setOwned] = useState({}); // { materialId: quantityOwned }
    const [isTrackerModalOpen, setIsTrackerModalOpen] = useState(false);

    const activeChapter = chapters.find((c) => c.id === activeTab);
    const selectedEquip = equipments.find((e) => e.id == selectedEquipId);

    // Build needed materials map: { materialId: { name, level, color, needed, owned } }
    const neededMaterials = {};
    if (selectedEquip && selectedEquip.materials) {
        selectedEquip.materials.forEach((mat) => {
            const needed = mat.pivot?.quantity || 0;
            const ownedQty = parseInt(owned[mat.id]) || 0;
            const missing = Math.max(0, needed - ownedQty);
            neededMaterials[mat.id] = {
                id: mat.id,
                name: mat.name,
                level: mat.level,
                color: mat.color,
                needed,
                owned: ownedQty,
                missing,
            };
        });
    }

    // Set of material IDs that are still missing (for highlighting)
    const missingMaterialIds = new Set(
        Object.values(neededMaterials).filter((m) => m.missing > 0).map((m) => m.id)
    );

    function updateOwned(matId, value) {
        setOwned((prev) => ({ ...prev, [matId]: value }));
    }

    const selectClass = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Tabela de Dusks
                    </h2>
                    <Button onClick={() => setIsTrackerModalOpen(true)} className="gap-2" variant="outline">
                        🔍 Rastrear Equipamento {selectedEquip && `(${selectedEquip.name})`}
                    </Button>
                </div>
            }
        >
            <Head title="Tabela de Dusks" />

            <Modal show={isTrackerModalOpen} onClose={() => setIsTrackerModalOpen(false)} maxWidth="2xl">
                <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-medium text-gray-900">Rastreador de Equipamento</h2>
                        <Button variant="ghost" size="sm" onClick={() => setIsTrackerModalOpen(false)}>✕</Button>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            🔍 Selecione um Equipamento
                        </label>
                        <SearchableSelect
                            options={[
                                { value: '', label: 'Nenhum' },
                                ...equipments.map((eq) => ({
                                    value: eq.id,
                                    label: `${eq.name}${eq.type ? ` (${eq.type})` : ''}${eq.level ? ` Nv.${eq.level}` : ''}`,
                                }))
                            ]}
                            value={selectedEquipId}
                            onChange={(v) => { setSelectedEquipId(v); setOwned({}); }}
                            placeholder="Pesquisar..."
                        />
                    </div>

                    {selectedEquip && Object.keys(neededMaterials).length > 0 && (
                        <div className="mt-6 border-t pt-4">
                            <h3 className="text-sm font-semibold text-gray-700 mb-2 mt-2">
                                📋 Receita: {selectedEquip.name}
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50">
                                            <th className="border px-3 py-1.5 text-left font-medium text-gray-600">Material</th>
                                            <th className="border px-3 py-1.5 text-center font-medium text-gray-600 w-20">Precisa</th>
                                            <th className="border px-3 py-1.5 text-center font-medium text-gray-600 w-24">Já tenho</th>
                                            <th className="border px-3 py-1.5 text-center font-medium text-gray-600 w-20">Falta</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Object.values(neededMaterials).map((mat) => {
                                            const dotColor = {
                                                green: 'bg-green-500',
                                                blue: 'bg-blue-500',
                                                gold: 'bg-yellow-500',
                                                purple: 'bg-purple-500',
                                            }[mat.color] || 'bg-gray-400';
                                            return (
                                                <tr key={mat.id} className={mat.missing === 0 ? 'bg-green-50' : ''}>
                                                    <td className="border px-3 py-1.5">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColor}`} />
                                                            <span className="font-medium text-gray-800">
                                                                {mat.name}
                                                                {mat.level ? ` (${mat.level})` : ''}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="border px-3 py-1.5 text-center font-semibold">{mat.needed}</td>
                                                    <td className="border px-1 py-1">
                                                        <Input
                                                            type="number"
                                                            min="0"
                                                            max={mat.needed}
                                                            value={owned[mat.id] || ''}
                                                            onChange={(e) => updateOwned(mat.id, e.target.value)}
                                                            className="h-7 text-center text-sm"
                                                            placeholder="0"
                                                        />
                                                    </td>
                                                    <td className={`border px-3 py-1.5 text-center font-bold ${mat.missing === 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {mat.missing === 0 ? '✓' : mat.missing}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            {Object.values(neededMaterials).every((m) => m.missing === 0) && (
                                <div className="mt-3 px-3 py-2 bg-green-100 border border-green-300 rounded-lg text-sm font-semibold text-green-800">
                                    🎉 Você já tem todos os materiais necessários!
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Modal>

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-4">

                    {/* Abas dos Capítulos */}
                    {chapters.length > 0 && (
                        <>
                            <div className="flex flex-wrap gap-2">
                                {chapters.map((chapter) => (
                                    <button
                                        key={chapter.id}
                                        onClick={() => setActiveTab(chapter.id)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === chapter.id
                                            ? 'bg-gray-900 text-white shadow-sm'
                                            : 'bg-white text-gray-600 hover:bg-gray-100 border'
                                            }`}
                                    >
                                        {chapter.name}
                                    </button>
                                ))}
                            </div>

                            {activeChapter && (
                                <ChapterTable
                                    chapter={activeChapter}
                                    missingMaterialIds={missingMaterialIds}
                                    neededMaterials={neededMaterials}
                                />
                            )}
                        </>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

function ChapterTable({ chapter, missingMaterialIds, neededMaterials }) {
    const difficulties = chapter.difficulties || [];
    const bosses = chapter.bosses || [];
    const hasTracker = missingMaterialIds.size > 0;

    return (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="bg-amber-100 border-b-2 border-amber-300 py-3 px-4 text-center">
                <h2 className="text-xl font-bold text-gray-800 underline">
                    {chapter.name}
                </h2>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                    <thead>
                        <tr className="bg-amber-50 border-b-2 border-amber-200">
                            <th className="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700 w-[140px]">
                                Boss
                            </th>
                            <th className="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700 w-[90px]">
                                Modo
                            </th>
                            <th className="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700 w-[90px]">
                                Qtde Boss
                            </th>
                            {difficulties.map((d) => (
                                <th
                                    key={d.id}
                                    className="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700"
                                >
                                    <span className="block text-base">{d.tier}</span>
                                    <span className="block text-xs font-normal text-gray-500">{d.name}</span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {bosses.length === 0 ? (
                            <tr>
                                <td colSpan={3 + difficulties.length} className="p-4 text-center text-gray-400">
                                    Nenhum boss cadastrado.
                                </td>
                            </tr>
                        ) : (
                            bosses.map((boss) => (
                                <BossRow
                                    key={boss.id}
                                    boss={boss}
                                    difficulties={difficulties}
                                    missingMaterialIds={missingMaterialIds}
                                    neededMaterials={neededMaterials}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function BossRow({ boss, difficulties, missingMaterialIds, neededMaterials }) {
    const drops = boss.drop_entries || [];

    const dropsByDiff = {};
    difficulties.forEach((d) => {
        dropsByDiff[d.id] = [];
    });
    drops.forEach((drop) => {
        if (drop.difficulty && dropsByDiff[drop.difficulty.id] !== undefined) {
            dropsByDiff[drop.difficulty.id].push(drop);
        }
    });

    // Check if this boss has any relevant missing drops
    const hasRelevantDrop = missingMaterialIds.size > 0 && drops.some(
        (drop) => drop.material && missingMaterialIds.has(drop.material.id)
    );

    return (
        <tr className={`border-b ${hasRelevantDrop ? 'bg-yellow-50' : 'hover:bg-gray-50'}`}>
            <td className="border border-gray-300 px-3 py-3 text-center align-middle">
                <span className={`font-semibold ${hasRelevantDrop ? 'text-red-700' : 'text-indigo-700'}`}>
                    {boss.name}
                </span>
                {hasRelevantDrop && (
                    <span className="block text-[10px] text-red-500 font-medium mt-0.5">⚠ FARMAR</span>
                )}
            </td>

            <td className="border border-gray-300 px-3 py-3 text-center align-middle text-xs text-gray-700">
                {boss.spawn_mode || 'Somente Grupo'}
            </td>

            <td className="border border-gray-300 px-3 py-3 text-center align-middle text-xs text-gray-700">
                {boss.spawn_qty || 'Somente Alta'}
            </td>

            {difficulties.map((d) => {
                const cellDrops = dropsByDiff[d.id] || [];
                return (
                    <td key={d.id} className="border border-gray-300 px-3 py-3 align-middle text-center">
                        {cellDrops.length === 0 ? (
                            <span className="text-gray-400 text-xs">Nada</span>
                        ) : (
                            <div className="space-y-1.5">
                                {cellDrops.map((drop) => {
                                    const matId = drop.material?.id;
                                    const color = drop.material?.color || 'green';
                                    const isMissing = missingMaterialIds.has(matId);
                                    const missingInfo = neededMaterials[matId];

                                    const dotColor = {
                                        green: 'bg-green-500',
                                        blue: 'bg-blue-500',
                                        gold: 'bg-yellow-500',
                                        purple: 'bg-purple-500',
                                    }[color] || 'bg-gray-400';

                                    const borderColor = isMissing
                                        ? 'border-l-red-500 bg-red-50 ring-1 ring-red-200'
                                        : {
                                            green: 'border-l-green-500',
                                            blue: 'border-l-blue-500',
                                            gold: 'border-l-yellow-500',
                                            purple: 'border-l-purple-500',
                                        }[color] || 'border-l-gray-400';

                                    return (
                                        <div
                                            key={drop.id}
                                            className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded border-l-[3px] ${isMissing ? borderColor : `bg-gray-50 ${borderColor}`
                                                }`}
                                        >
                                            <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                                            <div className="text-left">
                                                <span className={`font-medium ${isMissing ? 'text-red-800' : 'text-gray-800'}`}>
                                                    {drop.material?.name}
                                                    {drop.material?.level ? ` (${drop.material.level})` : ''}
                                                </span>
                                                {isMissing && missingInfo && (
                                                    <span className="block text-[10px] text-red-600 font-bold">
                                                        Falta: {missingInfo.missing}x
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </td>
                );
            })}
        </tr>
    );
}
