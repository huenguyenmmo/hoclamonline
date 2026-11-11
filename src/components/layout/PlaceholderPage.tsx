"use client";

import React from "react";
import Link from "next/link";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Container } from "./Container";
import { Button } from "../ui/Button";
import { ArrowLeft, Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  description,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans">
      <Header />
      <main className="flex-1 flex items-center justify-center py-20 bg-slate-50/50">
        <Container className="max-w-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-100">
            <Construction className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {description}
            </p>
          </div>
          <div className="pt-2">
            <Link href="/">
              <Button variant="outline" size="md" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                <span>Quay về trang chính</span>
              </Button>
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
};
