"use client";
import EmergencyAlert from "@/components/home/EmergencyAlert";
import HelpServices from "@/components/home/HelpServices";
import Hero from "@/components/home/Hero";

export default function Home() {


  return (
    <div  >
      <EmergencyAlert />
      <Hero />
      <HelpServices />
    </div>
  );
}
