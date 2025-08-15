
'use client';

import { UserList } from '@/components/user-list';

export default function AdminPage() {

    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">Admin Paneli</h1>
                <p className="text-muted-foreground mt-2 text-lg">Platforma foydalanuvchilari ro'yxati</p>
            </header>

            <UserList />
        </div>
    );
}
