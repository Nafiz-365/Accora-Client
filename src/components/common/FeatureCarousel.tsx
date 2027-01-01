"use client";

import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import { m, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    type CarouselApi,
} from "@/components/ui/carousel";

const features = [
    {
        category: "Chart of accounts",
        title: "Build a structure that stays clear.",
        description:
            "Keep accounts organized in a chart designed for everyday bookkeeping.",
        image: "/images/feature-accounts.webp",
        imageAlt:
            "Calculator and pen on a notebook, ready for account planning",
    },
    {
        category: "Journal entries",
        title: "Keep a readable record of every entry.",
        description:
            "Record regular and adjusting activity separately, with the details easy to follow.",
        image: "/images/feature-journal.webp",
        imageAlt: "Handwritten entries in a traditional accounting ledger",
    },
    {
        category: "Financial reports",
        title: "Move from entries to useful reports.",
        description:
            "Review your ledger, trial balance, and financial statements in one place.",
        image: "/images/feature-reports.webp",
        imageAlt: "Calculator and notebook on a dark desk",
    },
    {
        category: "Financial overview",
        title: "See the full picture in one place.",
        description:
            "Review account balances, performance trends, and recent journal activity together.",
        image: "/images/feature-overview.webp",
        imageAlt: "Laptop displaying a financial analytics dashboard",
    },
    {
        category: "Performance trends",
        title: "Follow the story behind your numbers.",
        description:
            "Compare revenue, expenses, and net income across posted journal entries.",
        image: "/images/feature-performance.webp",
        imageAlt: "Miniature reader sitting on a stack of coins",
    },
];

export default function FeatureCarousel() {
    const prefersReducedMotion = useReducedMotion();
    const [api, setApi] = useState<CarouselApi>();
    const [activeIndex, setActiveIndex] = useState(0);

    const plugins = useMemo(
        () =>
            prefersReducedMotion
                ? []
                : [
                      Autoplay({
                          delay: 5000,
                          stopOnInteraction: false,
                          stopOnMouseEnter: true,
                          stopOnFocusIn: true,
                      }),
                  ],
        [prefersReducedMotion],
    );

    useEffect(() => {
        if (!api) return;
        const onSelect = () => {
            setActiveIndex(api.selectedScrollSnap());
        };
        api.on("select", onSelect);
        api.on("reInit", onSelect);
        return () => {
            api.off("select", onSelect);
            api.off("reInit", onSelect);
        };
    }, [api]);

    return (
        <div className="space-y-6">
            <Carousel
                setApi={setApi}
                aria-label="Accora accounting features"
                className="w-full"
                opts={{ align: "start", loop: true }}
                plugins={plugins}
            >
                <CarouselContent className="-ml-4 sm:-ml-5">
                    {features.map((feature, index) => (
                        <CarouselItem
                            key={feature.category}
                            className="basis-[88%] pl-4 sm:basis-1/2 sm:pl-5 lg:basis-1/3"
                        >
                            <m.div
                                className="h-full"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                whileHover={{ y: -5 }}
                                transition={{
                                    duration: 0.48,
                                    ease: [0.22, 1, 0.36, 1],
                                    delay: (index % 3) * 0.08,
                                }}
                            >
                                <Card className="group/card h-full gap-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-0 shadow-sm transition-colors duration-300 hover:border-teal-500/40 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-teal-400/40">
                                    <div className="relative aspect-16/10 overflow-hidden bg-slate-100 dark:bg-slate-800">
                                        <Image
                                            src={feature.image}
                                            alt={feature.imageAlt}
                                            fill
                                            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 380px"
                                            className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.06]"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/35 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-30"
                                        />
                                        <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-800 shadow-sm backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-950/80 dark:text-slate-100">
                                            {feature.category}
                                        </span>
                                    </div>
                                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                                        <h3 className="font-editorial text-xl font-medium tracking-tight text-slate-900 transition-colors group-hover/card:text-teal-700 dark:text-white dark:group-hover/card:text-teal-300">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                            {feature.description}
                                        </p>
                                    </div>
                                </Card>
                            </m.div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>

            <div className="flex items-center justify-center sm:justify-between">
                <div
                    className="flex items-center gap-2"
                    role="tablist"
                    aria-label="Feature slides"
                >
                    {features.map((feature, index) => {
                        const isActive = activeIndex === index;
                        return (
                            <button
                                key={feature.category}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                aria-label={`Show ${feature.category}`}
                                onClick={() => api?.scrollTo(index)}
                                className="group relative flex h-6 items-center py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                <span
                                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                                        isActive
                                            ? "w-7 bg-teal-600 dark:bg-teal-400"
                                            : "w-2 bg-slate-300 group-hover:bg-slate-400 dark:bg-slate-700 dark:group-hover:bg-slate-500"
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>

                <div className="hidden items-center gap-2 sm:flex">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => api?.scrollPrev()}
                        aria-label="Previous feature"
                        className="size-9 rounded-full border-slate-200 bg-white/90 text-slate-700 shadow-sm hover:border-teal-500/40 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-400/40 dark:hover:text-teal-300"
                    >
                        <ChevronLeft className="size-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => api?.scrollNext()}
                        aria-label="Next feature"
                        className="size-9 rounded-full border-slate-200 bg-white/90 text-slate-700 shadow-sm hover:border-teal-500/40 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-400/40 dark:hover:text-teal-300"
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
