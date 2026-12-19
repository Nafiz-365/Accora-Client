"use client";

import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import { m, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

const features = [
  {
    category: "Chart of accounts",
    title: "Build a structure that stays clear.",
    description:
      "Keep accounts organized in a chart designed for everyday bookkeeping.",
    image: "/images/feature-accounts.webp",
    imageAlt: "Calculator and pen on a notebook, ready for account planning",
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

  return (
    <Carousel
      aria-label="Accora accounting features"
      className="w-full"
      opts={{ align: "start", loop: true }}
      plugins={plugins}
    >
      <CarouselContent>
        {features.map((feature, index) => (
          <CarouselItem
            key={feature.category}
            className="sm:basis-1/2"
          >
            <m.div
              className="h-full"
              initial={{ y: 18 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={{ y: -4 }}
              transition={{
                duration: 0.45,
                ease: "easeOut",
                delay: index * 0.08,
              }}
            >
              <Card className="h-full gap-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-0 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="group/image relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <Image
                    src={feature.image}
                    alt={feature.imageAlt}
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 560px"
                    className="object-cover transition-transform duration-500 group-hover/image:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-800 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-950/85 dark:text-slate-100">
                    {feature.category}
                  </span>
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="font-editorial text-xl font-medium tracking-tight text-slate-900 dark:text-white">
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
  );
}
