
import { Skeleton } from "@/components/ui/skeleton";

export default function StatisticsLoading() {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <Skeleton className="h-10 w-1/3 mb-2" />
                <Skeleton className="h-6 w-1/2" />
            </header>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                <Skeleton className="h-28 rounded-lg" />
                <Skeleton className="h-28 rounded-lg" />
                <Skeleton className="h-28 rounded-lg" />
            </div>
            
            <div className="grid gap-6 lg:grid-cols-5 mb-8">
                <Skeleton className="lg:col-span-3 h-80 rounded-lg" />
                <Skeleton className="lg:col-span-2 h-80 rounded-lg" />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-64 rounded-lg" />
                <Skeleton className="h-64 rounded-lg" />
            </div>
        </div>
    );
}

