
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function LevelLoading() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl mx-auto">
        <Card className="w-full shadow-lg">
          <CardHeader className="items-center space-y-4">
             <Skeleton className="h-8 w-1/2" />
             <Skeleton className="h-6 w-1/3" />
             <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="w-full aspect-square rounded-lg" />

            <div className="mt-6 grid grid-cols-2 gap-4 items-center">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-10 w-full" />
                </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            
            <Card className="mt-6">
                <CardHeader>
                    <Skeleton className="h-6 w-1/3" />
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                   {[...Array(3)].map((_, i) => (
                       <Skeleton key={i} className="h-12 w-full rounded-md" />
                   ))}
                </CardContent>
            </Card>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
