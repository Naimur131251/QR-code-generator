import type { Metadata } from "next";import "./globals.css";import {Toaster} from "sonner";import {Navbar} from "@/components/Navbar";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata:Metadata={title:"QR Studio — Create beautiful QR codes",description:"Create, customize and manage static and dynamic QR codes."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" className={cn("font-sans", geist.variable)}><body><Navbar/>{children}<Toaster richColors position="top-right"/></body></html>}
