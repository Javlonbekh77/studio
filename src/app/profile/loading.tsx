
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <Skeleton className="h-10 w-1/3 mb-2" />
                <Skeleton className="h-6 w-1/2" />
            </header>

            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1 space-y-4">
                    <Skeleton className="h-32 rounded-lg" />
                    <Skeleton className="h-20 rounded-lg" />
                </div>
                <div className="md:col-span-2">
                    <Skeleton className="h-96 rounded-lg" />
                </div>
            </div>
        </div>
    );
}
