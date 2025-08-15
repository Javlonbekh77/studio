
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export default function AchievementsLoading() {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <Skeleton className="h-10 w-1/3 mb-2" />
                <Skeleton className="h-6 w-1/2" />
            </header>

            <div className="grid gap-8 grid-cols-1 lg:grid-cols-2">
                {[...Array(2)].map((_, i) => (
                    <div key={i} className="space-y-4">
                        <Skeleton className="w-full aspect-[1.414] rounded-lg" />
                        <Skeleton className="h-12 w-full rounded-lg" />
                    </div>
                ))}
            </div>
        </div>
    );
}

