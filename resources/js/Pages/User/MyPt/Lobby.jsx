import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

export default function Lobby() {
    const createForm = useForm({
        name: '',
    });

    const joinForm = useForm({
        invite_code: '',
    });

    function handleCreate(e) {
        e.preventDefault();
        createForm.post(route('parties.store'));
    }

    function handleJoin(e) {
        e.preventDefault();
        joinForm.post(route('parties.join'));
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Minha Party</h2>}>
            <Head title="Lobby da Party" />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="mb-8 text-center">
                        <h3 className="text-2xl font-bold text-gray-900">Bem-vindo ao sistema de Party!</h3>
                        <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
                            Farmar sozinho é chato. Crie um grupo ou junte-se aos seus amigos para compartilhar o rastreamento
                            e ver exatamente quantos itens a sua PT inteira precisa farmar na Dusk para fechar o set de todo mundo.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Card Criar Party */}
                        <Card className="bg-white shadow">
                            <CardHeader>
                                <CardTitle>Criar Nova Party</CardTitle>
                                <CardDescription>Crie um grupo para você e convide seus amigos.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleCreate} className="space-y-4">
                                    <div>
                                        <Label htmlFor="party_name">Nome da Party</Label>
                                        <Input
                                            id="party_name"
                                            className="mt-1"
                                            placeholder="Ex: Os Mercenários"
                                            value={createForm.data.name}
                                            onChange={(e) => createForm.setData('name', e.target.value)}
                                            required
                                        />
                                        {createForm.errors.name && <div className="text-sm text-red-600 mt-1">{createForm.errors.name}</div>}
                                    </div>
                                    <Button type="submit" disabled={createForm.processing} className="w-full">
                                        Criar Party
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Card Entrar Party */}
                        <Card className="bg-white shadow">
                            <CardHeader>
                                <CardTitle>Entrar em uma Party</CardTitle>
                                <CardDescription>Já tem amigos jogando? Insira o código de convite deles.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleJoin} className="space-y-4">
                                    <div>
                                        <Label htmlFor="invite_code">Código de Convite</Label>
                                        <Input
                                            id="invite_code"
                                            className="mt-1 uppercase"
                                            placeholder="Ex: X8B9L2"
                                            value={joinForm.data.invite_code}
                                            onChange={(e) => joinForm.setData('invite_code', e.target.value.toUpperCase())}
                                            required
                                        />
                                        {joinForm.errors.invite_code && <div className="text-sm text-red-600 mt-1">{joinForm.errors.invite_code}</div>}
                                    </div>
                                    <Button type="submit" variant="secondary" disabled={joinForm.processing} className="w-full">
                                        Entrar na Party
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
