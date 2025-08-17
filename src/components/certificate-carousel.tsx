
'use client';

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Certificate } from '@/components/certificate';
import { chapters } from '@/lib/chapters';

export function CertificateCarousel() {
  return (
    <Carousel
        opts={{
            align: "start",
            loop: true,
        }}
        className="w-full max-w-sm sm:max-w-xl md:max-w-3xl lg:max-w-5xl mx-auto"
    >
        <CarouselContent className="-ml-4">
            {chapters.map((chapter) => (
                <CarouselItem key={chapter.id} className="pl-4">
                    <div className="p-1">
                        <Certificate 
                            studentName="Aliyev Vali"
                            chapterTitle={chapter.title}
                            date={new Date()}
                            isFinal={false}
                        />
                    </div>
                </CarouselItem>
            ))}
            <CarouselItem className="pl-4">
                <div className="p-1">
                    <Certificate 
                        studentName="Aliyev Vali"
                        isFinal={true}
                        date={new Date()}
                    />
                </div>
            </CarouselItem>
        </CarouselContent>
        <CarouselPrevious className="ml-12 hidden sm:flex" />
        <CarouselNext className="mr-12 hidden sm:flex" />
    </Carousel>
  )
}
