import { redirect } from "next/navigation";

// La programación ahora vive dentro de /en-vivo (Guía de hoy).
export default function ProgramacionPage() {
  redirect("/en-vivo");
}