
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from './ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { uz } from 'date-fns/locale';

interface User {
    id: string;
    firstName: string;
    lastName: string;
    age: number;
    phone: string;
    createdAt: Timestamp;
}

export function UserList() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const usersData: User[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                // Filter out admin user
                if (data.phone !== '771033686') {
                    usersData.push({ id: doc.id, ...data } as User);
                }
            });
            setUsers(usersData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching users: ", error);
            setLoading(false);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Ism</TableHead>
                            <TableHead>Familiya</TableHead>
                            <TableHead>Yosh</TableHead>
                            <TableHead>Telefon</TableHead>
                            <TableHead>Qo'shilgan vaqti</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        )
    }
    
    if(users.length === 0) {
        return (
            <Card className="p-6 text-center text-muted-foreground">
                Hozircha hech kim ro'yxatdan o'tmadi.
            </Card>
        )
    }

    return (
        <Card>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Ism</TableHead>
                        <TableHead>Familiya</TableHead>
                        <TableHead>Yosh</TableHead>
                        <TableHead>Telefon</TableHead>
                        <TableHead>Qo'shilgan vaqti</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.firstName}</TableCell>
                            <TableCell>{user.lastName}</TableCell>
                            <TableCell>{user.age}</TableCell>
                            <TableCell>{user.phone}</TableCell>
                            <TableCell>
                                <Badge variant="outline">
                                    {user.createdAt ? formatDistanceToNow(user.createdAt.toDate(), { addSuffix: true, locale: uz }) : 'Noma\'lum'}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
    );
}
